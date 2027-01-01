import test from 'node:test';
import assert from 'node:assert/strict';
import {budgetOptions, preferredBudgetOption, routeSuggestion} from '../src/lib/planOptions.js';
import { computeBudgetBreakdown } from '../src/lib/tripEngine.js';

test('budget comparison keeps trip assumptions and matches the saved tier',()=>{
 const trip={destination:'Hyderabad',origin:'Delhi',days:3,travellers:2,hotel_preference:'standard',custom_budget:25000,guide_requested:true,transport_json:{oneWay:1500,returnFare:1200}};
 const snapshot=structuredClone(trip), options=budgetOptions(trip,9);
 assert.deepEqual(trip,snapshot);
 assert.deepEqual(options.map(o=>o.level),['budget','standard','premium']);
 assert.equal(preferredBudgetOption(options)?.level,[...options].reverse().find(o=>o.headroom>=0)?.level);
 assert.equal(preferredBudgetOption(budgetOptions({...trip,custom_budget:1},9)),null);
 assert.equal(options[1].budget.grandTotal,computeBudgetBreakdown(trip,9).grandTotal);
 assert.ok(options[0].budget.grandTotal<options[1].budget.grandTotal);
 assert.ok(options[1].budget.grandTotal<options[2].budget.grandTotal);
 for(const o of options){assert.equal(o.budget.transportTotal,5400);assert.equal(o.budget.totalStops,9);assert.equal(o.budget.travelers,2);assert.equal(o.headroom,25000-o.budget.grandTotal);assert.ok(o.knownTransport);}
});
test('budget comparison identifies excluded intercity travel and no cap',()=>{
 assert.ok(budgetOptions({destination:'Paris',origin:'Tokyo',days:2},5).every(o=>!o.knownTransport&&o.headroom===null));
});
function stop(id,sequence,lon,lat=0){return {id,sequence,lon,lat};}
test('exact open-path search improves a zigzag and does not mutate stops',()=>{
 const stops=[stop('a',1,0),stop('b',2,3),stop('c',3,1),stop('d',4,2)];
 const copy=structuredClone(stops), r=routeSuggestion(stops);
 assert.equal(r.method,'exact bounded search');assert.deepEqual(r.order.map(s=>s.id),['a','c','d','b']);
 assert.ok(r.after<r.before);assert.equal(r.improvement,r.before-r.after);assert.deepEqual(stops,copy);
});
test('route comparison retains an already optimal path and refuses partial data',()=>{
 const stops=[stop('a',1,0),stop('b',2,1),stop('c',3,2)];
 assert.equal(routeSuggestion(stops).improvement,0);
 assert.equal(routeSuggestion([stops[0],stops[1],{...stops[2],lon:null}]).available,false);
 assert.equal(routeSuggestion(stops.slice(0,2)).available,false);
 assert.equal(routeSuggestion([...stops,{...stops[2],sequence:4}]).available,false);
});
test('large day heuristic is deterministic and never reports a worse route',()=>{
 const stops=[0,19,1,18,2,17,3,16,4,15,5,14,6,13].map((lon,i)=>stop(String(i),i+1,lon));
 const r=routeSuggestion(stops);
 assert.equal(r.method,'nearest-neighbor heuristic');
 assert.ok(r.after<=r.before);
 assert.equal(r.order[0].id,'0');
 assert.deepEqual(r.order.map(s=>s.id).sort(),stops.map(s=>s.id).sort());
 assert.deepEqual(routeSuggestion(stops),r);
});
