import React, { useState } from 'react';
import { ArrowDown, ArrowUp, CalendarPlus, Compass, Download, Globe, MapPin, Plus, Rocket, Shield, Sparkles, Trash2 } from 'lucide-react';
import PlannerForm from '@/components/planner/PlannerForm';
import BudgetView from '@/components/trip/BudgetView';
import { COUNTRY_DATA } from '@/lib/countryData';
import { fmtRupee, computeBudgetBreakdown, buildIcsText } from '@/lib/tripEngine';
import { addDemoTrip, demoAnswer, editDemoStops, exportDemoHtml, loadDemoTrips, makeDemoTrip, persistDemoTrips } from '@/lib/pagesDemo';

const button = 'rounded-xl border border-border px-4 py-2.5 font-mono text-xs transition hover:border-[#1E6B69] hover:text-[#1E6B69] disabled:opacity-40';
const accent = 'rounded-xl bg-[#1E6B69] px-5 py-3 font-mono text-xs uppercase tracking-wide text-white hover:bg-[#155350]';
const title = 'font-heading text-3xl font-semibold';
const small = 'font-mono text-[10px] uppercase tracking-[.16em] text-[#1E6B69]';
const panel = 'rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-xl sm:p-7';
const countries = Object.keys(COUNTRY_DATA).sort();

function storage() { try { return window.localStorage; } catch { return null; } }
function jump(id) { document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
function download(text, type, name) {
  const url = URL.createObjectURL(new Blob([text], {type}));
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
function safeFilename(name) { return name.replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'').toLowerCase() || 'trip'; }

export default function PagesDemo() {
  const [rows, setRows] = useState(() => loadDemoTrips(storage()));
  const [active, setActive] = useState(() => loadDemoTrips(storage())[0]?.trip.id || '');
  const [country, setCountry] = useState('India');
  const [initial, setInitial] = useState({});
  const [status, setStatus] = useState('');
  const [notice, setNotice] = useState('');
  const [day, setDay] = useState(1);
  const [tab, setTab] = useState('itinerary');
  const [activity, setActivity] = useState('');
  const [time, setTime] = useState('10:00');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);
  const record = rows.find(r => r.trip.id === active);
  const trip = record?.trip;
  const stops = (record?.stops || []).filter(s => s.day_number === day);

  const save = (next) => {
    setRows(next);
    const saved = persistDemoTrips(storage(), next);
    setNotice(saved ? 'Saved on this browser only.' : 'Browser storage is unavailable. Your changes will be lost on reload.');
  };
  const open = id => { setActive(id); setDay(1); setTab('itinerary'); setAnswer(''); setConfirmDelete(null); setTimeout(() => jump('result'), 50); };
  const generate = input => {
    try {
      const next = makeDemoTrip(input);
      save(addDemoTrip(rows, next));
      setStatus('Trip generated.');
      open(next.trip.id);
    } catch (err) { setStatus(err.message); }
  };
  const edit = action => {
    try { save(rows.map(r => r.trip.id === active ? editDemoStops(r, day, action) : r)); }
    catch (err) { setNotice(err.message); }
  };
  const removeTrip = id => {
    if (confirmDelete !== id) { setConfirmDelete(id); return; }
    const next = rows.filter(r => r.trip.id !== id);
    save(next);
    setConfirmDelete(null);
    if (active === id) { setActive(next[0]?.trip.id || ''); setDay(1); setAnswer(''); }
  };

  return <div className="min-h-screen">
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#12203A] text-white shadow">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
        <button onClick={() => jump('top')} className="font-heading text-2xl font-semibold">TourInsight</button>
        <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
          <button onClick={() => jump('explorer')}>Explore</button><button onClick={() => jump('planner')}>Plan a trip</button>
          <button onClick={() => jump('saved')}>My demo trips</button>
          <a href="https://github.com/akashbasina02-cloud/TourInsight" className="rounded-lg border border-white/30 px-3 py-2">Source ↗</a>
        </div>
      </div>
    </header>
    <section id="top" className="relative overflow-hidden bg-[#12203A] px-5 py-20 text-center text-white" style={{backgroundImage:'radial-gradient(ellipse at 70% 10%, #247b79 0, transparent 40%),radial-gradient(ellipse at 0% 100%,#345a79 0,transparent 42%)'}}>
      <div className="mx-auto max-w-4xl">
        <p className="mb-4 flex items-center justify-center gap-2 font-mono text-[11px] uppercase tracking-[.2em] text-[#a4ded6]"><Globe className="h-4 w-4"/> Github Pages · interactive portfolio demo</p>
        <h1 className="font-heading text-5xl font-semibold leading-tight sm:text-7xl">Plan smart.<br/><em className="font-normal text-[#E4CE94]">Explore more.</em></h1>
        <p className="mx-auto mt-6 max-w-xl leading-relaxed text-slate-200">Discover destinations, generate a personalized daily itinerary and budget, edit your stops and download your plan. Powered by TourInsight’s original planning engine.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3"><button onClick={() => jump('planner')} className="rounded-xl bg-[#C15B3E] px-6 py-3.5 font-mono text-xs uppercase tracking-widest text-white"><Rocket className="mr-2 inline h-4 w-4"/> Start planning</button><button onClick={() => jump('explorer')} className="rounded-xl border border-white/50 px-6 py-3.5 font-mono text-xs uppercase tracking-widest"><Compass className="mr-2 inline h-4 w-4"/> Explore the world</button></div>
        <p className="mt-6 text-xs text-slate-300">No sign-in or backend required · no live booking, safety assessment, weather or geographic routing.</p>
      </div>
    </section>

    <main className="mx-auto max-w-6xl space-y-10 px-4 py-10 pb-20">
      <section className={panel} id="explorer" style={{scrollMarginTop:'88px'}}>
        <p className={small}><Globe className="mr-2 inline h-4 w-4"/>World explorer · bundled destination library</p>
        <h2 className={title}>Discover a destination.</h2>
        <div className="mt-4 flex flex-wrap gap-3"><label htmlFor="country" className="sr-only">Choose country</label><select id="country" className="ti-input max-w-xs" value={country} onChange={e => setCountry(e.target.value)}>{countries.map(c => <option key={c} value={c}>{COUNTRY_DATA[c].emoji} {c}</option>)}</select></div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(COUNTRY_DATA[country]?.places || []).map(([place,type,description]) => <button key={place} className="rounded-xl border border-border p-4 text-left transition hover:border-[#1E6B69] hover:bg-[#1E6B69]/5" onClick={() => {setInitial({destination:place});jump('planner');}}>
            <span className={small}>{type}</span><h3 className="mt-2 font-heading text-xl font-semibold"><MapPin className="mr-1 inline h-4 w-4"/>{place}</h3><p className="mt-2 text-sm text-muted-foreground">{description}</p><span className="mt-4 block text-xs font-semibold text-[#1E6B69]">Use destination →</span>
          </button>)}
        </div>
      </section>
      <section id="planner" style={{scrollMarginTop:'88px'}}><PlannerForm demo initial={initial} onGenerate={generate} generating={false} status={status}/></section>

      <section id="saved" className={panel} style={{scrollMarginTop:'88px'}}>
        <p className={small}>Browser-local dashboard</p><h2 className={title}>My demo trips</h2>
        <p className="mt-2 text-sm text-muted-foreground">Up to 20 recent trips, saved only in this browser. Do not enter personal information. Clearing browser data removes them.</p>
        <div role="status" className="mt-3 text-sm text-[#1E6B69]">{notice}</div>
        {rows.length ? <div className="mt-5 grid gap-3 sm:grid-cols-2">{rows.map(r => <article className="rounded-xl border border-border p-4" key={r.trip.id}>
          <p className={small}>{r.trip.destination} · {r.trip.days} days</p><h3 className="mt-1 font-heading text-xl">{r.trip.name}</h3><p className="mt-2 text-sm text-muted-foreground">{fmtRupee(computeBudgetBreakdown(r.trip,r.stops.length).grandTotal)} estimate</p>
          <div className="mt-3 flex flex-wrap gap-2"><button className={accent} onClick={() => open(r.trip.id)}>Open trip</button><button className={button} onClick={() => removeTrip(r.trip.id)}><Trash2 className="mr-1 inline h-3.5 w-3.5"/>{confirmDelete === r.trip.id ? 'Confirm deletion' : 'Delete'}</button>{confirmDelete===r.trip.id&&<button className={button} onClick={()=>setConfirmDelete(null)}>Cancel</button>}</div>
        </article>)}</div> : <p className="mt-5 rounded-xl border border-dashed p-7 text-center text-muted-foreground">No trips yet. Generate a plan above.</p>}
      </section>

      {record && <section id="result" style={{scrollMarginTop:'88px'}} className="space-y-5">
        <div className={panel}><p className={small}>{trip.source} · Planning estimates</p><h2 className={title}>{trip.name}</h2><p className="mt-2 text-sm text-muted-foreground">{trip.start_date} · {trip.days} day(s) · {trip.travellers} traveller(s) · {record.stops.length} stops</p><div className="mt-5 flex flex-wrap gap-2">
          <button className={accent} onClick={()=>download(exportDemoHtml(record),'text/html',safeFilename(trip.destination)+'-tourinsight.html')}><Download className="mr-2 inline h-4 w-4"/>Offline trip pack</button>
          <button className={button} onClick={()=>download(buildIcsText(trip,record.stops),'text/calendar',safeFilename(trip.destination)+'-itinerary.ics')}><CalendarPlus className="mr-2 inline h-4 w-4"/>Calendar</button>
        </div><p className="mt-3 text-xs text-muted-foreground">Calendar times are approximate; exported HTML is a standalone snapshot.</p></div>
        <div className="flex flex-wrap gap-2 rounded-xl bg-muted p-2">{[['itinerary','Itinerary'],['route','Route order'],['budget','Budget'],['safety','Travel checklist']].map(([key,label])=><button key={key} onClick={()=>setTab(key)} className={tab===key?accent:button}>{label}</button>)}</div>
        {['itinerary','route'].includes(tab) && <div className="flex gap-2 overflow-x-auto">{Array.from({length:trip.days},(_,i)=>i+1).map(d=><button key={d} onClick={()=>setDay(d)} className={day===d?accent:button}>Day {d}</button>)}</div>}
        {tab==='itinerary' && <div className="space-y-3">
          {stops.map((s,i)=><article key={s.id} className={panel}><div className="flex flex-wrap justify-between gap-3"><div><p className={small}>{s.time} · Stop {i+1}</p><h3 className="mt-1 font-heading text-xl font-semibold">{s.activity}</h3></div><div className="flex gap-1"><button aria-label="Move stop up" disabled={i===0} className={button} onClick={()=>edit({type:'up',id:s.id})}><ArrowUp className="h-4 w-4"/></button><button aria-label="Move stop down" disabled={i===stops.length-1} className={button} onClick={()=>edit({type:'down',id:s.id})}><ArrowDown className="h-4 w-4"/></button><button aria-label="Remove stop" className={button+' text-[#C15B3E]'} onClick={()=>edit({type:'delete',id:s.id})}><Trash2 className="h-4 w-4"/></button></div></div><p className="mt-3 text-sm text-muted-foreground">{s.notes}</p>{s.tip&&<p className="mt-2 text-xs text-[#1E6B69]">Tip: {s.tip}</p>}</article>)}
          {!stops.length && <p className="text-center text-muted-foreground">No stops for this day yet.</p>}
          <form className={panel+' grid gap-3 sm:grid-cols-[130px_1fr_auto]'} onSubmit={e=>{e.preventDefault();edit({type:'add',activity,time});setActivity('');}}>
            <label className="text-xs">Time<input className="ti-input" type="time" value={time} onChange={e=>setTime(e.target.value)}/></label>
            <label className="text-xs">Activity<input required maxLength={120} className="ti-input" value={activity} onChange={e=>setActivity(e.target.value)} placeholder="Activity or place"/></label>
            <button className={accent+' self-end'}><Plus className="mr-1 inline h-4 w-4"/> Add stop</button>
          </form>
        </div>}
        {tab==='route' && <div className={panel}><p className={small}>Schematic only · no geographic coordinates</p><h3 className={title}>Day {day} route order</h3><p className="mt-3 text-sm text-muted-foreground">Follow the stop sequence. This is not a navigation map or a verified route.</p><ol className="ml-5 mt-5 space-y-6 border-l-2 border-[#1E6B69] pl-6">{stops.map((s,i)=><li key={s.id} className="relative rounded-xl border bg-muted/30 p-4"><span className="absolute -left-10 top-4 grid h-7 w-7 place-items-center rounded-full bg-[#1E6B69] text-xs font-semibold text-white">{i+1}</span><p className={small}>{s.time}</p><h4 className="font-heading text-lg font-semibold">{s.activity}</h4></li>)}</ol></div>}
        {tab==='budget' && <BudgetView trip={trip} stopsCount={record.stops.length}/>}
        {tab==='safety' && <div className={panel}><p className={small}><Shield className="mr-1 inline h-4 w-4"/> General travel planning only</p><h3 className={title}>Before you travel</h3><ul className="mt-5 list-disc space-y-3 pl-5 text-muted-foreground"><li>Verify official entry requirements, opening hours, local rules and weather.</li><li>Save offline copies of the itinerary and important contacts.</li><li>Research local transportation and travel advisories for your destination.</li><li>Check local emergency contact numbers before travelling; no live alerting or SOS is available here.</li></ul></div>}
        <section className={panel}><p className={small}><Sparkles className="mr-2 inline h-4 w-4"/>Local rule-based assistant</p><h3 className={title}>Ask about your plan.</h3><form className="mt-4 flex flex-wrap gap-3" onSubmit={e=>{e.preventDefault();setAnswer(demoAnswer(question,record));}}><label className="sr-only" htmlFor="question">Ask about itinerary or budget</label><input id="question" required maxLength={300} className="ti-input min-w-[200px] flex-1" placeholder="How much will this cost?" value={question} onChange={e=>setQuestion(e.target.value)}/><button className={accent}>Ask</button></form><div role="status" className="mt-4 whitespace-pre-wrap text-sm text-muted-foreground">{answer}</div></section>
      </section>}
      <footer className="border-t pt-6 text-xs leading-relaxed text-muted-foreground">TourInsight · Smart India Hackathon travel and tourism prototype. GitHub Pages hosts this browser-only portfolio edition; original full-stack authentication, provider APIs and geographic map services remain separate in the source repository.</footer>
    </main>
  </div>;
}
