'use client';

import React, { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function ErrorTelemetryProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    // Prevent duplicate error spam
    let lastReportedMessage = '';
    let lastReportedTime = 0;

    const reportRuntimeError = (message: string, stack?: string | null, source = 'CLIENT_RUNTIME') => {
      const now = Date.now();
      if (message === lastReportedMessage && now - lastReportedTime < 8000) {
        return; // Debounce duplicate reports within 8s
      }
      lastReportedMessage = message;
      lastReportedTime = now;

      // Ignore trivial noise (browser extensions, cancelled fetches, resize observer)
      if (
        message.includes('ResizeObserver') ||
        message.includes('chrome-extension') ||
        message.includes('cancelled') ||
        message.includes('AbortError')
      ) {
        return;
      }

      try {
        const payload = JSON.stringify({
          message,
          stack: stack || null,
          source,
          path: window.location.pathname || pathname || '/',
          userAgent: navigator.userAgent,
        });

        if (navigator.sendBeacon) {
          navigator.sendBeacon('/api/telemetry/report-error', payload);
        } else {
          fetch('/api/telemetry/report-error', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: payload,
            keepalive: true,
          }).catch(() => {});
        }
      } catch {}
    };

    const handleErrorEvent = (event: ErrorEvent) => {
      reportRuntimeError(
        event.message || 'Window runtime exception',
        event.error?.stack || null,
        'WINDOW_ONERROR'
      );
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      const msg = typeof reason === 'string' ? reason : reason?.message || 'Unhandled Promise Rejection';
      const stack = reason?.stack || null;
      reportRuntimeError(msg, stack, 'UNHANDLED_PROMISE');
    };

    window.addEventListener('error', handleErrorEvent);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);

    return () => {
      window.removeEventListener('error', handleErrorEvent);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, [pathname]);

  return <>{children}</>;
}
