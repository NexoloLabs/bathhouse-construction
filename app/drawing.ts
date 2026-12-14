// Bind scroll to the drawing's visible part, not to the start of its section.
// Layout reads stay separate from frame writes; no entrance timers on re-entry.
const cap=(n:number)=>Math.max(0,Math.min(1,n));
const ease=(n:number)=>n*n*(3-2*n);
const px=(n:number)=>n.toFixed(2)+"px";
const $=(s:string)=>document.querySelector<HTMLElement>(s);
const $$=(s:string)=>Array.from(document.querySelectorAll<HTMLElement>(s));
const layer=(id:string)=>$('[data-layer="'+id+'"]');
const dim=(el:Element)=>el.getBoundingClientRect();

type Paint=(fraction:number)=>void;
type Lane={read:()=>void;update:(y:number)=>void;reset:()=>void};
export function natural(desktop:boolean,signal:AbortSignal){
 let lanes:Lane[]=[],raf=0,dirty=true;
 let height=innerHeight,limit=document.documentElement.scrollHeight-height;
 function add(el:HTMLElement|null,pivot:number,enter:number,finish:number,paint:Paint,reset:()=>void){
  if(!el)return;
  let start=0,end=0,old=-1;
  lanes.push({
   read(){
    const rect=dim(el),paper=el.closest("#plot");
    const shift=paper?.parentElement?.hasAttribute("data-hold")?dim(paper).top-dim(paper.parentElement).top:0;
    const spot=rect.y+scrollY+rect.height*pivot-shift;
    start=Math.max(0,Math.min(limit-1,spot-height*enter));
    end=Math.max(start+1,Math.min(limit,spot-height*finish));
   },
   update(y){
    const t=cap((y-start)/(end-start));
    if(t===old)return;
    old=t;paint(ease(t));
   },reset
  });
 }
 function drift(el:HTMLElement|null,u:number,a:number,b:number,x:number,y:number,scale=0,land=false){
  if(!el)return;
  const target=el.querySelector<HTMLElement>(".art-object")||el;
  add(el,u,a,b,p=>{
   const weight=land?p:1-p;
   target.style.translate=(weight*x).toFixed(3)+"% "+(weight*y).toFixed(3)+"%";
   if(scale)target.style.scale=(1+scale*weight).toFixed(4);
  },()=>{target.style.removeProperty("translate");if(scale)target.style.removeProperty("scale")});
 }
 function writing(path:SVGPathElement,root:HTMLElement,pivot:number,a:number,b:number){
  add(root,pivot,a,b,p=>{
   path.style.strokeDasharray="1";
   path.style.strokeDashoffset=(1-p).toFixed(4);
  },()=>{path.style.removeProperty("stroke-dasharray");path.style.removeProperty("stroke-dashoffset")});
 }
 function compose(){
  height=innerHeight;limit=document.documentElement.scrollHeight-height;
  for(const item of lanes)item.reset();
  lanes=[];
  if(desktop){
   drift(layer("opening-plate"),.44,.55,.055,-.73,-.29,.017,true);
   drift(layer("opening-forest"),.47,.48,.015,1.05,2.1,.048,true);
   drift(layer("opening-garden"),.53,.7,.22,-2.14,-4.5,.052,true);
   const map=$(".map-surface"),host=$(".map-host");
   const width=host?.clientWidth||0;
   if(map&&host)add(host,.54,.88,.53,p=>{
    if(map.matches(":focus-within,:has(.pin[aria-expanded=true]),:has(.pin:hover)"))return;
    map.style.translate=px(-width*.017*(1-p))+" "+px(width*.025*(1-p));
    map.style.scale=(.962+p*.038).toFixed(5);
   },()=>{if(signal.aborted||!map.matches(":focus-within,:has(.pin[aria-expanded=true]),:has(.pin:hover)")){map.style.removeProperty("translate");map.style.removeProperty("scale")}});
   drift(layer("rings"),.43,.83,.31,5,-2);
   drift(layer("leaves"),.51,.85,.23,-7.3,1.3);
  }else{
   // A local reveal of the same materials, never desktop pin or fake pointer.
   drift(layer("rings"),.43,.95,.56,6.8,-2.2);
   drift(layer("leaves"),.4,.93,.53,-6.8,1.7);
  }
  drift(layer("porch"),.45,.9,.42,desktop?25:17,0);
  drift(layer("evening"),.32,.93,.52,-1.4,0,.066);
  const wave=layer("wave"),edge=wave?.querySelector("path");
  if(wave&&edge){
   const original=edge.getAttribute("d")!;
   add(wave,.52,.9,.34,p=>{
    const f=(1-p)*(desktop?1.14:.96);
    edge.setAttribute("d",p===1?original:"M0 10 C75 "+(-18+12*f)+" "+(98+32*f)+" "+(32-9*f)+" "+(165+32*f)+" "+(49-8*f)+" C238 "+(69-4*f)+" 268 "+(13+9*f)+" "+(330+39*f)+" "+(4+7*f)+" S479 "+(57-9*f)+" 596 22 L596 57H0Z");
   },()=>edge.setAttribute("d",original));
  }
  const arc=layer("arc"),line=arc?.querySelector("path");
  if(arc&&line)writing(line,arc,.93,.9,desktop?.55:.63);
  // Do not hide artwork behind a blurred study after it has decoded.
  // The sky moves inside the card while the deck, house and ground shadow
  // approach as one supported object. The printed poster is never cropped.
  for(const scene of $$("#projects .art-scene")){
   const tree=scene.querySelector<HTMLElement>(".forest");
   const sky=scene.querySelector<HTMLElement>(".sky");
   const house=scene.querySelector<HTMLElement>(".architecture");
   const side=dim(scene).left/innerWidth;
   if(tree)drift(tree,.46,.88,.39,-2.65,.43,.06);
   if(sky)drift(sky,.48,.9,.44,tree?1.85:2.7*(side-.4),0,.057);
   if(house)add(scene,.24,.92,.65-side*.034,p=>{
    house.style.scale=(1+(1-p)*(tree?.068:.092)).toFixed(4);
   },()=>house.style.removeProperty("scale"));
  }
  const root=$("#construction")!;
  if(!root.hasAttribute("data-active")){
   const pieces=$$(".pieces .layer");
   for(const [i,el] of pieces.entries()){
    const n=i/Math.max(1,pieces.length-1);
    drift(el,.52,.87,.63-.089*n,desktop?-6.5+4*n:-7,6+3*n);
   }
   for(const el of $$(".estimate-sheet [data-record] > .bill")){
    add(el,0,.92,.62,p=>el.style.setProperty("--rule",p.toFixed(4)),()=>el.style.removeProperty("--rule"));
   }
   for(const el of $$(".step-num")){
    const parent=el.parentElement!;
    add(parent,.24,.89,.65,p=>el.style.translate=px((desktop?-18:-10)*(1-p)),()=>el.style.removeProperty("translate"));
   }
  }
  for(const svg of $$("#solutions .floor-plan")){
   const arcs=Array.from(svg.querySelectorAll<SVGPathElement>(".swing"));
   const stagger=dim(svg).left/innerWidth*.04;
   for(const path of arcs){
    const {x,y,width,height}=path.getBBox();
    const u=(x+width/2)/400;
    writing(path,svg,(y+height*.48)/240,.93-stagger-u*.038,.60-stagger-u*.08);
   }
  }
  for(const item of lanes)item.read();
 }
 function tick(){
  raf=0;
  if(signal.aborted||document.hidden)return;
  if(dirty){compose();dirty=false}
  const y=scrollY;
  for(const item of lanes)item.update(y);
 }
 function draw(){if(!raf&&!signal.aborted)raf=requestAnimationFrame(tick)}
 function measure(){dirty=true;draw()}
 const ro=new ResizeObserver(measure);
 for(const el of $$("main>section,.handover>section,#construction,footer"))ro.observe(el);
 window.addEventListener("scroll",draw,{passive:true,signal});
 window.addEventListener("resize",measure,{signal});
 window.addEventListener("pageshow",measure,{signal});
 document.addEventListener("visibilitychange",draw,{signal});
 const map=$(".map-surface");
 if(map){
  for(const ev of ["focusout","pointerout","click"])map.addEventListener(ev,measure,{signal});
 }
 signal.addEventListener("abort",()=>{ro.disconnect();cancelAnimationFrame(raf);lanes.forEach(t=>t.reset())},{once:true});
 tick();
 return measure;
}
