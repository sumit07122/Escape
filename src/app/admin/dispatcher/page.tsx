'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  MessageSquare,
  Send,
  RefreshCw,
  Search,
  ExternalLink,
  CheckCircle2,
  Clock,
  Sparkles,
  User,
  Users,
  Settings,
  HelpCircle,
  Copy,
  Check,
  AlertCircle,
  Flame,
} from 'lucide-react';

interface Lead {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  status: string;
  createdAt: string;
  bookingId: string | null;
  travellersCount: number;
}

interface QueueItem {
  id?: string;
  recipient_phone: string;
  recipient_name: string;
  message_body: string;
  event_type: string;
  status: string;
  created_at?: string;
}

const DEFAULT_TEMPLATES = [
  {
    id: 'greeting_excited',
    title: 'Trip Greeting & Query Support',
    body: `Hi {name}! 👋 Warm greetings from Himalayan Escape (Manali & Kasol Expedition)! Saw your interest on our portal. Are you excited for the trip, or do you have any queries about seats, hotels, or the itinerary? Let's discuss! 🏔️✨`,
  },
  {
    id: 'squad_discount',
    title: 'Squad & Friends Discount Offer',
    body: `Hey {name}! 🏔️ Planning Himalayan Escape with friends? We offer exclusive squad discounts and adjacent coach seats. How many friends are you planning to travel with? We can hold your seats! 🚌🔥`,
  },
  {
    id: 'reservation_help',
    title: 'Deposit & Seat Hold Help',
    body: `Hi {name}! Noticed you checked out seats for Himalayan Escape (Mathura → Kasol → Manali → Mathura). Need any help reserving your seats with the ₹1,000 deposit? Happy to guide you through UPI/Card! 💳`,
  },
];

export default function AdminDispatcherPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState(DEFAULT_TEMPLATES[0]);
  const [customMessage, setCustomMessage] = useState(DEFAULT_TEMPLATES[0].body);
  const [activeTab, setActiveTab] = useState<'LEADS' | 'QUEUE' | 'SETUP'>('LEADS');
  const [metaConfigured, setMetaConfigured] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [dispatchingId, setDispatchingId] = useState<string | null>(null);

  const fetchDispatcherData = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/admin/dispatcher?search=${encodeURIComponent(search)}`, {
        cache: 'no-store',
      });
      const data = await res.json();
      if (data.success) {
        setLeads(data.leads || []);
        setQueue(data.queue || []);
        setMetaConfigured(data.metaConfigured);
      }
    } catch (err) {
      console.warn('Failed to fetch dispatcher data:', err);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchDispatcherData();
  }, [fetchDispatcherData]);

  const handleTemplateChange = (template: (typeof DEFAULT_TEMPLATES)[0]) => {
    setSelectedTemplate(template);
    setCustomMessage(template.body);
  };

  const getPersonalizedMessage = (name: string) => {
    return customMessage.replace(/{name}/g, name.split(' ')[0] || 'Friend');
  };

  const handleDispatch = async (lead: Lead) => {
    if (!lead.phone) {
      alert('This lead does not have a valid phone number recorded.');
      return;
    }

    const message = getPersonalizedMessage(lead.name);
    try {
      setDispatchingId(lead.id);

      const res = await fetch('/api/admin/dispatcher', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'DISPATCH',
          recipientPhone: lead.phone,
          recipientName: lead.name,
          messageBody: message,
          eventType: 'ADMIN_MANUAL_DISPATCH',
        }),
      });

      const data = await res.json();
      if (data.success && data.deepLinkUrl) {
        // Open WhatsApp Web or Mobile Deep Link
        window.open(data.deepLinkUrl, '_blank', 'noopener,noreferrer');
        fetchDispatcherData();
      }
    } catch (err) {
      console.warn('Dispatch error:', err);
    } finally {
      setDispatchingId(null);
    }
  };

  const handleCopy = (lead: Lead) => {
    if (!lead.phone) return;
    const message = getPersonalizedMessage(lead.name);
    const url = `https://wa.me/91${lead.phone}?text=${encodeURIComponent(message)}`;
    navigator.clipboard.writeText(url);
    setCopiedId(lead.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold tracking-wider uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Expedition Growth Engine
            </span>
            <span className={`flex items-center gap-1 text-[11px] font-mono ${metaConfigured ? 'text-emerald-400' : 'text-amber-400'}`}>
              <span className={`w-2 h-2 rounded-full ${metaConfigured ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
              {metaConfigured ? 'Meta Cloud API Connected' : 'Web Dispatch Active'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black tracking-tight text-white">
            WhatsApp Lead Outreach & Dispatcher
          </h1>
          <p className="text-xs sm:text-sm text-stone-400 mt-1 max-w-2xl">
            1-Click personalized greeting and inquiry dispatcher for all registered visitors and potential travellers on Himalayan Escape.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchDispatcherData}
            disabled={loading}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-stone-900 border border-white/10 hover:border-amber-400/40 text-stone-200 text-xs font-bold transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-amber-400' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={() => setActiveTab('SETUP')}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 text-xs font-bold transition-all hover:bg-emerald-900/60"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Meta API Setup Guide</span>
          </button>
        </div>
      </div>

      {/* Message Composer & Template Picker */}
      <div className="bg-stone-900/60 border border-white/10 rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
              Greeting Message Composer
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {DEFAULT_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                onClick={() => handleTemplateChange(tpl)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  selectedTemplate.id === tpl.id
                    ? 'bg-amber-400 text-stone-950 font-bold shadow-sm'
                    : 'bg-stone-800 text-stone-300 hover:text-white'
                }`}
              >
                {tpl.title}
              </button>
            ))}
          </div>
        </div>

        <div>
          <textarea
            value={customMessage}
            onChange={(e) => setCustomMessage(e.target.value)}
            rows={3}
            className="w-full bg-stone-950 border border-white/10 rounded-xl p-3 text-xs sm:text-sm text-stone-100 focus:outline-none focus:border-emerald-500 font-sans leading-relaxed resize-none"
            placeholder="Type your message template here. Use {name} for automatic personalization..."
          />
          <div className="flex items-center justify-between text-[11px] text-stone-500 mt-1 font-mono">
            <span>💡 Tag &#123;name&#125; will automatically be replaced with lead&apos;s first name.</span>
            <span>{customMessage.length} characters</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-3">
        <button
          onClick={() => setActiveTab('LEADS')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'LEADS'
              ? 'bg-amber-400 text-stone-950 shadow-sm'
              : 'text-stone-400 hover:text-stone-200'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Active Leads & Visitors ({leads.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('QUEUE')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'QUEUE'
              ? 'bg-amber-400 text-stone-950 shadow-sm'
              : 'text-stone-400 hover:text-stone-200'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Dispatch History & Queue ({queue.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('SETUP')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'SETUP'
              ? 'bg-amber-400 text-stone-950 shadow-sm'
              : 'text-stone-400 hover:text-stone-200'
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Meta API Step-by-Step</span>
        </button>
      </div>

      {/* TAB 1: LEADS LIST */}
      {activeTab === 'LEADS' && (
        <div className="space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search leads by student name, phone number, or email..."
              className="w-full bg-stone-900/60 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-stone-200 placeholder:text-stone-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="bg-stone-900/40 border border-white/10 rounded-2xl overflow-hidden shadow-xl">
            {leads.length === 0 ? (
              <div className="py-16 text-center space-y-2">
                <Users className="w-8 h-8 text-stone-600 mx-auto" />
                <p className="text-sm font-bold text-stone-300">No leads found matching your search</p>
                <p className="text-xs text-stone-500">Registered users and website visitors will show up here automatically.</p>
              </div>
            ) : (
              <div className="divide-y divide-white/5">
                {leads.map((lead) => {
                  const hasPhone = Boolean(lead.phone);
                  const isConfirmed = lead.status === 'CONFIRMED_TRAVELLER';
                  const isPending = lead.status === 'PENDING_RESERVATION';

                  return (
                    <div
                      key={lead.id}
                      className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-stone-800 border border-white/10 flex items-center justify-center shrink-0 text-stone-300 font-bold">
                          {lead.name.slice(0, 1).toUpperCase()}
                        </div>

                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-white tracking-tight">
                              {lead.name}
                            </span>

                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider ${
                                isConfirmed
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                  : isPending
                                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                  : 'bg-stone-800 text-stone-400 border border-stone-700'
                              }`}
                            >
                              {isConfirmed ? 'Booked Seat' : isPending ? 'Pending Deposit' : 'Website Lead'}
                            </span>

                            {lead.bookingId && (
                              <span className="text-[10px] font-mono text-stone-400 bg-stone-900 px-1.5 py-0.5 rounded border border-white/10">
                                #{lead.bookingId}
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-3 text-xs text-stone-400">
                            {hasPhone ? (
                              <span className="font-mono text-emerald-400 font-medium">
                                +91 {lead.phone}
                              </span>
                            ) : (
                              <span className="text-rose-400 italic">No phone captured</span>
                            )}

                            {lead.email && (
                              <span>• {lead.email}</span>
                            )}

                            <span>
                              • Joined {new Date(lead.createdAt).toLocaleDateString('en-IN', {
                                month: 'short',
                                day: 'numeric',
                              })}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <button
                          onClick={() => handleCopy(lead)}
                          disabled={!hasPhone}
                          title="Copy personalized WhatsApp link"
                          className="p-2 rounded-xl bg-stone-800/80 hover:bg-stone-700 border border-white/10 text-stone-300 hover:text-white transition-all disabled:opacity-40"
                        >
                          {copiedId === lead.id ? (
                            <Check className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>

                        <button
                          onClick={() => handleDispatch(lead)}
                          disabled={!hasPhone || dispatchingId === lead.id}
                          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-950/40 transition-all disabled:opacity-40 cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Dispatch Greeting</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: QUEUE & DISPATCH HISTORY */}
      {activeTab === 'QUEUE' && (
        <div className="bg-stone-900/40 border border-white/10 rounded-2xl overflow-hidden shadow-xl">
          {queue.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <Clock className="w-8 h-8 text-stone-600 mx-auto" />
              <p className="text-sm font-bold text-stone-300">No dispatched messages in queue yet</p>
              <p className="text-xs text-stone-500">Every message sent from the lead outreach desk is logged to your Supabase queue.</p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {queue.map((item, idx) => (
                <div key={item.id || idx} className="p-4 sm:p-5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">{item.recipient_name}</span>
                      <span className="text-xs font-mono text-emerald-400">+{item.recipient_phone}</span>
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-mono uppercase bg-stone-800 text-stone-400 border border-white/10">
                        {item.event_type}
                      </span>
                    </div>
                    <span className="text-[11px] text-stone-500 font-mono">
                      {item.created_at ? new Date(item.created_at).toLocaleString('en-IN') : 'Just now'}
                    </span>
                  </div>

                  <p className="text-xs font-sans text-stone-300 bg-stone-950 p-2.5 rounded-lg border border-white/5">
                    {item.message_body}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: META WHATSAPP CLOUD API STEP-BY-STEP */}
      {activeTab === 'SETUP' && (
        <div className="bg-stone-900/60 border border-white/10 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span>Official Meta WhatsApp Cloud API Setup Guide</span>
              <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-xs font-mono">
                Automated 24/7 Engine
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-stone-400">
              Follow these simple steps to link your official WhatsApp Business number so greetings and booking confirmations dispatch automatically in the background.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-stone-950 border border-white/10 space-y-2">
              <span className="w-6 h-6 rounded-full bg-amber-400/20 text-amber-400 flex items-center justify-center text-xs font-black">
                1
              </span>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                Create Meta Developer App
              </h3>
              <p className="text-xs text-stone-400 leading-relaxed">
                Go to <a href="https://developers.facebook.com" target="_blank" rel="noreferrer" className="text-amber-400 underline">developers.facebook.com</a>, log in, click <strong>Create App</strong>, choose <strong>Other</strong> &gt; <strong>Business</strong>, and name it <em>Himalayan Escape Dispatcher</em>.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-stone-950 border border-white/10 space-y-2">
              <span className="w-6 h-6 rounded-full bg-amber-400/20 text-amber-400 flex items-center justify-center text-xs font-black">
                2
              </span>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                Add WhatsApp Product
              </h3>
              <p className="text-xs text-stone-400 leading-relaxed">
                In your app dashboard, scroll down to <strong>WhatsApp</strong> and click <strong>Set Up</strong>. Meta will generate a test phone number and a temporary 24-hour token for testing right away.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-stone-950 border border-white/10 space-y-2">
              <span className="w-6 h-6 rounded-full bg-amber-400/20 text-amber-400 flex items-center justify-center text-xs font-black">
                3
              </span>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                Connect Real WhatsApp Number
              </h3>
              <p className="text-xs text-stone-400 leading-relaxed">
                Under WhatsApp &gt; <strong>API Setup</strong> &gt; Step 5, click <strong>Add Phone Number</strong>. Enter your company SIM/helpline number. Receive an OTP via SMS to verify ownership.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-stone-950 border border-white/10 space-y-2">
              <span className="w-6 h-6 rounded-full bg-amber-400/20 text-amber-400 flex items-center justify-center text-xs font-black">
                4
              </span>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                Generate Permanent System User Token
              </h3>
              <p className="text-xs text-stone-400 leading-relaxed">
                In Meta Business Manager &gt; <strong>System Users</strong> &gt; Add a system user (Admin). Generate token with permissions: <code>whatsapp_business_messaging</code> and <code>whatsapp_business_management</code>.
              </p>
            </div>
          </div>

          {/* Environment Variables to Add */}
          <div className="p-4 rounded-xl bg-stone-950 border border-emerald-500/30 space-y-3">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
              Required Environment Variables (Add to .env or Vercel Settings)
            </h4>
            <pre className="p-3 bg-stone-900 rounded-lg text-xs font-mono text-stone-200 overflow-x-auto leading-relaxed border border-white/5">
{`WHATSAPP_CLOUD_API_TOKEN="EAAG..."
WHATSAPP_PHONE_NUMBER_ID="106584..."
WHATSAPP_BUSINESS_ACCOUNT_ID="102938..."
NEXT_PUBLIC_WHATSAPP_HELPLINE="7017936338"`}
            </pre>
            <p className="text-[11px] text-stone-400">
              Once added, the system automatically uses server-to-server Meta Cloud API for background greetings while keeping the 1-click Web dispatch as a zero-cost instant option!
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
