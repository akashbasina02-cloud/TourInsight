import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {createBrowserStore,LOCAL_KEY} from '../src/lib/pagesClient.js';
import {DEMO_STORE_KEY} from '../src/lib/pagesDemo.js';
import {reorderStopPatches} from '../src/lib/tripEngine.js';
function makeStorage(){const data=new Map();return {setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)};}
test('guest store persists a full trip, all stops and recalculated budget after reload',async()=>{
 const storage=makeStorage(),store=createBrowserStore(storage);
 const trip=await store.entity('Trip').create({destination:'Hyderabad',days:30,travellers:1,pace:4,hotel_preference:'budget'});
 await store.entity('TripStop').bulkCreate(Array.from({length:120},(_,i)=>({trip_id:trip.id,activity:'Stop '+i,day_number:1+Math.floor(i/4),sequence:1+i%4})));
 const reopened=createBrowserStore(storage);
 assert.equal((await reopened.entity('TripStop').filter({trip_id:trip.id})).length,120);
 const reloaded=await reopened.entity('Trip').get(trip.id);
 assert.equal(reloaded.budget_json.totalStops,120);
 assert.ok(reloaded.budget_total>0);
 await reopened.entity('Trip').delete(trip.id);
 assert.equal((await reopened.entity('TripStop').list()).length,0);
 assert.equal(JSON.parse(storage.getItem(LOCAL_KEY)).Trip.length,0);
});
test('guest bulk updates roll back on missing ID and survive storage failure in memory',async()=>{
 const storage={getItem:()=>null,setItem(){throw Error('unavailable');}};
 const store=createBrowserStore(storage);
 const trip=await store.entity('Trip').create({destination:'Tokyo',days:1});
 const stop=await store.entity('TripStop').create({trip_id:trip.id,activity:'Original',day_number:1});
 await assert.rejects(store.entity('TripStop').bulkUpdate([{id:stop.id,activity:'Changed'},{id:'missing',activity:'Invalid'}]),/not found/i);
 assert.equal((await store.entity('TripStop').get(stop.id)).activity,'Original');
 assert.equal(store.storageAvailable,false);
});
test('guest store migrates prior static demo local trips',async()=>{
 const storage=makeStorage();storage.setItem(DEMO_STORE_KEY,JSON.stringify([{trip:{id:'existing',destination:'Goa',days:2,hotel_preference:'standard'},stops:[{id:'s1',trip_id:'existing',activity:'Beach',day_number:1}]}]));
 const store=createBrowserStore(storage);
 assert.equal((await store.entity('Trip').get('existing')).destination,'Goa');
 assert.equal((await store.entity('TripStop').list()).length,1);
 await store.entity('TripStop').update('s1',{activity:'Updated'});
 assert.equal((await createBrowserStore(storage).entity('TripStop').get('s1')).activity,'Updated');
});

test('date-only plans and forecast windows preserve the selected day in a positive-offset timezone',()=>{
 const child=spawnSync(process.execPath,['--input-type=module','-e',`
  import assert from 'node:assert/strict';
  import {formatDateOnly,fetchWeather,buildIcsText} from './src/lib/tripEngine.js';
  const chosen=new Date('2027-01-01T00:00:00');
  assert.equal(chosen.toISOString().slice(0,10),'2026-12-31');
  assert.equal(formatDateOnly(chosen),'2027-01-01');
  assert.equal(formatDateOnly(new Date('2026-12-31T19:30:00Z')),'2027-01-01');
  globalThis.fetch=async url=>{
    const q=new URL(url).searchParams;
    assert.equal(q.get('start_date'),'2027-01-01');
    assert.equal(q.get('end_date'),'2027-01-03');
    return {ok:true,json:async()=>({daily:{time:['2027-01-01']}})};
  };
  await fetchWeather(17.385,78.4867,chosen,3);
  assert.match(buildIcsText({start_date:formatDateOnly(chosen)},[{id:'test',day_number:1,time:'09:00',activity:'Visit'}]),/DTSTART:20270101T090000/);
 `],{cwd:new URL('..',import.meta.url),env:{...process.env,TZ:'Asia/Kolkata'},encoding:'utf8'});
 assert.equal(child.status,0,child.stderr||child.stdout);
});

test('reorder swaps activities between chronological time slots, not only sequence',async()=>{
 const store=createBrowserStore(makeStorage());
 const trip=await store.entity('Trip').create({destination:'Hyderabad',days:1});
 const [early,late]=await store.entity('TripStop').bulkCreate([{trip_id:trip.id,day_number:1,sequence:1,time:'09:00',activity:'Early stop'},{trip_id:trip.id,day_number:1,sequence:2,time:'11:20',activity:'Late stop'}]);
 const patches=reorderStopPatches([early,late],late.id,-1);
 await store.entity('TripStop').bulkUpdate(patches);
 const ordered=await store.entity('TripStop').filter({trip_id:trip.id},'sequence');
 assert.deepEqual(ordered.map(s=>[s.activity,s.time]),[['Late stop','09:00'],['Early stop','11:20']]);
 assert.deepEqual(reorderStopPatches([early,late],early.id,-1),[]);
});
