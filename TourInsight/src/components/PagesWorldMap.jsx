import React, { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Globe, Minus, Plus, RotateCcw } from 'lucide-react';
import { COUNTRY_DATA, normalizeCountryName } from '@/lib/countryData';

const attribution = 'Natural Earth · generalized public-domain boundaries';
const countryName = f => normalizeCountryName(f?.properties?.name || '');
const geometryPath = g => (g?.type === 'Polygon' ? [g.coordinates] : g?.coordinates || []).map(poly => poly.map(ring =>
  ring.map(([x,y],i)=>(i?'L':'M')+((x+180)*2).toFixed(2)+' '+((90-y)*2).toFixed(2)).join(' ')+'Z').join(' ')).join(' ');

function VectorFallback({ features, selectedCountry, onCountrySelect }) {
  const [zoom,setZoom] = useState(1);
  return <div className="relative h-full overflow-auto bg-[#c6e2ea]">
    <div className="sticky left-3 top-3 z-10 flex w-fit gap-1 rounded-lg bg-white p-1 shadow-lg">
      <button aria-label="Zoom world map in" onClick={()=>setZoom(z=>Math.min(3,z+.5))} className="rounded p-2 hover:bg-muted"><Plus className="h-4 w-4"/></button>
      <button aria-label="Zoom world map out" onClick={()=>setZoom(z=>Math.max(1,z-.5))} className="rounded p-2 hover:bg-muted"><Minus className="h-4 w-4"/></button>
      <button aria-label="Reset map zoom" onClick={()=>setZoom(1)} className="rounded p-2 hover:bg-muted"><RotateCcw className="h-4 w-4"/></button>
    </div>
    <svg viewBox="0 0 720 360" role="img" aria-label="Clickable geographic world map" style={{width:zoom*100+'%',minWidth:zoom*100+'%'}} className="block min-h-[300px]">
      <rect width="720" height="360" fill="#c6e2ea"/>
      {features.filter(f=>f.properties.name!=='Antarctica').map(f=><path key={f.id} d={geometryPath(f.geometry)} fill={countryName(f)===selectedCountry?'#C9A24B':'#e7e5d3'} fillRule="evenodd" stroke="#7a9c9c" strokeWidth=".45" className="cursor-pointer hover:fill-[#52b7ad]" aria-label={countryName(f)} role="button" onClick={()=>onCountrySelect(countryName(f))}><title>{countryName(f)}</title></path>)}
    </svg>
  </div>;
}

export default function PagesWorldMap({selectedCountry,onCountrySelect,className=''}) {
  const host=useRef(null), mapRef=useRef(null), callback=useRef(onCountrySelect);
  callback.current=onCountrySelect;
  const [geo,setGeo]=useState(null), [ready,setReady]=useState(false), [error,setError]=useState('');
  useEffect(()=>{
    const controller=new AbortController();
    fetch(import.meta.env.BASE_URL+'geo/world-countries.json',{signal:controller.signal}).then(r=>{
      if(!r.ok)throw new Error('Country geometry unavailable');return r.json();
    }).then(setGeo).catch(e=>{if(e.name!=='AbortError')setError(e.message);});
    return()=>controller.abort();
  },[]);
  useEffect(()=>{
    if(!geo||!host.current)return;
    let map, alive=true;
    try{
      map=new maplibregl.Map({container:host.current,center:[15,20],zoom:0.8,minZoom:0.6,maxZoom:6,renderWorldCopies:false,
        style:{version:8,sources:{countries:{type:'geojson',data:geo,attribution:'Natural Earth'}},layers:[
          {id:'ocean',type:'background',paint:{'background-color':'#c6e2ea'}},
          {id:'countries-fill',type:'fill',source:'countries',paint:{'fill-color':['case',['boolean',['feature-state','selected'],false],'#C9A24B','#e7e5d3'],'fill-opacity':1}},
          {id:'borders',type:'line',source:'countries',paint:{'line-color':'#719a9b','line-width':0.7}}
        ]}});
      mapRef.current=map;
      map.addControl(new maplibregl.NavigationControl({showCompass:false}),'top-right');
      map.on('load',()=>{if(alive)setReady(true);});
      map.on('click','countries-fill',e=>{const f=e.features?.[0];if(f)callback.current(countryName(f));});
      map.on('mouseenter','countries-fill',()=>{map.getCanvas().style.cursor='pointer';});
      map.on('mouseleave','countries-fill',()=>{map.getCanvas().style.cursor='';});
      map.on('error',()=>{if(alive&&!map.loaded())setReady(false);});
    }catch{setReady(false);}
    return()=>{alive=false;if(map){map.remove();mapRef.current=null;}setReady(false);};
  },[geo]);
  useEffect(()=>{
    const map=mapRef.current;
    if(!ready||!map||!geo)return;
    geo.features.forEach(f=>map.setFeatureState({source:'countries',id:f.id},{selected:countryName(f)===selectedCountry}));
  },[ready,geo,selectedCountry]);
  const options=Array.from(new Set([...Object.keys(COUNTRY_DATA),...(geo?.features||[]).map(countryName)])).filter(Boolean).sort();
  return <div className={'rounded-2xl border border-border bg-card p-3 shadow-xl '+className}>
    <div className="mb-3 flex items-center justify-between gap-3"><label htmlFor="world-country" className="text-xs font-semibold text-[#1E6B69]"><Globe className="mr-1 inline h-4 w-4"/>Choose country</label><select id="world-country" className="ti-input max-w-[200px]" value={selectedCountry} onChange={e=>onCountrySelect(e.target.value)}>{options.map(c=><option key={c}>{c}</option>)}</select></div>
    <div className="relative h-[360px] overflow-hidden rounded-xl border border-border">
      {geo&&!ready?<VectorFallback features={geo.features} selectedCountry={selectedCountry} onCountrySelect={onCountrySelect}/>:null}
      {!geo?<div className="grid h-full place-items-center bg-muted p-5 text-center text-sm text-muted-foreground">{error||'Loading bundled world boundaries…'}</div>:null}
      <div ref={host} className="absolute inset-0" style={{opacity:ready?1:0,pointerEvents:ready?'auto':'none'}}/>
    </div>
    <p className="mt-2 text-[10px] text-muted-foreground">{ready?'MapLibre geographic map':'SVG geographic fallback'} · <a href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer" className="underline">{attribution}</a>. Not a navigation map.</p>
  </div>;
}
