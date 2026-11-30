'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { Toaster } from 'sonner';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import MobileBottomBar from '@/components/MobileBottomBar';
import WhatsAppCommunityButton from '@/components/WhatsAppCommunityButton';
import SmoothScrollProvider from '@/components/SmoothScrollProvider';

// Lazy-load non-critical floating popups to keep initial hydration fast & buttery
const SocialProofPopup = dynamic(() => import('@/components/SocialProofPopup'), { ssr: false });
const VisitorLeadPopup = dynamic(() => import('@/components/auth/VisitorLeadPopup'), { ssr: false });
const CommunitySocialPopup = dynamic(() => import('@/components/CommunitySocialPopup'), { ssr: false });
const WhatsAppVisitorDispatcher = dynamic(() => import('@/components/WhatsAppVisitorDispatcher'), { ssr: false });

export default function PublicSiteLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');

  // In the admin portal, completely isolate from public chrome:
  // No public navbar, no footer, no mobile booking bar, no floating WhatsApp widget, no public container padding.
  if (isAdmin) {
    return (
      <div data-admin-root="true" className="admin-root min-h-screen w-full bg-[#101916] text-stone-100">
        <Toaster position="top-right" richColors closeButton theme="dark" />
        {children}
      </div>
    );
  }

  return (
    <SmoothScrollProvider>
      <Toaster position="top-center" richColors closeButton />
      <Navbar />
      <main className="flex-1 w-full pb-20 md:pb-0">{children}</main>
      <Footer />
      <MobileBottomBar />
      <WhatsAppCommunityButton />
      <WhatsAppVisitorDispatcher />
      <CommunitySocialPopup />
      <SocialProofPopup />
      <VisitorLeadPopup />
    </SmoothScrollProvider>
  );
}
