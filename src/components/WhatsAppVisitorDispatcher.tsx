'use client';

import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { MessageSquare, X, Send, Sparkles, ChevronRight, Phone } from 'lucide-react';

const COORDINATOR_PHONE = '917017936338';

const QUICK_QUERIES = [
  {
    id: 'excited',
    label: 'Excited! Tell me about the trip ✨',
    message: 'Hi Himalayan Escape! I am super excited about the Manali & Kasol trip. Can you share the full itinerary and booking details?',
  },
  {
    id: 'seats',
    label: 'Are seats still available? 🚌',
    message: 'Hi Himalayan Escape! Are seats still available on the luxury coach for the upcoming expedition?',
  },
  {
    id: 'couple',
    label: 'Couple / Duo booking query 👫',
    message: 'Hey team! We are looking to book 2 seats (Couple / Duo). Can you guide us with seat allocation and private stay options?',
  },
  {
    id: 'squad',
    label: 'Squad discount for friends 🔥',
    message: 'Hi! We are a group of friends planning to join Himalayan Escape. Do you have any squad discount or group offer available?',
  },
];

export default function WhatsAppVisitorDispatcher() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [hasDismissed, setHasDismissed] = useState(false);

  useEffect(() => {
    // Only show on public pages, not admin
    if (pathname?.startsWith('/admin')) return;

    // Check if dismissed recently in this session
    const dismissed = sessionStorage.getItem('he_greeting_dismissed');
    if (dismissed) {
      setHasDismissed(true);
      return;
    }

    // Auto-pop greeting after 4 seconds
    const timer = setTimeout(() => {
      setIsOpen(true);
    }, 4500);

    return () => clearTimeout(timer);
  }, [pathname]);

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const handleDismiss = () => {
    setIsOpen(false);
    setHasDismissed(true);
    sessionStorage.setItem('he_greeting_dismissed', 'true');
  };

  const handleSendGreeting = (messageText: string) => {
    const url = `https://wa.me/${COORDINATOR_PHONE}?text=${encodeURIComponent(messageText)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    handleDismiss();
  };

  return (
    <div className="fixed right-4 sm:right-6 bottom-24 md:bottom-24 z-50 flex flex-col items-end">
      {/* Expanded Greeting Box */}
      {isOpen && (
        <div className="w-[calc(100vw-2rem)] sm:w-[350px] bg-[#101b17] text-white border border-emerald-500/30 rounded-2xl shadow-2xl p-4 sm:p-5 mb-3 backdrop-blur-xl animate-in fade-in slide-in-from-bottom-5 duration-300">
          {/* Header */}
          <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3 mb-3">
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <div className="w-9 h-9 rounded-full bg-emerald-600 flex items-center justify-center font-bold text-white text-xs shadow-md">
                  🏔️
                </div>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 absolute bottom-0 right-0 border-2 border-[#101b17] animate-pulse" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white tracking-tight flex items-center gap-1.5">
                  <span>Himalayan Escape Desk</span>
                  <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-400 text-[9px] font-mono">
                    Online
                  </span>
                </h4>
                <p className="text-[10px] text-stone-400">Student Expedition Coordinators</p>
              </div>
            </div>

            <button
              onClick={handleDismiss}
              className="text-stone-400 hover:text-white p-1 rounded-lg transition-colors"
              title="Close greeting"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Conversational Greeting Body */}
          <div className="space-y-3">
            <div className="bg-stone-900/90 rounded-xl p-3 border border-white/5 space-y-1.5">
              <p className="text-xs text-stone-200 leading-relaxed">
                👋 <strong>Hey there!</strong> Excited for the <strong>Mathura → Kasol → Manali → Mathura</strong> expedition, or have any questions?
              </p>
              <p className="text-[11px] text-amber-300/90 font-medium">
                We&apos;re active on WhatsApp right now to help you with seat holds, squad pricing, and hostel options!
              </p>
            </div>

            {/* Quick Action Chips */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-stone-400 block px-1">
                Tap to chat with us:
              </span>
              {QUICK_QUERIES.map((q) => (
                <button
                  key={q.id}
                  onClick={() => handleSendGreeting(q.message)}
                  className="w-full text-left p-2 rounded-xl bg-stone-900/60 hover:bg-emerald-950/60 border border-white/5 hover:border-emerald-500/40 text-xs text-stone-300 hover:text-white transition-all flex items-center justify-between group"
                >
                  <span className="truncate pr-2">{q.label}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-stone-500 group-hover:text-emerald-400 shrink-0 transition-transform group-hover:translate-x-0.5" />
                </button>
              ))}
            </div>

            {/* Custom Input / Direct WhatsApp Trigger */}
            <button
              onClick={() =>
                handleSendGreeting(
                  'Hi Himalayan Escape! I am checking out the trip on your website and have a few questions.'
                )
              }
              className="w-full mt-2 py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-lg shadow-emerald-950/60 transition-all flex items-center justify-center gap-2"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Chat Directly on WhatsApp</span>
            </button>
          </div>
        </div>
      )}

      {/* Floating Launcher Pill when minimized */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#101b17] border border-emerald-500/40 text-white text-xs font-bold shadow-xl hover:scale-105 active:scale-95 transition-all group backdrop-blur-md"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
          <span className="hidden sm:inline text-stone-200 group-hover:text-white">Questions? Chat with Coordinators</span>
          <span className="sm:hidden text-stone-200">Chat with us</span>
        </button>
      )}
    </div>
  );
}
