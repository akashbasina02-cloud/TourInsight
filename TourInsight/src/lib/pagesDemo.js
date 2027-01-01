import { findDestinationData } from './countryData.js';
import { computeBudgetBreakdown, estimateTransport, generateItinerary, haversineKm, fmtRupee } from './tripEngine.js';

export const DEMO_STORE_KEY = 'tourinsight.pages.trips.v1';
const MAX_TRIPS = 20;
const MAX_STOPS = 150;
const interests = new Set(['history','food','nature','art','nightlife','shopping','beaches','offbeat']);
const clamp = (value, min, max, fallback) => Number.isFinite(Number(value)) ? Math.min(max, Math.max(min, Math.floor(Number(value)))) : fallback;
const clean = (value, max = 120) => String(value ?? '').replace(/[\r\n\u0000-\u001f]/g, ' ').trim().slice(0, max);

export function makeDemoTrip(input, id = () => crypto.randomUUID()) {
  const destination = clean(input.destination);
  if (!destination) throw new Error('Enter a destination.');
  const origin = clean(input.origin);
  const date = clean(input.start_date, 10);
  const start = new Date(date + 'T00:00:00');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(start.getTime())) throw new Error('Choose a valid start date.');
  const days = clamp(input.days, 1, 30, 3);
  const pace = clamp(input.pace, 2, 4, 3);
  const chosen = (input.interests || []).filter(i => interests.has(i));
  const plan = generateItinerary({ destination, days, pace, interests: chosen, startDate: start });
  const from = findDestinationData(origin)?.coords;
  const to = findDestinationData(destination)?.coords;
  const transport_mode = clean(input.transport_mode) || 'flight';
  const transportation = from && to
    ? estimateTransport(haversineKm(from.lat, from.lon, to.lat, to.lon), transport_mode)
    : undefined;
  const trip = {
    id: id(), name: plan.trip_title, destination, origin, days, pace,
    travellers: clamp(input.travellers, 1, 20, 1), start_date: date,
    hotel_preference: ['budget','standard','premium'].includes(input.hotel_preference) ? input.hotel_preference : 'standard',
    custom_budget: clamp(input.custom_budget, 0, 100000000, 0),
    guide_requested: !!input.guide_requested,
    transport_mode, transport_json: transportation,
    created_date: new Date().toISOString(),
    source: findDestinationData(destination) ? 'Bundled destination activities' : 'Generic planning suggestions',
  };
  return { trip, stops: plan.days.flatMap(d => d.items.map((item, index) => ({
    ...item, id: id(), trip_id: trip.id, day_number: d.day, sequence: index + 1,
  }))) };
}

export function loadDemoTrips(storage) {
  try {
    const data = JSON.parse(storage.getItem(DEMO_STORE_KEY) || '[]');
    if (!Array.isArray(data)) return [];
    return data.filter(row => row?.trip?.id && typeof row.trip.destination === 'string' &&
      Number.isInteger(row.trip.days) && row.trip.days >= 1 && row.trip.days <= 30 &&
      ['budget','standard','premium'].includes(row.trip.hotel_preference) &&
      Array.isArray(row.stops) && row.stops.length <= MAX_STOPS).slice(0, MAX_TRIPS);
  } catch { return []; }
}

export function persistDemoTrips(storage, rows) {
  try { storage.setItem(DEMO_STORE_KEY, JSON.stringify(rows.slice(0, MAX_TRIPS))); return true; }
  catch { return false; }
}

export function addDemoTrip(rows, record) { return [record, ...rows].slice(0, MAX_TRIPS); }

export function editDemoStops(record, day, action, idFactory = () => crypto.randomUUID()) {
  let selected = record.stops.filter(s => s.day_number === day).sort((a,b) => a.sequence - b.sequence);
  const others = record.stops.filter(s => s.day_number !== day);
  if (action.type === 'add') {
    if (record.stops.length >= MAX_STOPS) throw new Error('This demo supports up to 150 stops per trip.');
    const activity = clean(action.activity);
    if (!activity) throw new Error('Enter an activity.');
    const time = /^([01]\d|2[0-3]):[0-5]\d$/.test(action.time || '') ? action.time : '10:00';
    selected.push({ id: idFactory(), trip_id: record.trip.id, day_number: day, time,
      activity, place_name: activity, notes: clean(action.notes, 500) });
  } else {
    const index = selected.findIndex(s => s.id === action.id);
    if (index < 0) return record;
    if (action.type === 'delete') selected.splice(index, 1);
    if (action.type === 'up' && index > 0) [selected[index - 1], selected[index]] = [selected[index], selected[index - 1]];
    if (action.type === 'down' && index < selected.length - 1) [selected[index], selected[index + 1]] = [selected[index + 1], selected[index]];
  }
  selected = selected.map((s, i) => ({ ...s, sequence: i + 1 }));
  return { ...record, stops: [...others, ...selected].sort((a,b) => a.day_number-b.day_number || a.sequence-b.sequence) };
}

export function demoAnswer(question, record) {
  const q = clean(question, 300).toLowerCase();
  if (!record) return 'Generate or open a saved trip first.';
  if (/emergency|police|ambulance|safe|sos|weather/.test(q)) return 'This is an offline planning prototype, not live travel or emergency advice. Check official sources for current conditions, and use the local emergency service in your destination.';
  if (/budget|cost|money|price/.test(q)) return 'Estimated planning total: ' + fmtRupee(computeBudgetBreakdown(record.trip, record.stops.length).grandTotal) + '. This excludes any intercity transport that could not be estimated and is not a live fare.';
  const day = Number(q.match(/day\s*(\d+)/)?.[1]);
  if (day) {
    const items = record.stops.filter(s => s.day_number === day);
    return items.length ? items.map(s => s.time + ' · ' + s.activity).join('\n') : 'No stops scheduled for that day.';
  }
  if (/route|map|stop|places/.test(q)) return 'Use the Route order tab for the selected day. It shows the planned sequence, not a geographic or navigation map.';
  return 'Ask about a day (e.g. Day 2), budget or route. This rule-based assistant uses only the plan stored in this browser.';
}

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function exportDemoHtml(record) {
  const {trip,stops} = record;
  const b = computeBudgetBreakdown(trip,stops.length);
  const schedule = Array.from({length:trip.days}, (_,i) =>
    '<section><h2>Day '+(i+1)+'</h2>'+stops.filter(s=>s.day_number===i+1).map(s=>
      '<article><strong>'+esc(s.time)+' · '+esc(s.activity)+'</strong><p>'+esc(s.notes)+'</p></article>').join('')+'</section>').join('');
  return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>'+esc(trip.destination)+' · TourInsight</title><style>body{font:16px system-ui;background:#12203a;color:white;margin:0}main{max-width:850px;margin:auto;padding:26px}section{background:white;color:#12203a;padding:22px;border-radius:18px;margin:14px 0}article{border-top:1px solid #e2e8f0;padding:14px 0}p{line-height:1.5}h1{font-family:Georgia;font-size:40px}.label{color:#8ee0d4;letter-spacing:.1em;font-size:12px}</style><main><p class="label">TOURINSIGHT · GITHUB PAGES DEMO · OFFLINE SNAPSHOT</p><h1>'+esc(trip.name)+'</h1><p>'+esc(trip.start_date)+' · '+trip.days+' days · '+trip.travellers+' traveller(s)</p><section><h2>Planning estimate</h2><strong>'+esc(fmtRupee(b.grandTotal))+'</strong><p>Not a booking price or safety assessment. Unestimated intercity transport is not included.</p></section>'+schedule+'<p>Verify opening hours, weather, travel routes and safety with official sources before travel. This file contains only the saved itinerary.</p></main></html>';
}
