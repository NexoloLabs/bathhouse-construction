import {getImageProps} from "next/image";
import type {ReactNode} from "react";
import assets from "./artwork.json";
import {type PlanStyle,type Project, signature,projectLabel} from "./content";
const artwork:Record<string,{w:number;h:number;v:number[]}>=assets;

export function Art({art,id,className="",sizes="40vw",alt="",eager=false,main=false}:{
 art:string;id:string;className?:string;sizes?:string;alt?:string;eager?:boolean;main?:boolean;
}){
 const meta=artwork[art];
 if(!meta)throw Error("Отсутствует подготовленный материал: "+art);
 const url=(width:number)=>"/assets/"+art+(width===meta.w?"":"-"+width)+".webp";
 const {props}=getImageProps({unoptimized:true,src:url(meta.w),alt,width:meta.w,height:meta.h,loading:eager?"eager":"lazy",fetchPriority:main?"high":undefined,draggable:false});
 return <span data-layer={id} className={"layer "+className}>
  <span data-object={art} className="art-object">
   <picture>
    {id==="opening-forest"&&<source media="(max-width:760px) and (max-aspect-ratio:13/25)" type="image/webp" srcSet="/assets/forest-mobile.webp" width={artwork["forest-mobile"].w} height={artwork["forest-mobile"].h}/>}
    {meta.v.length>1&&<source type="image/webp" srcSet={meta.v.map(n=>url(n)+" "+n+"w").join(", ")} sizes={sizes}/>}
    <img {...props} alt={alt} data-backup={url(meta.v[0])}/>
   </picture>
  </span>
 </span>
}
const icons:Record<string,ReactNode>={
 menu:<path d="M2 5h20M2 12h20M2 19h20"/>,
 edit:<path d="m3 17 13-13 4 4L7 21l-5 1zM14 6l4 4M16 4l1-1a2.8 2.8 0 0 1 4 4l-1 1"/>,
 plan:<path d="M3 19V3h14m-7 16H3m14-8V8h-4V3m-5 0v7H3m9 10 1-4L21 8l2 2-8 9z"/>,
 access:<path d="m2 20 7-16m13 16L15 4m-3 0v3m0 4v3m0 4v3M5 6H2v4M19 6h3v4"/>,
 water:<path d="M4 3v9h5m5 0h6M9 10v4h5v-4zM1 3h6M1 6h6M20 9v6m-2-6v6M9 20q3-4 6 0t6 0"/>,
 power:<path d="M8 3v5m8-5v5M5 8h14v4a7 7 0 0 1-14 0zM12 19v3M12 10l-2 3h4l-2 3"/>,
 outdoor:<path d="M3 21h18M5 21V3h12v5M5 3l7 3v15M9 12v2m6-1h7m-3-3 3 3-3 3"/>,
 wall:<path d="M3 21h18V3H3zM7 17V8l5-3 5 3v9zm3 0v-5h4v5"/>,
 wash:<path d="M4 20v-1m5 1v-1m5 1v-1m-7-4v-1m5 1v-1M2 10h14C15 2 3 2 2 10zM9 4V3h9q3 0 3 4v14"/>,
 arrow:<path d="M2 12h20m-7-7 7 7-7 7"/>,
 up:<path d="M12 22V2m-7 7 7-7 7 7"/>,
 play:<path d="M6 3v18l15-9z" fill="currentColor" stroke="none"/>
};
export function Icon({name}: {name:string}){
 const shape=icons[name]??icons.plan;
 return <svg className="icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">{shape}</svg>
}
export function Mark({small=false}:{small?:boolean}){
 return <a className="mark" href="#opening">
 <Art art="brand" id={small?"footer-mark":"brand"} sizes={small?"130px":"(max-width:760px) 118px, 13vw"} eager={!small} alt={signature.name}/>
 {!small&&<span className="tagline">{signature.tagline}</span>}<span className="sr">В начало страницы</span>
 </a>
}
export function Scene({hero=false,p,slug}: {hero?:boolean;p:Project;slug:string}){
 const principal=p.art==="house";
 const bg=principal?"sky":p.art+"-bg";
 const sz=hero?"(max-width: 760px) 100vw, 72vw":"(max-width:760px) 100vw, 48vw";
 const id=(s:string)=>slug+"-"+s;
 return <span className={"art-scene "+(hero?"dusk":principal?"view-lead":"view-secondary")+" view-"+p.art} data-scene={slug}>
  <Art art={bg} id={id("plate")} className="sky" eager={hero} sizes={hero?"(max-width:760px) 153svh, 100vw":sz}/>
  {principal&&<Art art="forest" id={id("forest")} className="forest" main={hero} eager={hero} sizes={hero?"(max-width:760px) 115svh, 100vw":sz}/>} 
  <span className="architecture" data-group={id("architecture")}>
   <span className="cast-shadow" data-layer={id("cast")}/>
   {principal&&<><Art art="deck-clean" id={id("deck")} className="deck" eager={hero} sizes={hero?"(max-width:760px) 118vw, 95vw":sz}/>
   <Art art="deck-light" id={id("reflection")} className="deck bounce" eager={hero} sizes={hero?"(max-width:760px) 118vw, 95vw":sz}/>
   <span className="wall-contact" data-layer={id("occlusion")}/></>}
   {principal&&hero&&<span className="flue" aria-hidden="true"><i/><i/><i/><i/></span>}
   <Art art={p.art} id={id("house")} className="house" main={hero} eager={hero} sizes={sz} alt={"Иллюстрация фасада бани "+projectLabel(p)}/>
   {principal&&hero&&<span className="glazing" aria-hidden="true"><span className="sky-echo"/></span>}
   {hero&&<span className="chairs" data-group="terrace-seating">
    <Art art="chair-a" id={id("chair-a")} className="chair-a" eager sizes="(max-width:760px) 8vw, 6vw"/>
    <Art art="table-lamp" id={id("table")} className="lamp" eager sizes="(max-width:760px) 4vw, 3vw"/>
    <Art art="chair-b" id={id("chair-b")} className="chair-b" eager sizes="(max-width:760px) 8vw, 6vw"/>
   </span>}
  </span>
  {principal&&<Art art="garden" id={id("garden")} className="garden" eager={hero} sizes={hero?"(max-width:760px) 165vw, 100vw":sz}/>}
  <span className="scrim" data-layer={id("veil")}/>
 </span>
}

/** Editable top-view diagrams. Real gaps are left for doors; not construction drawings. */
const schemes: Record<PlanStyle,{walls:string;doors:string;labels:[number,number,string][];deck?:string}>={
 direct:{
  // The main door opens to the lounge, with a dry alcove immediately to its
  // left. The washroom has the other door to the terrace.
  walls:"M20 165V20H380V165H372M342 165H219M185 165H20M142 20V72M142 103V165M232 20V55M232 86V165M232 106H334V121M334 152V165",
  doors:"M142 103h31a31 31 0 0 0-31-31M232 86h31a31 31 0 0 0-31-31M185 165v34a34 34 0 0 0 34-34M342 165v30a30 30 0 0 0 30-30",
  labels:[[75,84,"Парная"],[193,63,"Моечная"],[322,63,"Комната"],[322,81,"отдыха"],[283,140,"Предбанник"],[137,210,"Терраса"],[357,214,"Вход"]]
 },
 lounge:{
  // Only one exterior door, through the changing room. The two wet rooms
  // connect in order: lounge → washroom → steam room.
  walls:"M20 165V20H380V165H328M292 165H20M142 20V72M142 103V165M244 20V55M244 86V165M244 106H290M322 106H380",
  doors:"M142 103h31a31 31 0 0 0-31-31M244 86h31a31 31 0 0 0-31-31M322 106v-32a32 32 0 0 0-32 32M292 165v36a36 36 0 0 0 36-36",
  labels:[[75,84,"Парная"],[193,63,"Моечная"],[329,48,"Комната"],[329,66,"отдыха"],[311,140,"Раздевалка"],[137,210,"Терраса"],[310,218,"Вход"]]
 },
 pod:{
  walls:"M20 165V32H380V165H327M291 165H20M222 32V113M222 145V165",
  doors:"M222 145h32a32 32 0 0 0-32-32M291 165v36a36 36 0 0 0 36-36",
  deck:"M250 166v61h130v-61",
  labels:[[120,87,"Парная"],[120,106,"и мойка"],[298,92,"Раздевалка"],[306,218,"Крыльцо"]]
 },
 vestibule:{
  walls:"M20 165V20H380V165H350M318 165H20M132 20V108M132 140V165M231 20V108M231 140V165M284 165V105H304M336 105H380",
  doors:"M132 140h32a32 32 0 0 0-32-32M231 140h32a32 32 0 0 0-32-32M318 165v32a32 32 0 0 0 32-32M336 105v-32a32 32 0 0 0-32 32",
  deck:"M284 166v47h96v-47",
  labels:[[75,85,"Парная"],[180,85,"Моечная"],[290,49,"Комната"],[290,66,"отдыха"],[333,141,"Тамбур"]]
 }
};
export function FloorPlan({p,id}:{p:Project;id:string}){
 const s=schemes[p.plan];
 return <svg data-layer={id} className="floor-plan" viewBox="0 0 400 240" role="img" aria-label={"Условная планировка «"+p.name+"». "+p.rooms}>
  <path d={s.deck??"M20 166v61h360v-61"} fill="var(--plan-base)" stroke="var(--plan-outline)" strokeWidth="1.5"/>
  <path className="walls" pathLength="1" d={s.walls} fill="none" stroke="var(--plan-walls)" strokeWidth="4.3" strokeLinecap="square"/>
  <path className="swing-all" d={s.doors} fill="none" stroke="var(--plan-doors)" strokeWidth="1.35"/>
  {s.doors.split(/(?=M)/).map((d,i)=><path className="swing" key={i} pathLength="1" d={d} fill="none" stroke="var(--plan-doors)" strokeWidth="1.35"/>)}
  {s.labels.map(([x,y,name],i)=><text key={i} x={x} y={y} textAnchor="middle" fill="var(--plan-label)" fontSize="14.8">{name}</text>)}
 </svg>
}

