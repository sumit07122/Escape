export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Compass, Users, UserRound, Sparkles, ShieldCheck, AlertCircle } from 'lucide-react';
import { getTripConfig } from '@/lib/trip-config';
import { INCLUSIONS_LIST, EXCLUSIONS_LIST, OPTIONAL_ACTIVITIES, TRIP_METADATA } from '@/lib/constants';

export const metadata = {
  title: 'Pricing | Himalayan Escape',
  description: 'Clear expedition pricing: ₹6,200 per traveller (₹6,000/person for Couples & Groups of 4+ with ₹200 off each person) with ₹1,000 advance deposit.',
};

export default async function PricingPage() {
  const config = await getTripConfig();
  const packagePrice = 6200;
  const discountedPrice = 6000;
  const deposit = 1000;
  const remaining = 5200;

  // Pricing Matrix: ₹6,200 single; ₹200/person off (₹6,000/person) for Couples (2) & Groups (4+)
  const pricingTiers = [
    { pax: 1, label: 'Solo Explorer', perPerson: 6200, discount: 0, total: 6200, deposit: 1000, balance: 5200 },
    { pax: 2, label: 'Couple / Duo (₹200 off/pax)', perPerson: 6000, discount: 400, total: 12000, deposit: 2000, balance: 10000 },
    { pax: 3, label: 'Trio', perPerson: 6200, discount: 0, total: 18600, deposit: 3000, balance: 15600 },
    { pax: 4, label: 'Group of 4 (₹200 off/pax)', perPerson: 6000, discount: 800, total: 24000, deposit: 4000, balance: 20000 },
    { pax: 5, label: 'Squad of 5 (₹200 off/pax)', perPerson: 6000, discount: 1000, total: 30000, deposit: 5000, balance: 25000 },
    { pax: 6, label: 'Squad of 6 (₹200 off/pax)', perPerson: 6000, discount: 1200, total: 36000, deposit: 6000, balance: 30000 },
    { pax: 10, label: 'Group of 10 (₹200 off/pax)', perPerson: 6000, discount: 2000, total: 60000, deposit: 10000, balance: 50000 },
  ];

  return (
    <main className="min-h-screen bg-[#f5f4ef] text-[#17251f]">
      {/* Header */}
      <section className="relative overflow-hidden border-b border-[#e6e2d8] bg-[#f8f7f2] px-4 pb-12 pt-14 sm:px-6 sm:pb-16 sm:pt-20">
        <div className="pointer-events-none absolute -right-20 -top-32 h-96 w-96 rounded-full bg-[#dbe8df] blur-3xl" />
        <div className="relative mx-auto max-w-6xl">
          <div className="mb-5 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#678275]">
            <Compass className="h-4 w-4" /> All-Inclusive Expedition Pricing
          </div>
          <h1 className="max-w-3xl text-4xl font-semibold leading-[1.02] tracking-[-0.05em] text-[#15392f] sm:text-6xl">
            Clear prices.<br className="hidden sm:block" /> Full Himalayan adventure.
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-[#65716b] sm:text-base">
            Single rate ₹{packagePrice.toLocaleString('en-IN')} per traveller (₹{remaining.toLocaleString('en-IN')} balance). Couples (2) and Groups of 4–5+ get a special ₹200 discount per person — just ₹{discountedPrice.toLocaleString('en-IN')}/person! Lock your seat with a ₹{deposit.toLocaleString('en-IN')} advance deposit today.
          </p>

          {/* Expedition Terms Card */}
          <div className="mt-7 flex max-w-4xl flex-col justify-between gap-4 rounded-[1.5rem] border border-[#ead7c3] bg-[#fffaf3] p-5 sm:flex-row sm:items-center sm:p-6 shadow-sm">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#bd744c]">
                <ShieldCheck className="w-3.5 h-3.5" /> Couple &amp; Group 4+ Special Offer
              </div>
              <h2 className="text-xl font-semibold tracking-tight text-[#15392f] sm:text-2xl">
                ₹6,200 Single • ₹6,000/Person for Couples &amp; 4+ Groups
              </h2>
              <p className="text-xs leading-5 text-[#65716b]">
                Reserve your seat with ₹1,000 advance/person. Settle the remaining balance (₹5,200 single or ₹5,000 discounted) at GLA University before boarding.
              </p>
            </div>
            <Link
              href="/book"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#173d32] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#245b4a] shrink-0 shadow"
            >
              Reserve Seat Now <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 space-y-12">
        {/* Transparent Booking Comparison Table */}
        <div className="rounded-[2rem] border border-[#e1ded5] bg-white p-6 sm:p-9 shadow-[0_15px_45px_rgba(21,57,47,0.06)] space-y-6">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#718078]">
              Transparent Pricing Matrix
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-[#163c32]">
              Official Traveller Pricing Breakdown
            </h2>
            <p className="text-xs text-[#748078]">
              Single rate: ₹6,200/person | Couples (2) &amp; Groups (4+): ₹6,000/person (₹200 special discount each). Advance: ₹1,000/person.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#eeece5] text-[11px] font-bold uppercase tracking-wider text-[#718078]">
                  <th className="py-3 px-3">Travellers</th>
                  <th className="py-3 px-3">Package Total</th>
                  <th className="py-3 px-3">Advance Deposit (Pay Now)</th>
                  <th className="py-3 px-3">Remaining Balance (Before Boarding)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f3f0e8]">
                {pricingTiers.map((tier) => (
                  <tr
                    key={tier.pax}
                    className="transition-colors hover:bg-[#f9f8f4]"
                  >
                    <td className="py-3.5 px-3 font-bold text-[#163c32]">
                      <span>{tier.pax} {tier.pax === 1 ? 'Traveller' : 'Travellers'}</span>
                      {tier.discount > 0 && (
                        <span className="ml-2 inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                          Save ₹{tier.discount.toLocaleString('en-IN')}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-3 font-extrabold text-[#17251f]">₹{tier.total.toLocaleString('en-IN')}</td>
                    <td className="py-3.5 px-3 text-[#bd744c] font-bold">
                      ₹{tier.deposit.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-3 font-bold text-[#163c32]">
                      ₹{tier.balance.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 2 Feature Cards: Inclusions & Optional Activities */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Card 1: Package Inclusions */}
          <article className="relative overflow-hidden rounded-[2rem] border border-[#e1ded5] bg-white p-7 shadow-sm sm:p-9 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#718078]">
                    All-Inclusive Package
                  </span>
                  <h3 className="mt-2 text-2xl font-bold tracking-tight text-[#163c32]">
                    What’s Included for ₹6,200
                  </h3>
                  <p className="mt-1 text-xs text-[#748078]">6 Days / 5 Nights Complete Student Expedition</p>
                </div>
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#edf3ef] text-[#163c32]">
                  <UserRound className="h-5 w-5" />
                </span>
              </div>

              <div className="mt-8 flex items-baseline gap-2">
                <span className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#17251f]">
                  ₹{packagePrice.toLocaleString('en-IN')}
                </span>
                <span className="text-sm font-medium text-[#77817b]">/ person</span>
              </div>
              <p className="mt-2 text-xs text-[#77817b]">
                ₹{deposit.toLocaleString('en-IN')} advance deposit · ₹{remaining.toLocaleString('en-IN')} due before coach boarding at GLA
              </p>

              <div className="my-6 h-px bg-[#eeece5]" />

              <ul className="space-y-3 text-xs sm:text-sm text-[#53635b]">
                {INCLUSIONS_LIST.map((inc, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <Check className="h-4 w-4 text-[#163c32] shrink-0 mt-0.5" />
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href="/book"
              className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#173d32] px-5 py-4 text-sm font-bold text-white transition hover:bg-[#245b4a]"
            >
              Reserve Your Seat <ArrowRight className="h-4 w-4" />
            </Link>
          </article>

          {/* Card 2: Optional Adventure Activities */}
          <article className="relative overflow-hidden rounded-[2rem] bg-[#153a30] p-7 text-white shadow-xl sm:p-9 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#f1c39e]">
                    Optional High-Adrenaline Sports
                  </span>
                  <h3 className="mt-2 text-2xl font-bold tracking-tight text-white">
                    Adventure Activities
                  </h3>
                  <p className="mt-1 text-xs text-emerald-100/80">
                    Day 4 Solang & Day 5 Kullu Valley (Optional)
                  </p>
                </div>
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/10 text-[#f5c696]">
                  <Compass className="h-5 w-5" />
                </span>
              </div>

              <div className="mt-8">
                <span className="text-lg font-bold text-[#f1c39e] block">
                  Separately Chargeable • Paid to Local Operators
                </span>
                <p className="mt-1 text-xs text-emerald-100/80">
                  Optional activities are NOT included in the ₹6,200 package price. Pricing depends on seasonal rates and operator tariffs.
                </p>
              </div>

              <div className="my-6 h-px bg-white/10" />

              <div className="space-y-4">
                {OPTIONAL_ACTIVITIES.map((act, i) => (
                  <div key={i} className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#f1c39e]" />
                      {act.name}
                    </span>
                    <p className="text-[11px] text-emerald-100/80 leading-relaxed">
                      {act.description}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-4 p-3 rounded-xl bg-amber-500/15 border border-amber-500/30 text-[11px] text-amber-200 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                <span>Activities depend strictly on weather, wind, river flow safety, and government clearances.</span>
              </div>
            </div>

            <Link
              href="/itinerary"
              className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#f1c39e] px-5 py-4 text-sm font-bold text-[#1d2e27] transition hover:bg-white"
            >
              View Full Itinerary <ArrowRight className="h-4 w-4" />
            </Link>
          </article>
        </div>

        {/* 3 Easy Steps */}
        <section className="rounded-[2rem] border border-[#e5e1d7] bg-white p-6 sm:p-8 shadow-sm">
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8b806f]">Three easy steps</span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#163c32]">How Booking Works</h2>
            </div>
            <p className="text-xs text-[#77817b]">No hidden fees. Your final total is verified before checkout.</p>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <article className="rounded-2xl bg-[#f7f7f2] p-5 space-y-2">
              <span className="font-mono text-xs font-bold tracking-widest text-[#c17950]">01</span>
              <h3 className="text-base font-bold text-[#203c32]">Select Your Bus Seats</h3>
              <p className="text-xs leading-relaxed text-[#6e7972]">Pick your preferred window or aisle seat on the live seat map with a guaranteed 10-minute hold.</p>
            </article>
            <article className="rounded-2xl bg-[#f7f7f2] p-5 space-y-2">
              <span className="font-mono text-xs font-bold tracking-widest text-[#c17950]">02</span>
              <h3 className="text-base font-bold text-[#203c32]">Pay ₹1,000 Advance</h3>
              <p className="text-xs leading-relaxed text-[#6e7972]">Pay ₹1,000 advance per seat via official UPI QR / Gateway to permanently confirm your reservation and receive your digital boarding pass.</p>
            </article>
            <article className="rounded-2xl bg-[#f7f7f2] p-5 space-y-2">
              <span className="font-mono text-xs font-bold tracking-widest text-[#c17950]">03</span>
              <h3 className="text-base font-bold text-[#203c32]">Settle Balance at GLA Boarding</h3>
              <p className="text-xs leading-relaxed text-[#6e7972]">Remaining balance of ₹5,200 per traveller must be paid before boarding the AC Traveller Bus at GLA University, Mathura.</p>
            </article>
          </div>
        </section>
      </section>
    </main>
  );
}
