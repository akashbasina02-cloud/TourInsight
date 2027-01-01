import React from 'react';
import { budgetOptions, preferredBudgetOption } from '@/lib/planOptions';
import { computeBudgetBreakdown, fmtRupee } from '@/lib/tripEngine';

export default function BudgetView({ trip, stopsCount }) {
  const b = computeBudgetBreakdown(trip, stopsCount);
  const custom = Number(trip.custom_budget || 0);
  const over = custom > 0 && b.grandTotal > custom;
  const options = budgetOptions(trip, stopsCount);
  const suggested = preferredBudgetOption(options);
  const rows = [
    ['Outbound transport', b.outbound == null ? 'Not estimated' : fmtRupee(b.outbound)],
    ['Return transport', b.returnFare == null ? 'Not estimated' : fmtRupee(b.returnFare)],
    ['Accommodation', fmtRupee(b.stayTotal)],
    ['Food', fmtRupee(b.foodTotal)],
    ['Local transport', fmtRupee(b.localTransportTotal)],
    ['Attraction tickets', fmtRupee(b.attractionsTotal)],
    ...(b.guideTotal ? [['Optional guide', fmtRupee(b.guideTotal)]] : []),
    ['Emergency buffer · 8%', fmtRupee(b.emergencyBuffer)],
  ];
  return <section className="rounded-2xl bg-card p-5 text-card-foreground shadow-xl sm:p-7">
    <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#1E6B69]">Planning estimate · INR</div>
    <div className="mt-2 flex flex-wrap items-end justify-between gap-4"><div><h2 className="font-heading text-2xl font-semibold">Trip budget</h2><div className="mt-2 font-heading text-4xl font-semibold">{fmtRupee(b.grandTotal)}</div></div>{custom > 0 ? <div className={`rounded-xl px-4 py-3 text-sm ${over ? 'bg-[#C15B3E]/10 text-[#a94d33]' : 'bg-[#1E6B69]/10 text-[#0f766e]'}`}><div className="font-mono text-[10px] uppercase">Your budget · {fmtRupee(custom)}</div><div className="mt-1 font-semibold">{over ? `${fmtRupee(b.grandTotal - custom)} over budget` : `${fmtRupee(custom - b.grandTotal)} ${options[0].knownTransport?'remaining in estimate':'remaining before unknown transport'}`}</div></div> : null}</div>
    <div className="mt-6 divide-y divide-border">{rows.map(([label,value]) => <div key={label} className="flex items-center justify-between gap-4 py-3 text-sm"><span className="text-muted-foreground">{label}</span><strong>{value}</strong></div>)}</div>
    <p className="mt-5 text-xs leading-relaxed text-muted-foreground">These are planning estimates, not live fares or booking prices. TourInsight does not process payments or make bookings.</p>
    <div className="mt-7 border-t border-border pt-6">
      <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#1E6B69]">Budget scenario lab</div>
      <h3 className="mt-2 font-heading text-xl font-semibold">Compare travel styles</h3>
      <p className="mt-2 text-sm text-muted-foreground">Your dates, travellers, stops, transport mode and guide preference stay the same. Compare the estimated accommodation, food, local transport and admission costs for each tier. This does not edit the saved trip.</p>
      {custom>0&&<p role="status" className="mt-3 rounded-lg border border-[#1E6B69]/40 bg-[#1E6B69]/5 p-3 text-sm">{suggested?`${suggested.knownTransport?'Best estimated fit':'Provisional fit'}: ${suggested.level} · highest comfort tier within the estimated target.`:'No tier fits the entered budget under these assumptions.'}</p>}
      <div className="mt-4 grid gap-3 sm:grid-cols-3">{options.map(o=><article key={o.level} className={`rounded-xl border p-4 ${o.current?'border-[#1E6B69] bg-[#1E6B69]/5':'border-border'}`}><div className="font-mono text-[11px] uppercase text-muted-foreground">{o.level}{o.current?' · Current':''}</div><div className="mt-1 font-heading text-2xl font-semibold">{fmtRupee(o.budget.grandTotal)}</div>{o.headroom!==null&&<p className="mt-2 text-xs">{!o.knownTransport&&o.headroom>=0?'Incomplete estimate · ':''}{o.headroom<0?`${fmtRupee(-o.headroom)} over budget`:`${fmtRupee(o.headroom)} remaining in estimate`}</p>}<p className="mt-2 text-xs text-muted-foreground">{o.budget.grandTotal<b.grandTotal?`Estimated saving: ${fmtRupee(b.grandTotal-o.budget.grandTotal)}`:o.budget.grandTotal>b.grandTotal?`Additional estimate: ${fmtRupee(o.budget.grandTotal-b.grandTotal)}`:'Baseline estimate'}</p></article>)}</div>
      {!options[0].knownTransport&&<p className="mt-3 rounded-lg bg-[#C15B3E]/10 p-3 text-xs text-[#a94d33]">Intercity transport is not estimated; a lower price or positive remaining budget does not establish affordability.</p>}
      <p className="mt-3 text-xs text-muted-foreground">All scenarios use the same bundled indicative rates and 8% reserve. Not live prices.</p>
    </div>
  </section>;
}
