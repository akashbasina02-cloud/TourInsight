import test from 'node:test';
import assert from 'node:assert/strict';
import {createBrowserStore,LOCAL_KEY} from '../src/lib/pagesClient.js';
import {DEMO_STORE_KEY} from '../src/lib/pagesDemo.js';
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
