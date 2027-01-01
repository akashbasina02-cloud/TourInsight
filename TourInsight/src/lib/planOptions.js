import { computeBudgetBreakdown, haversineKm, BUDGET_RATES } from './tripEngine.js';

// Explore only lodging/tier assumptions. Travel mode, passenger count, the
// itinerary, and the requested guide remain fixed. No simulated booking.
export function budgetOptions(trip, stopsCount) {
  const target = Number(trip.custom_budget || 0);
  const current = Object.hasOwn(BUDGET_RATES, trip.hotel_preference) ? trip.hotel_preference : 'standard';
  const knownTransport = !!trip.transport_json &&
    Number.isFinite(trip.transport_json.oneWay) && Number.isFinite(trip.transport_json.returnFare);
  const sameCity = !!trip.origin && String(trip.origin).trim().toLowerCase() === String(trip.destination || '').trim().toLowerCase();
  return Object.keys(BUDGET_RATES).map(level => {
    const budget = computeBudgetBreakdown({...trip, hotel_preference:level, transport_json:knownTransport ? trip.transport_json : null}, stopsCount);
    return {level, budget, current:current === level, knownTransport:knownTransport || sameCity,
      headroom:target > 0 ? target-budget.grandTotal : null};
  });
}

// Choose the highest comfort tier whose estimated total fits the target.
// Unknown transport makes a recommendation provisional, never a budget promise.
export function preferredBudgetOption(options) {
  if (!options.length || options[0].headroom === null) return null;
  return [...options].reverse().find(o=>o.headroom>=0) || null;
}

export const hasCoordinates = stop => Number.isFinite(stop.lat) && Number.isFinite(stop.lon) &&
  Math.abs(stop.lat) <= 90 && Math.abs(stop.lon) <= 180;
function routeDistance(indices, matrix) {
  return indices.slice(1).reduce((sum, i, n) => sum + matrix[indices[n]][i], 0);
}

// Open path, departure at the first scheduled stop (not a hotel/road route).
// For <=9 stops use exhaustive permutations with branch-and-bound pruning;
// larger plans deliberately receive only a deterministic greedy suggestion.
// Do not optimize partial data because that would omit real itinerary stops.
export function routeSuggestion(stops) {
  const ordered = [...stops].sort((a,b)=>a.sequence-b.sequence);
  if (ordered.length<3) return {available:false, reason:'At least three stops are needed for a route comparison.'};
  if (!ordered.every(hasCoordinates)) return {available:false, reason:'Every stop on this day needs mapped coordinates.'};
  if (new Set(ordered.map(s=>s.id)).size!==ordered.length) return {available:false,reason:'The day contains duplicate stop identifiers.'};
  const matrix=ordered.map(a=>ordered.map(b=>haversineKm(a.lat,a.lon,b.lat,b.lon)));
  const original=ordered.map((_,i)=>i);
  const before=routeDistance(original,matrix);
  let best=[...original], after=before;
  const remaining=original.slice(1);
  if (ordered.length<=9) {
    function visit(path, unused, distance) {
      if (distance >= after) return;
      if (!unused.length) {best=path;after=distance;return;}
      for(const candidate of unused) visit([...path,candidate],unused.filter(i=>i!==candidate),distance+matrix[path.at(-1)][candidate]);
    }
    visit([0],remaining,0);
  } else {
    const path=[0], unused=[...remaining];
    while(unused.length){const previous=path.at(-1);unused.sort((a,b)=>matrix[previous][a]-matrix[previous][b]||a-b);path.push(unused.shift());}
    const km=routeDistance(path,matrix);
    if (km<after) {best=path;after=km;}
  }
  return {available:true, before, after, improvement:Math.max(0,before-after),
    method:ordered.length<=9?'exact bounded search':'nearest-neighbor heuristic',
    order:best.map(i=>ordered[i])};
}
