import { computeBudgetBreakdown } from './tripEngine.js';
import { DEMO_STORE_KEY, demoAnswer } from './pagesDemo.js';
export const LOCAL_KEY='tourinsight.pages.full.v2';
const empty=()=>({Trip:[],TripStop:[],OfflinePack:[]});
const allowed=new Set(['Trip','TripStop','OfflinePack','Guide','GuideReview']);
const clone=x=>structuredClone(x);
const now=()=>new Date().toISOString();
const failure=(message,status=400)=>Object.assign(new Error(message),{status});
const matches=(r,q={})=>Object.entries(q).every(([k,v])=>r[k]===v);
const sanitize = x => {
  const {id,created_date,updated_date,created_by_id,...rest}=x||{};
  void id;void created_date;void updated_date;void created_by_id;
  return rest;
};

export function createBrowserStore(storage,id=()=>crypto.randomUUID()){
  let memory=empty(), storageAvailable=true;
  function read(){
    if(!storageAvailable)return clone(memory);
    try{
      const raw=storage.getItem(LOCAL_KEY);
      if(raw){const db=JSON.parse(raw);if(Array.isArray(db.Trip)&&Array.isArray(db.TripStop)&&Array.isArray(db.OfflinePack))return db;throw new Error('Invalid local store');}
      const previous=JSON.parse(storage.getItem(DEMO_STORE_KEY)||'[]');
      if(Array.isArray(previous)){
        return {Trip:previous.map(x=>x.trip).filter(x=>x?.id).slice(0,20),TripStop:previous.flatMap(x=>Array.isArray(x.stops)?x.stops:[]).slice(0,3000),OfflinePack:[]};
      }
      return empty();
    }catch{storageAvailable=false;return clone(memory);}
  }
  function persist(db){
    memory=clone(db);
    try{storage.setItem(LOCAL_KEY,JSON.stringify(db));storageAvailable=true;}catch{storageAvailable=false;}
  }
  function transactional(fn){
    const db=read();
    const result=fn(db);
    persist(db);return clone(result);
  }
  function refreshBudget(db,trip){
    const b=computeBudgetBreakdown(trip,db.TripStop.filter(s=>s.trip_id===trip.id).length);
    return {...trip,budget_json:b,budget_total:b.grandTotal};
  }
  function list(name,q,sort,limit){
    const db=read();let rows=(db[name]||[]).filter(r=>matches(r,q));
    if(name==='Trip')rows=rows.map(r=>refreshBudget(db,r));
    if(sort){const desc=sort.startsWith('-'),k=desc?sort.slice(1):sort;rows.sort((a,b)=>(a[k]>b[k]?1:a[k]<b[k]?-1:0)*(desc?-1:1));}
    return clone(rows.slice(0,Math.max(0,Math.min(500,limit))));
  }
  function create(db,name,input){
    if(!['Trip','TripStop','OfflinePack'].includes(name))throw failure('This feature requires the separate full-stack service.',403);
    const record={...sanitize(input),id:id(),created_date:now(),updated_date:now()};
    if(name==='Trip'){
      if(!String(record.destination||'').trim())throw failure('Choose a destination.');
      db.Trip.unshift(record);
      const removed=db.Trip.splice(20).map(t=>t.id);
      db.TripStop=db.TripStop.filter(s=>!removed.includes(s.trip_id));
      db.OfflinePack=db.OfflinePack.filter(s=>!removed.includes(s.trip_id));
    }else{
      if(!db.Trip.some(t=>t.id===record.trip_id))throw failure('Trip not found',404);
      if(name==='TripStop'&&db.TripStop.filter(s=>s.trip_id===record.trip_id).length>=150)throw failure('Maximum 150 stops per trip.');
      if(name==='OfflinePack')db.OfflinePack=db.OfflinePack.filter(s=>s.trip_id!==record.trip_id);
      db[name].push(record);
    }
    return record;
  }
  function update(db,name,recordId,patch){
    if(!['Trip','TripStop'].includes(name))throw failure('Unsupported local update',403);
    const row=db[name].find(r=>r.id===recordId);if(!row)throw failure('Record not found',404);
    const oldTrip=row.trip_id;
    Object.assign(row,sanitize(patch),{updated_date:now()});if(name==='TripStop')row.trip_id=oldTrip;
    return row;
  }
  function remove(db,name,recordId){
    const old=db[name]?.find(r=>r.id===recordId);if(!old)throw failure('Record not found',404);
    db[name]=db[name].filter(r=>r.id!==recordId);
    if(name==='Trip'){db.TripStop=db.TripStop.filter(s=>s.trip_id!==recordId);db.OfflinePack=db.OfflinePack.filter(s=>s.trip_id!==recordId);}
    return {ok:true};
  }
  return {get storageAvailable(){return storageAvailable;},entity(name){
    if(!allowed.has(name))throw failure('Feature unavailable in browser demo',403);
    return {
      async list(sort='-created_date',limit=50){return list(name,{},sort,limit);},
      async filter(q={},sort='',limit=200){return list(name,q,sort,limit);},
      async get(id){const db=read(),r=(db[name]||[]).find(r=>r.id===id);if(!r)throw failure('Record not found',404);return clone(name==='Trip'?refreshBudget(db,r):r);},
      async create(data){return transactional(db=>create(db,name,data));},
      async bulkCreate(records){return transactional(db=>records.map(data=>create(db,name,data)));},
      async update(id,data){return transactional(db=>update(db,name,id,data));},
      async bulkUpdate(records){return transactional(db=>records.map(data=>update(db,name,data.id,data)));},
      async delete(id){return transactional(db=>remove(db,name,id));},
      async deleteMany(query={}){return transactional(db=>{const ids=(db[name]||[]).filter(r=>matches(r,query)).map(r=>r.id);ids.forEach(id=>remove(db,name,id));return {deleted:ids.length};});}
    };
  }};
}

function getStorage(){try{return window.localStorage;}catch{return null;}}
export function createPagesClient(){
  const store=createBrowserStore(getStorage());
  return {
    demo:true,
    // Compatibility flag means "guest can create a local trip", not an account session.
    auth:{async isAuthenticated(){return true;},async me(){throw failure('No account service in Pages demo',403);}},
    entities:new Proxy({},{get(_,name){return typeof name==='string'?store.entity(name):undefined;}}),
    app:{async getPublicSettings(){return {app_name:'TourInsight',auth_required:false,local_demo:true};}},
    functions:{async invoke(name,payload){
      if(name!=='chatAssistant')throw failure('Feature unavailable in browser demo',403);
      const message=String(payload?.message||'').trim().slice(0,300),context=payload?.tripContext;
      const record=context?{trip:context,stops:context.stops||[]}:null;
      if(context){
        const add=message.match(/^(?:add|include) (.+?)(?: (?:to|on) day\s*(\d+))?$/i);
        const remove=message.match(/^(?:remove|delete) (.+?)(?: (?:from|on) day\s*(\d+))?$/i);
        if(add||remove){
          const m=add||remove,activity=m[1].trim().slice(0,120),day=Math.min(context.days||1,Math.max(1,Number(m[2])||1));
          return {data:{reply:`I can ${add?'add':'remove'} “${activity}” on Day ${day}. Confirm the local plan change below.`,proposal:{kind:add?'add_stop':'remove_stop',day_number:day,activity,time:'10:00'}}};
        }
        if(/budget|cost|price|money/i.test(message))return {data:{reply:'Current planning estimate: ₹'+Number(context.budget_total||0).toLocaleString('en-IN')+'. This is not a live fare or booking quote.'}};
      }
      return {data:{reply:demoAnswer(message,record)}};
    }},
    get storageAvailable(){return store.storageAvailable;},
  };
}
