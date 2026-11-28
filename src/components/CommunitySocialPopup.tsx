'use client';

import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import {
  X,
  Sparkles,
  Users,
  ExternalLink,
  MessageCircle,
  Camera,
  CheckCircle2,
} from 'lucide-react';
import { CONTACT_INFO } from '@/lib/constants';

export default function CommunitySocialPopup() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [hasDismissed, setHasDismissed] = useState(false);

  useEffect(() => {
    // Never show on admin or scanner pages
    if (pathname?.startsWith('/admin')) return;

    if (typeof window !== 'undefined') {
      const dismissed = sessionStorage.getItem('dismissed_community_popup');
      if (dismissed === 'true') {
        setHasDismissed(true);
        return;
      }
    }

    // Smoothly show 2.5 seconds after landing
    const timer = setTimeout(() => {
      setIsOpen(true);
    }, 2500);

    return () => clearTimeout(timer);
  }, [pathname]);

  const handleDismiss = () => {
    setIsOpen(false);
    setHasDismissed(true);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('dismissed_community_popup', 'true');
    }
  };

  const handleReopen = () => {
    setIsOpen(true);
  };

  if (pathname?.startsWith('/admin')) return null;

  const whatsappUrl = 'https://chat.whatsapp.com/BpzC0H0GEM6GlhslBJWDTE';
  const instagramUrl = CONTACT_INFO.instagram;

  return (
    <>
      {/* 1. Sleek Floating Reopen Badge (Always accessible in bottom left) */}
      {!isOpen && (
        <aside
          aria-label="Expedition community quick launch"
          className="fixed bottom-5 left-5 z-40 animate-in fade-in slide-in-from-bottom-2 duration-300"
        >
          <button
            type="button"
            onClick={handleReopen}
            className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-full bg-white/95 hover:bg-white text-[#171918] border border-[#D8D2C4] shadow-lg hover:shadow-xl transition-all hover:scale-105 cursor-pointer backdrop-blur-md group"
          >
            <div className="flex -space-x-1">
              <span className="w-6 h-6 rounded-full bg-[#25D366] text-white flex items-center justify-center text-xs shadow-xs">
                <MessageCircle className="w-3.5 h-3.5 fill-white" />
              </span>
              <span className="w-6 h-6 rounded-full bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] text-white flex items-center justify-center text-xs shadow-xs">
                <Camera className="w-3 h-3 text-white" />
              </span>
            </div>
            <div className="text-left">
              <span className="text-[11px] font-bold block text-[#163C32] group-hover:text-[#D87945] transition-colors leading-tight">
                Trip Squad & Insta
              </span>
              <span className="text-[9px] text-[#646864] block leading-none">
                Join Community
              </span>
            </div>
          </button>
        </aside>
      )}

      {/* 2. Interactive Dialog Modal */}
      {isOpen && (
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Official expedition community popup"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200"
        >
          <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-7 shadow-2xl border border-[#D8D2C4] space-y-5 text-center relative animate-in zoom-in-95 duration-200">
            {/* Close Button */}
            <button
              type="button"
              onClick={handleDismiss}
              className="absolute top-4 right-4 p-1.5 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
              aria-label="Dismiss community popup"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header Badge & Title */}
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#163C32]/10 border border-[#163C32]/20 text-[10px] font-bold text-[#163C32] uppercase tracking-widest">
                <Sparkles className="w-3 h-3 text-[#D87945]" />
                <span>OFFICIAL STUDENT COMMUNITY</span>
              </span>
              <h2 className="text-2xl font-black text-[#171918] leading-tight">
                Join the Squad & Follow Along!
              </h2>
              <p className="text-xs text-[#646864] max-w-xs mx-auto leading-relaxed">
                Connect with travellers, get live bus announcements, vote on campfire music, and catch daily mountain stories.
              </p>
            </div>

            {/* Cards Stack */}
            <div className="space-y-3 text-left">
              {/* WhatsApp Card */}
              <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/60 hover:bg-emerald-50 transition-all space-y-2.5">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#25D366] text-white flex items-center justify-center shrink-0 shadow-sm">
                    <MessageCircle className="w-5 h-5 fill-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-emerald-950">
                        Official WhatsApp Group
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-200 text-emerald-800">
                        ACTIVE
                      </span>
                    </div>
                    <p className="text-[11px] text-emerald-900/80 leading-snug mt-0.5">
                      Bus seat allocations, coordinator contact, DJ night music poll & instant trip alerts.
                    </p>
                  </div>
                </div>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={handleDismiss}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 fill-white" />
                  <span>Join Official WhatsApp Community</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              {/* Instagram Card */}
              <div className="p-4 rounded-2xl border border-rose-200 bg-rose-50/50 hover:bg-rose-50 transition-all space-y-2.5">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] text-white flex items-center justify-center shrink-0 shadow-sm">
                    <Camera className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-[#171918]">
                        @himalayan.escape_
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-200 text-rose-900">
                        REELS & PHOTOS
                      </span>
                    </div>
                    <p className="text-[11px] text-[#646864] leading-snug mt-0.5">
                      Solang snow point reels, campfire stories, Kasol cafe vibes & student highlights.
                    </p>
                  </div>
                </div>

                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={handleDismiss}
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#f09433] via-[#dc2743] to-[#bc1888] hover:opacity-95 text-white text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Camera className="w-4 h-4 text-white" />
                  <span>Follow on Instagram (@himalayan.escape_)</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-2 flex items-center justify-between text-xs text-[#646864]">
              <span className="flex items-center gap-1 text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>100% Student Verified</span>
              </span>
              <button
                type="button"
                onClick={handleDismiss}
                className="text-[11px] font-bold text-stone-500 hover:text-stone-800 transition-colors"
              >
                Maybe later
              </button>
            </div>
          </div>
        </aside>
      )}
    </>
  );
}
