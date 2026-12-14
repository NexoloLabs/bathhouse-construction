// Reading holds are an invariant: no transforms on prose, headings, forms,
// price figures or labels. Bind the gesture to the object or its real edge.
type NodeWithStyle=HTMLElement|SVGElement;
const clamp=(n:number)=>Math.min(1,Math.max(0,n));
const curve=(n:number)=>{const a=clamp(n);return a*a*(3-2*a)};
const typed=<T extends Element=HTMLElement>(s:string)=>Array.from(document.querySelectorAll<T>(s));
const by=(id:string)=>document.getElementById(id)!;
const scalar=(v:number)=>v.toFixed(3);
type Cue={start:number;end:number;value:number;apply:(v:number)=>void};
export function reading(fine:boolean,signal:AbortSignal){
 const doc=document.documentElement;
 const site=by("construction"),plot=by("plot"),track=plot.parentElement!,blocks=typed("main>section,.handover>section,#construction,footer");
 const cleanups:(()=>void)[]=[];
 let cues:Cue[]=[],frame=0,dirty=true;
 let top=0,hold=false,paperHeight=0,fold=-1;
 const passive={passive:true,signal};
 function erase(){
  cleanups.splice(0).forEach(fn=>fn());
  cues=[];
 }
 function measure(){
  dirty=false;erase();
  const width=innerWidth,h=innerHeight,y=scrollY;
  const height=Math.max(doc.scrollHeight,document.body.scrollHeight);
  const end=Math.max(1,height-h);
  doc.toggleAttribute("data-ledger",height>15700);
  paperHeight=plot.offsetHeight;
  hold=fine&&width>=1201&&h>=600&&paperHeight+45<=h&&!plot.querySelector("a,button,input,summary,select,textarea");
  track.toggleAttribute("data-hold",hold);
  top=track.getBoundingClientRect().top+y;
  const correction=hold?plot.getBoundingClientRect().top+y-top:0;
  fold=-1;
  if(!hold)track.style.removeProperty("--fold");
  function edge(selector:string,key:string,begin:number,settled:number,format:(p:number)=>string=scalar,at=0){
   for(const node of typed<NodeWithStyle>(selector)){
    const b=node.getBoundingClientRect();
    if(!b.width||!b.height)continue;
    const pos=b.top+y+b.height*at-(plot.contains(node)?correction:0);
    const start=Math.max(0,Math.min(end-1,pos-h*begin));
    const stop=Math.max(start+1,Math.min(end,pos-h*settled));
    const apply=(v:number)=>node.style.setProperty(key,format(v));
    cues.push({start,end:stop,value:-1,apply});
    cleanups.push(()=>node.style.removeProperty(key));
   }
  }
  // The actual marker owns a fixed hit box; the inset disc follows the light.
  edge(".map-surface .pin>span","scale",.94,.72,p=>scalar(.76+.24*p),.5);
  edge(".callout","--lift",.93,.62,p=>scalar(1-p),.22);
  edge(".plot-checks>[data-record]","--outline",.96,.68,p=>(100*p).toFixed(1)+"%",.48);
  edge(".ring-crop img","opacity",.89,.52,p=>scalar(.63+.37*p),.4);
  edge(".leaf-edge img","opacity",.91,.54,p=>scalar(.75+.25*p),.28);
  if(!site.hasAttribute("data-active")){
   edge(".jobs>[data-record]","--stroke",.94,.64);
   edge(".beam-clip","--timber",.96,.41,p=>(p*142-21).toFixed(1)+"%",.14);
  }
  edge("#solutions .floor-plan .walls","stroke-dashoffset",.95,.57,p=>scalar(.88*(1-p)),.32);
  edge("#solutions .floor-plan path:first-child","opacity",.93,.68,p=>scalar(.42+.58*p),.3);
  edge("#remarks figure","--paper-light",.91,.52,p=>scalar(1-p),.18);
  edge("#questions details","--stroke",.96,.69,scalar,.91);
  edge(".request-fields textarea","--line",.96,.68,p=>(100*p).toFixed(1)+"%",.95);
  edge("footer .width>p","--stroke",.999,.92);
  edge("#reviews,#faq,#inquiry,#solutions"+(!site.hasAttribute("data-active")?",#services":""),"--seam",.93,.52,p=>scalar(1-p));
 }
 function render(){
  frame=0;if(signal.aborted||document.hidden)return;
  if(dirty)measure();
  const y=scrollY;
  if(hold){
   const value=curve((y-top)/(paperHeight*.39))*curve((top+paperHeight-y)/(paperHeight*.23));
   if(value!==fold){fold=value;track.style.setProperty("--fold",scalar(value))}
  }
  for(const cue of cues){
   const value=curve((y-cue.start)/(cue.end-cue.start));
   if(value!==cue.value){cue.value=value;cue.apply(value)}
  }
 }
 function update(){if(!frame&&!signal.aborted)frame=requestAnimationFrame(render)}
 function register(){dirty=true;update()}
 const ro=new ResizeObserver(register);
 blocks.forEach(el=>ro.observe(el));
 const mo=new MutationObserver(register);
 for(const node of typed("#construction,#inquiry,#project-dialog,.handover,#solutions,#cutaway,#reviews,#faq"))
  mo.observe(node,{childList:true,subtree:true});
 window.addEventListener("scroll",update,passive);
 window.addEventListener("resize",register,passive);
 window.addEventListener("bath-more",register,passive);
 document.addEventListener("toggle",register,{signal,capture:true});
 document.addEventListener("visibilitychange",update,{signal});
 if(fine){
  // The overhanging sprig and timber must never intercept a link or input.
  const parts=typed(".beam-clip .post,.leaf-edge,.poster h2");
  let x=-1,y=-1,near=0;
  function paint(){
   near=0;
   const hit=parts.map(node=>{
    const r=node.getBoundingClientRect();
    return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom;
   });
   parts.forEach((node,i)=>node.toggleAttribute("data-near",hit[i]));
  }
  const clean=()=>{x=y=-1;cancelAnimationFrame(near);near=0;parts.forEach(e=>delete e.dataset.near)};
  document.addEventListener("pointermove",e=>{
   if(e.pointerType!=="mouse"){clean();return}
   x=e.clientX;y=e.clientY;
   if(!near)near=requestAnimationFrame(paint);
  },passive);
  document.addEventListener("pointerleave",clean,passive);
  window.addEventListener("blur",clean,passive);
  signal.addEventListener("abort",clean,{once:true});
 }
 signal.addEventListener("abort",()=>{
  cancelAnimationFrame(frame);ro.disconnect();mo.disconnect();
  erase();track.removeAttribute("data-hold");track.style.removeProperty("--fold");
  doc.removeAttribute("data-ledger");
 },{once:true});
 render();
 return Object.assign(register,{release:erase});
}
