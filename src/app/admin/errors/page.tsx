'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
  Activity,
  Terminal,
  ExternalLink,
  ChevronDown,
  ChevronRight,
  Filter,
  Check,
  Zap,
  Trash2,
} from 'lucide-react';

interface ErrorLog {
  id: string;
  message: string;
  stack: string | null;
  source: string;
  path: string;
  status: string;
  auto_fix_applied: string | null;
  user_agent: string | null;
  metadata: any;
  created_at: string;
}

export default function AdminErrorsPage() {
  const [errors, setErrors] = useState<ErrorLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | 'OPEN' | 'AUTO_RESOLVED' | 'RESOLVED'>('ALL');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchErrors = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/telemetry/report-error', { cache: 'no-store' });
      const data = await res.json();
      if (data.success && Array.isArray(data.errors)) {
        setErrors(data.errors);
      }
    } catch (err) {
      console.warn('Failed to fetch error telemetry:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchErrors();
    const interval = setInterval(fetchErrors, 30000);
    return () => clearInterval(interval);
  }, [fetchErrors]);

  const handleResolve = async (id: string) => {
    try {
      setActionLoading(id);
      await fetch('/api/telemetry/report-error', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'RESOLVE', errorId: id }),
      });
      setErrors((prev) =>
        prev.map((err) => (err.id === id ? { ...err, status: 'RESOLVED' } : err))
      );
    } catch (err) {
      console.warn('Failed to resolve error:', err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleClearAll = async () => {
    if (!confirm('Mark all open errors as resolved?')) return;
    try {
      setActionLoading('ALL');
      await fetch('/api/telemetry/report-error', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'CLEAR_ALL' }),
      });
      fetchErrors();
    } catch (err) {
      console.warn('Failed to clear errors:', err);
    } finally {
      setActionLoading(null);
    }
  };

  const filteredErrors = errors.filter((item) => {
    if (filter === 'ALL') return true;
    return item.status === filter;
  });

  const openCount = errors.filter((e) => e.status === 'OPEN').length;
  const autoResolvedCount = errors.filter((e) => e.status === 'AUTO_RESOLVED').length;
  const totalCount = errors.length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold tracking-wider uppercase bg-amber-500/10 text-amber-400 border border-amber-500/20">
              Supabase Telemetry Desk
            </span>
            <span className="flex items-center gap-1 text-[11px] text-emerald-400 font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              Live Ingestion Active
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black tracking-tight text-white">
            System Error Monitor & Self-Healing
          </h1>
          <p className="text-xs sm:text-sm text-stone-400 mt-1 max-w-2xl">
            Real-time capture of client runtime exceptions, unhandled promises, and database events with instant auto-repair telemetry.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchErrors}
            disabled={loading}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-stone-900 border border-white/10 hover:border-amber-400/40 text-stone-200 text-xs font-bold transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-amber-400' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={handleClearAll}
            disabled={openCount === 0 || actionLoading === 'ALL'}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-stone-900 border border-white/10 hover:border-rose-500/40 text-rose-300 text-xs font-bold transition-all disabled:opacity-40"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Mark All Resolved</span>
          </button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-stone-900/60 border border-white/10 rounded-2xl p-5 shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-stone-400">Total Tracked</span>
            <Activity className="w-4 h-4 text-stone-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white tabular-nums">{totalCount}</span>
            <span className="text-[11px] text-stone-400 font-mono">logged events</span>
          </div>
        </div>

        <div className={`border rounded-2xl p-5 shadow-lg relative overflow-hidden transition-all ${
          openCount > 0 ? 'bg-rose-950/20 border-rose-500/40' : 'bg-stone-900/60 border-white/10'
        }`}>
          <div className="flex items-center justify-between">
            <span className={`text-xs font-mono uppercase tracking-wider ${openCount > 0 ? 'text-rose-400 font-bold' : 'text-stone-400'}`}>
              Needs Attention
            </span>
            <AlertTriangle className={`w-4 h-4 ${openCount > 0 ? 'text-rose-400 animate-bounce' : 'text-stone-500'}`} />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-3xl font-black tabular-nums ${openCount > 0 ? 'text-rose-400' : 'text-stone-200'}`}>
              {openCount}
            </span>
            <span className="text-[11px] text-stone-400 font-mono">unresolved</span>
          </div>
        </div>

        <div className="bg-stone-900/60 border border-emerald-500/20 rounded-2xl p-5 shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-bold">
              Auto-Repaired
            </span>
            <Zap className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-emerald-400 tabular-nums">{autoResolvedCount}</span>
            <span className="text-[11px] text-emerald-300 font-mono">self-healed</span>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-1 bg-stone-900/80 p-1 rounded-xl border border-white/10 text-xs">
          {(['ALL', 'OPEN', 'AUTO_RESOLVED', 'RESOLVED'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                filter === tab
                  ? 'bg-amber-400 text-stone-950 shadow-sm'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              {tab === 'ALL' && `All (${errors.length})`}
              {tab === 'OPEN' && `Open (${openCount})`}
              {tab === 'AUTO_RESOLVED' && `Auto-Repaired (${autoResolvedCount})`}
              {tab === 'RESOLVED' && `Resolved (${errors.filter((e) => e.status === 'RESOLVED').length})`}
            </button>
          ))}
        </div>
      </div>

      {/* Error Logs List */}
      <div className="bg-stone-900/40 border border-white/10 rounded-2xl overflow-hidden shadow-xl">
        {filteredErrors.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto text-emerald-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">Clean Operational Skies! 🏔️</h3>
            <p className="text-xs text-stone-400 max-w-sm mx-auto">
              No errors matching this filter. Himalayan Escape is running smoothly with buttery fast performance.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {filteredErrors.map((item) => {
              const isExpanded = expandedId === item.id;
              const isAuto = item.status === 'AUTO_RESOLVED';
              const isOpen = item.status === 'OPEN';

              return (
                <div key={item.id} className="p-4 sm:p-5 hover:bg-white/[0.02] transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <button
                        onClick={() => setExpandedId(isExpanded ? null : item.id)}
                        className="mt-0.5 text-stone-500 hover:text-stone-300 p-0.5"
                      >
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4 text-amber-400" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </button>

                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider ${
                              isOpen
                                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                : isAuto
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                : 'bg-stone-800 text-stone-400 border border-stone-700'
                            }`}
                          >
                            {item.status}
                          </span>

                          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-stone-800 border border-white/10 text-stone-300">
                            {item.source}
                          </span>

                          <span className="text-[11px] font-mono text-amber-300/80">
                            {item.path}
                          </span>

                          <span className="text-[11px] text-stone-500 font-mono">
                            {new Date(item.created_at).toLocaleTimeString('en-IN', {
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit',
                            })} • {new Date(item.created_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                          </span>
                        </div>

                        <p className="text-xs sm:text-sm font-mono font-medium text-stone-100 break-words">
                          {item.message}
                        </p>

                        {item.auto_fix_applied && (
                          <div className="flex items-center gap-1.5 text-[11px] font-mono text-emerald-400/90 pt-1">
                            <Zap className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                            <span>{item.auto_fix_applied}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-start">
                      {isOpen && (
                        <button
                          onClick={() => handleResolve(item.id)}
                          disabled={actionLoading === item.id}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-950/40 hover:bg-emerald-900/60 border border-emerald-500/30 text-emerald-300 text-[11px] font-bold transition-all"
                        >
                          <Check className="w-3 h-3" />
                          <span>Resolve</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Expanded Stack Trace Details */}
                  {isExpanded && (
                    <div className="mt-4 pt-3 border-t border-white/10 space-y-3 text-xs font-mono">
                      {item.user_agent && (
                        <div>
                          <span className="text-stone-500 block mb-1">User Agent:</span>
                          <span className="text-stone-300 bg-stone-950 p-2 rounded block border border-white/5 text-[11px] break-all">
                            {item.user_agent}
                          </span>
                        </div>
                      )}

                      {item.stack ? (
                        <div>
                          <span className="text-stone-500 block mb-1">Stack Trace:</span>
                          <pre className="bg-stone-950 p-3 rounded-lg border border-white/5 text-[11px] text-rose-300/80 overflow-x-auto whitespace-pre-wrap leading-relaxed max-h-60">
                            {item.stack}
                          </pre>
                        </div>
                      ) : (
                        <p className="text-stone-500 italic text-[11px]">No client stack trace captured.</p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
