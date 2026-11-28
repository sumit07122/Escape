/**
 * Zero-overhead Supabase Client for Realtime Telemetry, Error Logging & WhatsApp Queue
 */

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://gajibrwnccddnrbnhwmh.supabase.co';
const SUPABASE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  '';

export interface ErrorLogItem {
  id?: string;
  message: string;
  stack?: string | null;
  source?: string;
  path?: string;
  status?: string;
  auto_fix_applied?: string | null;
  user_agent?: string | null;
  metadata?: Record<string, any>;
  created_at?: string;
}

export interface WhatsAppQueueItem {
  id?: string;
  recipient_phone: string;
  recipient_name: string;
  message_body: string;
  event_type: string;
  status: string;
  template_name?: string | null;
  parameters?: Record<string, any>;
  created_at?: string;
}

/**
 * Log error directly to Supabase error_logs table
 */
export async function logErrorToSupabase(item: ErrorLogItem): Promise<boolean> {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/error_logs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        message: item.message,
        stack: item.stack || null,
        source: item.source || 'CLIENT_RUNTIME',
        path: item.path || '/',
        status: item.status || 'OPEN',
        auto_fix_applied: item.auto_fix_applied || null,
        user_agent: item.user_agent || null,
        metadata: item.metadata || {},
      }),
    });

    return res.ok;
  } catch (err) {
    console.warn('[SUPABASE_ERROR_LOG_FAIL]', err);
    return false;
  }
}

/**
 * Fetch latest errors from Supabase for the Admin Error Monitor
 */
export async function fetchRecentErrorsFromSupabase(limit = 30): Promise<ErrorLogItem[]> {
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/error_logs?select=*&order=created_at.desc&limit=${limit}`,
      {
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
        },
        cache: 'no-store',
      }
    );

    if (!res.ok) return [];
    return (await res.json()) || [];
  } catch (err) {
    console.warn('[SUPABASE_FETCH_ERRORS_FAIL]', err);
    return [];
  }
}

/**
 * Mark an error as RESOLVED in Supabase
 */
export async function markErrorResolvedInSupabase(id: string): Promise<boolean> {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/error_logs?id=eq.${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
      },
      body: JSON.stringify({
        status: 'RESOLVED',
        auto_fix_applied: 'Marked resolved by Expedition Coordinator.',
      }),
    });
    return res.ok;
  } catch (err) {
    console.warn('[SUPABASE_MARK_RESOLVED_FAIL]', err);
    return false;
  }
}

/**
 * Clear or mark all open errors as RESOLVED in Supabase
 */
export async function clearAllErrorsInSupabase(): Promise<boolean> {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/error_logs?status=eq.OPEN`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
      },
      body: JSON.stringify({
        status: 'RESOLVED',
        auto_fix_applied: 'Bulk resolved by Expedition Operations.',
      }),
    });
    return res.ok;
  } catch (err) {
    console.warn('[SUPABASE_CLEAR_ALL_FAIL]', err);
    return false;
  }
}

/**
 * Enqueue a WhatsApp greeting / query message in Supabase
 */
export async function enqueueWhatsAppMessage(item: {
  recipientPhone: string;
  recipientName: string;
  messageBody: string;
  eventType?: string;
}): Promise<boolean> {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/whatsapp_message_queue`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        recipient_phone: item.recipientPhone.replace(/[^0-9]/g, ''),
        recipient_name: item.recipientName,
        message_body: item.messageBody,
        event_type: item.eventType || 'VISITOR_GREETING',
        status: 'PENDING',
        max_attempts: 3,
        attempts: 0,
      }),
    });

    return res.ok;
  } catch (err) {
    console.warn('[SUPABASE_WHATSAPP_ENQUEUE_FAIL]', err);
    return false;
  }
}

/**
 * Fetch queued WhatsApp messages for the Admin Dispatcher
 */
export async function fetchWhatsAppQueue(limit = 40): Promise<WhatsAppQueueItem[]> {
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/whatsapp_message_queue?select=*&order=created_at.desc&limit=${limit}`,
      {
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
        },
        cache: 'no-store',
      }
    );

    if (!res.ok) return [];
    return (await res.json()) || [];
  } catch (err) {
    console.warn('[SUPABASE_FETCH_QUEUE_FAIL]', err);
    return [];
  }
}
