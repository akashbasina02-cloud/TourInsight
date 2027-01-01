import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDemoTrip, editDemoStops, demoAnswer, exportDemoHtml, persistDemoTrips, loadDemoTrips } from '../src/lib/pagesDemo.js';
const input = { destination:'Hyderabad', origin:'Delhi', start_date:'2027-01-01', days:2, pace:3, travellers:2, interests:['food','history'], hotel_preference:'standard', transport_mode:'train' };

test('Pages demo uses deterministic itinerary and known-location transport estimate',()=>{
  const a=makeDemoTrip(input), b=makeDemoTrip(input);
  assert.equal(a.stops.length,6);
  assert.deepEqual(a.stops.map(s=>s.activity),b.stops.map(s=>s.activity));
  assert.ok(a.trip.transport_json.roundTrip>0);
  assert.equal(makeDemoTrip({...input, origin:'Unmapped fictional place xx'}).trip.transport_json, undefined);
  assert.throws(()=>makeDemoTrip({...input,destination:''}),/destination/i);
});

test('Pages demo edits stop order, removes and adds stops without changing another day',()=>{
  const a=makeDemoTrip(input), first=a.stops[0], second=a.stops[1];
  const b=editDemoStops(a,1,{type:'down',id:first.id});
  assert.equal(b.stops[0].id,second.id);
  const c=editDemoStops(b,1,{type:'delete',id:first.id});
  const d=editDemoStops(c,1,{type:'add',activity:'Custom stop',time:'13:20'});
  assert.equal(d.stops.length,a.stops.length);
  assert.equal(d.stops[2].activity,'Custom stop');
  assert.deepEqual(d.stops.filter(s=>s.day_number===2),a.stops.filter(s=>s.day_number===2));
});

test('Pages demo browser-storage isolation and graceful storage failure',()=>{
  const mem = new Map(), storage={setItem:(k,v)=>mem.set(k,v),getItem:k=>mem.get(k)};
  const a=makeDemoTrip(input);
  assert.equal(persistDemoTrips(storage,[a]),true);
  assert.deepEqual(loadDemoTrips(storage),[a]);
  assert.equal(persistDemoTrips(null,[a]),false);
  assert.deepEqual(loadDemoTrips(null),[]);
});

test('Pages demo assistant avoids live safety claims and standalone export escapes text',()=>{
  const a=makeDemoTrip({...input,destination:'<script>alert(1)</script>'});
  assert.match(demoAnswer('budget',a),/Estimated planning total/);
  assert.match(demoAnswer('weather',a),/not live travel/);
  assert.match(demoAnswer('Day 2',a),/09:00/);
  const html=exportDemoHtml(a);
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(!html.includes('<script>'));
  assert.ok(!html.includes('https://'));
});
