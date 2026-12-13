// Readiness is per element and selected resource, not per filename or request.
type Status = "pending" | "loading" | "decoded_or_ready" | "fallback_ready" | "failed";
const mounted = (img:HTMLImageElement)=>img.complete && img.naturalWidth>0;
const src = (img:HTMLImageElement)=>img.currentSrc||img.src;
const poster = (img:HTMLImageElement)=>
 getComputedStyle(img).getPropertyValue("--study").match(/data:image\/webp;base64,[A-Za-z0-9+/=]+/)?.[0];
function bounded<T>(task:Promise<T>,limit:number):Promise<T>{
 let timer:number;
 return Promise.race([task,new Promise<never>((_,reject)=>{
  timer=window.setTimeout(()=>reject(new Error("not ready")),limit);
 })]).finally(()=>clearTimeout(timer));
}
async function pixels(img:HTMLImageElement){
 if(img.decode)await img.decode();
 else if(!img.complete)await new Promise<void>((yes,no)=>{
  img.addEventListener("load",()=>yes(),{once:true});
  img.addEventListener("error",no,{once:true});
 });
 if(!mounted(img))throw new Error("no pixels");
}

export function prepare(abort:AbortSignal, ready:()=>void, recheck:()=>void){
 const roof=document.getElementById("threshold")!;
 const opening=document.getElementById("opening")!;
 const critical=Array.from(opening.querySelectorAll("img"));
 const lower=()=>Array.from(document.querySelectorAll<HTMLImageElement>("main img, footer img"))
  .filter(e=>!opening.contains(e));
 const waiting=new WeakMap<HTMLImageElement,string>();
 const seen=new WeakSet<HTMLImageElement>();
 const states=new Map<string,Status>();
 const frames=new Set<number>();
 let released=false;
 const tick=(fn:()=>void)=>{
  if(abort.aborted)return;
  const id=requestAnimationFrame(()=>{frames.delete(id);if(!abort.aborted)fn()});
  frames.add(id);
 };
 const status=(id:string,v:Status)=>{
  if(abort.aborted)return;
  states.set(id,v);
  const completed=[...states.values()].filter(s=>s==="decoded_or_ready"||s==="fallback_ready").length;
  roof.style.setProperty("--done",String(completed/states.size));
  roof.dataset.work=completed+"/"+states.size;
  if(v==="failed"||v==="fallback_ready")roof.dataset.alternatives=[...states].filter(([,state])=>state==="failed"||state==="fallback_ready").map(([key,state])=>key+":"+state).join(",");
 };
 const name=(img:HTMLImageElement)=>img.closest<HTMLElement>("[data-layer]")!.dataset.layer!;
 const settle=(img:HTMLImageElement,v:Status)=>{
  if(abort.aborted)return;
  img.dataset.pixels=v;
  if(critical.includes(img))status(name(img),v);
  if(released&&v!=="loading")recheck();
 };
 async function resolve(img:HTMLImageElement,urgent:boolean):Promise<void>{
  if(waiting.get(img)===src(img)&&img.dataset.pixels!=="failed")return;
  const wanted=src(img);
  waiting.set(img,wanted);
  img.loading="eager";
  settle(img,"loading");
  try{
   await bounded(pixels(img),urgent?5400:7400);
   if(abort.aborted||waiting.get(img)!==wanted)return;
   if(wanted!==src(img)){return resolve(img,urgent)}
   settle(img,"decoded_or_ready");
  }catch{
   if(abort.aborted||waiting.get(img)!==wanted)return;
   if(wanted!==src(img)){return resolve(img,urgent)}
   // Retry with a genuinely different encoding of exactly the same artwork.
   const backup=new URL(img.dataset.backup!,location.href).href;
   const next=backup!==wanted?backup:img.src;
   const candidates=[next,...(urgent?[]:[poster(img)])];
   for(const candidate of candidates){
    if(!candidate||candidate===wanted)continue;
    try{
     const alternate=new Image();alternate.src=candidate;
     await bounded(pixels(alternate),urgent?3500:2100);
     if(abort.aborted||waiting.get(img)!==wanted)return;
     // Keep the responsive elements mounted so React retains the same DOM.
     img.parentElement?.querySelectorAll("source").forEach(s=>s.media="not all");
     img.src=candidate;
     await bounded(pixels(img),850);
     waiting.set(img,src(img));settle(img,"fallback_ready");return;
    }catch{ /* Try the local study only for a noncritical view. */ }
   }
   settle(img,"failed");
  }
 }
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
   const img=entry.target as HTMLImageElement;
   observer.unobserve(img);
   void resolve(img,false);
  }
 },{rootMargin:"110% 0px"});
 function watch(){
  for(const img of lower()){
   if(!seen.has(img)){
    seen.add(img);observer.observe(img);
    if(mounted(img))void resolve(img,false);
   }
  }
 }
 function update(){
  if(!released||abort.aborted)return;
  watch();
  for(const img of [...critical,...lower()]){
   if(waiting.has(img)&&waiting.get(img)!==src(img)&&img.getClientRects().length)void resolve(img,critical.includes(img));
  }
 }
 const opts={signal:abort};
 let resize=0;
 function defer(){clearTimeout(resize);resize=window.setTimeout(update,120)}
 window.addEventListener("resize",defer,opts);
 window.addEventListener("pageshow",defer,opts);
 window.addEventListener("bath-more",update,opts);
 document.addEventListener("toggle",defer,{capture:true,...opts});
 document.addEventListener("load",event=>{
  const el=event.target;
  if(el instanceof HTMLImageElement&&(released||!critical.includes(el))&&el.closest("[data-layer]")&&waiting.get(el)!==src(el))
   void resolve(el,critical.includes(el));
 },{capture:true,...opts});
 document.addEventListener("keydown",ev=>{
  if(ev.key==="Escape"&&roof.dataset.phase!=="ready")roof.dataset.phase="bypass";
 },opts);
 roof.querySelector(".reload")!.addEventListener("click",()=>location.reload(),opts);
 const bypass=roof.querySelector(".continue")!;
 bypass.addEventListener("click",()=>{roof.dataset.phase="bypass";roof.setAttribute("aria-busy","false")},opts);
 abort.addEventListener("abort",()=>{observer.disconnect();clearTimeout(resize);frames.forEach(cancelAnimationFrame)},{once:true});

 for(const id of [...critical.map(name),"fonts","studies","first-frame"])states.set(id,"pending");
 watch();
 const init=async()=>{
  status("fonts","loading");
  const faces=[opening.querySelector(".tagline")!,document.getElementById("cut-title")!]
   .map(el=>getComputedStyle(el).fontFamily.split(",")[0]);
  const glyphs="Первый пар АБЯ 2026 m² ₽";
  const typeTask=(async()=>{
   if(!document.fonts){status("fonts","fallback_ready");return}
   const expected=faces.map(f=>"400 20px "+f);
   const used=await Promise.all(expected.map(f=>document.fonts.load(f,glyphs)));
   await document.fonts.ready;
   if(!expected.every(f=>document.fonts.check(f,glyphs))||used.some(faces=>!faces.length||faces.some(f=>f.status!=="loaded")))
    throw new Error("font unavailable");
   status("fonts","decoded_or_ready");
  })();
  status("studies","loading");
  const unique=new Set(lower().map(poster).filter(Boolean));
  const studies=Promise.all([...unique].map(uri=>{
   const img=new Image();img.src=uri!;return pixels(img);
  })).then(()=>status("studies",unique.size?"decoded_or_ready":"failed"));
  await Promise.all([
   bounded(typeTask,6200).catch(()=>status("fonts","failed")),
   bounded(studies,5500).catch(()=>status("studies","failed")),
   ...critical.map(img=>resolve(img,true))
  ]);
  if(abort.aborted)return;
  // The browser may have committed a different srcset while a decode awaited.
  // Never treat starting the second decode as finishing the mandatory task.
  for(let turn=0;turn<3;turn++){
   const changed=critical.filter(img=>waiting.get(img)!==src(img));
   if(!changed.length||abort.aborted)break;
   await Promise.all(changed.map(img=>resolve(img,true)));
  }
  const measure=()=>[opening,opening.querySelector("h1")!,opening.querySelector(".honey")!].map(e=>{
   const r=e.getBoundingClientRect();return [r.width,r.height,r.x,r.y+scrollY].join("/");
  }).join(",");
  const previous=measure();
  tick(()=>{
   const good=[...states].every(([key,v])=>key==="first-frame"||v==="decoded_or_ready"||v==="fallback_ready");
   if(!good){
    roof.dataset.waiting=[...states].filter(([key,state])=>key!=="first-frame"&&state!=="fallback_ready"&&state!=="decoded_or_ready").map(([key,state])=>key+":"+state).join(",");
    if(roof.dataset.phase!=="bypass")roof.dataset.phase="error";
    roof.setAttribute("aria-busy","false");
    return;
   }
   function open(){
    // Apply the true first frame synchronously with disclosure.
    ready();
    released=true;
    // Native eager/lazy loading can finish below the fold while the hero is
    // still waiting. Remove a study as soon as its own true pixels decode.
    for(const img of lower())if(mounted(img)&&!waiting.has(img))void resolve(img,false);
    status("first-frame","decoded_or_ready");
    roof.dataset.phase="ready";
    roof.setAttribute("aria-busy","false");
    window.dispatchEvent(new Event("bath-ready"));
    performance.mark("bath:visible");
   }
   if(previous===measure())open();else tick(open);
  });
 };
 void init().catch(()=>{
  if(!abort.aborted&&roof.dataset.phase!=="bypass"){roof.dataset.phase="error";roof.setAttribute("aria-busy","false")}
 });
}
