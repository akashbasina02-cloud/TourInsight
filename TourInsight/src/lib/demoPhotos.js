// Public-domain/CC0 local files are preferred; optional remote lookups use
// Wikimedia Commons and require reusable licence metadata.
let manifestPromise;
const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const aliases={goa:['goa','calangute','baga','panaji'],hyderabad:['hyderabad','charminar'],delhi:['delhi','india gate'],jaipur:['jaipur','amber fort','amer fort'],kerala:['kerala','alappuzha','alleppey','backwaters'],kashmir:['kashmir','srinagar','dal lake'],agra:['agra','taj mahal'],varanasi:['varanasi','banaras','ganga aarti'],tokyo:['tokyo','tokyo tower'],paris:['paris','eiffel tower']};
const keyFor = s => {const text=' '+norm(s)+' ';return Object.keys(aliases).find(k=>aliases[k].some(a=>text.includes(' '+a+' ')));};
async function readManifest(){
  if(!manifestPromise) manifestPromise=fetch(import.meta.env.BASE_URL+'images/photos.json').then(r=>r.ok?r.json():{}).catch(()=>({}));
  return manifestPromise;
}
function localResult(manifest,key,context){
  const p=manifest[key];if(!p)return null;
  const src=import.meta.env.BASE_URL+'images/'+p.file;
  return {found:true,image_url:src,thumb_url:src,photo_title:p.title,source_url:p.source,license:p.license,context};
}
const textOnly = s => String(s||'').replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').slice(0,140);
function httpsUrl(value,host){try{const u=new URL(value);return u.protocol==='https:'&&u.hostname===host?u.href:null;}catch{return null;}}
const remoteCache = new Map();
async function remote(place){
  const query=[place.place,place.city,place.country].filter(Boolean).map(x=>String(x).slice(0,80)).join(' ');
  if(!query.trim())return null;
  const k=norm(query);
  if(remoteCache.has(k))return remoteCache.get(k);
  const pending=(async()=>{
    try{
      const url=new URL('https://commons.wikimedia.org/w/api.php');
      const params={action:'query',format:'json',origin:'*',generator:'search',gsrsearch:query+' filetype:bitmap',gsrnamespace:'6',gsrlimit:'5',prop:'imageinfo',iiprop:'url|extmetadata|mime',iiextmetadatafilter:'Artist|LicenseShortName|LicenseUrl',iiurlwidth:'640'};
      Object.entries(params).forEach(([name,val])=>url.searchParams.set(name,val));
      const r=await fetch(url,{signal:AbortSignal.timeout(5000)});if(!r.ok)return null;
      const data=await r.json();
      for(const p of Object.values(data?.query?.pages||{}).sort((a,b)=>(a.index||99)-(b.index||99))){
        const info=p.imageinfo?.[0], meta=info?.extmetadata;
        const license=textOnly(meta?.LicenseShortName?.value), artist=textOnly(meta?.Artist?.value);
        const src=httpsUrl(info?.thumburl||info?.url,'upload.wikimedia.org'), source=httpsUrl(info?.descriptionurl,'commons.wikimedia.org');
        const license_url=httpsUrl(meta?.LicenseUrl?.value,'creativecommons.org');
        if(!info?.mime?.startsWith('image/')||!src||!source||!(/^(CC0|CC BY(?:-SA)?\b|Public domain)/i.test(license))||(!artist&&!/^CC0|^Public domain/i.test(license)) )continue;
        return {found:true,thumb_url:src,image_url:src,source_url:source,license,license_url,artist,photo_title:String(p.title||'').replace(/^File:/,'').slice(0,130),context:'Commons search result; verify location'};
      }
    }catch{/* network unavailable; callers show honest placeholder */}
    return null;
  })();
  remoteCache.set(k,pending);
  if(remoteCache.size>100)remoteCache.delete(remoteCache.keys().next().value);
  return pending;
}

export async function demoPhoto(place){
  const manifest=await readManifest();
  const exact=keyFor(place.place);
  if(exact&&manifest[exact]){
    const title=manifest[exact].title;
    const terms=norm(place.place);
    const exactSubject=norm(title).includes(terms)||terms.includes(norm(title))||terms===exact;
    return localResult(manifest,exact,exactSubject?'Destination photograph':'Representative destination photograph');
  }
  const found=await remote(place);
  if(found)return found;
  const cityKey=keyFor(place.city);
  return cityKey?localResult(manifest,cityKey,'Representative destination photograph, not this specific stop'):null;
}
