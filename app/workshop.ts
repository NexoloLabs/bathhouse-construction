// A single scroll ruler. Native sticky holds the stage; the paper and the
// joinery move independently. No ticker, timers, geometry reads or tween state
// on a scrub frame. The outgoing invoice is always a fully printed sheet.
import type {Stage} from "./travel";

const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const between=(lo:number,hi:number,v:number)=>{
 const n=clamp((v-lo)/(hi-lo));return n*n*(3-2*n);
};
const here=(e:Element)=>e.getBoundingClientRect().top+scrollY;
const panels=()=>["services","estimate","process"].map(id=>document.getElementById(id)!);
const round=(v:number)=>String(Math.round(v*1000)/1000);
const px=(v:number)=>round(v)+"px";
const fields="a[href],button,select,summary";
export function install(reflow:()=>void,releaseReading:()=>void):Stage{
 const root=document.getElementById("construction")!;
 const get=(s:string)=>root.querySelector<HTMLElement>(s)!;
 const all=(s:string)=>Array.from(root.querySelectorAll<HTMLElement>(s));
 const sections=panels(), bodies=sections.map(el=>el.querySelector<HTMLElement>(".width")!);
 const own=new AbortController(), {signal}=own;
 const field=getComputedStyle(sections[2]).backgroundImage;
 let sync:(()=>void)|undefined;
 let active=-1,stopAt:number[]=[],last="",scheduled=0,paint=0,fromKey=false;
 const size=()=>bodies.map(b=>{
  const style=getComputedStyle(b);
  return Math.ceil(b.getBoundingClientRect().height-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom)-parseFloat(style.borderTopWidth)-parseFloat(style.borderBottomWidth));
 });
 const touched=new Map<HTMLElement,Set<string>>();
 function set(node:HTMLElement,key:string,value:string){
  let keys=touched.get(node);
  if(!keys){keys=new Set();touched.set(node,keys)}
  keys.add(key);
  if(node.style.getPropertyValue(key)!==value)node.style.setProperty(key,value);
 }
 function accessible(index:number){
  if(active===index)return;
  active=index;
  sections.forEach((s,i)=>{
   if(i!==index&&s.contains(document.activeElement)){
    root.tabIndex=-1;root.focus({preventScroll:true});
   }
   s.inert=i!==index;
  });
  root.dataset.active=sections[index]?.id||"between";
 }
 function clear(){
  sync=undefined;
  for(const [el,keys] of touched)for(const key of keys)el.style.removeProperty(key);
  touched.clear();
  sections.forEach(e=>e.inert=false);
  root.removeAttribute("data-active");root.removeAttribute("tabindex");
  delete root.dataset.holds;
  stopAt=[];active=-1;
 }
 function build(heights:number[],top:number){
  releaseReading();
  const h=innerHeight,w=innerWidth;
  const [a,b,c]=heights.map(v=>Math.round(.72*v+.16*h));
  const move1=Math.round(heights[1]*.54+.23*h),move2=Math.round(heights[1]*.42+.26*heights[2]+.16*h);
  const t=a+move1+b,run=t+move2+c;
  stopAt=[a/2,a+move1+b/2,t+move2+c/2];
  set(root,"--usable",px(h));set(root,"--travel",px(run));set(root,"--process-field",field);
  root.dataset.holds=stopAt.join(",");
  root.dataset.active="services";
  const deck=get(".workshop"),sheet=get(".estimate-sheet"),beam=get(".beam-clip");
  const title=get("#service-title"),cost=get("#cost-title"),process=get("#process-title");
  const jobs=all(".jobs>[data-record]"),samples=all(".pieces article"),steps=all("#steps > [data-record]");
  const foot=all("#services .disclosure,#services .more"),finish=all("#process .underline,#process .more,#process .disclosure");
  const pieces=samples.map(el=>el.querySelector<HTMLElement>(".layer")!);
  const numbers=steps.map(el=>el.querySelector<HTMLElement>(".step-num")!);
  const descriptions=steps.map(el=>el.querySelector<HTMLElement>("div")!);
  // Per-material pivots and the travel of the complete paper follow measured
  // columns, not an assumed four products or five construction steps.
  const sheetBox=sheet.getBoundingClientRect();
  const lift=(h+sheetBox.height)*.5+34, depart=w-sheetBox.left+52;
  const order=(i:number,n:number)=>n<2?.5:i/(n-1);
  const opacity=(el:HTMLElement,n:number)=>set(el,"opacity",round(n));
  let prevA=-1,prevB=-1;
  sync=()=>{
   const y=clamp((scrollY-top)/run)*run;
   const A=clamp((y-a)/move1),B=clamp((y-t)/move2);
   if(A===prevA&&B===prevB)return;
   // The working samples tip in the light. The price sheet rises in front
   // of them with its real labels, total, and terms already printed on it.
   if(A!==prevA){
    opacity(title,1-between(.13,.27,A));
    jobs.forEach((el,i)=>opacity(el,1-between(.13+.17*order(i,jobs.length),.28+.21*order(i,jobs.length),A)));
    foot.forEach(el=>opacity(el,1-between(.13,.32,A)));
    pieces.forEach((el,i)=>{
     const q=order(i,pieces.length),n=between(.06+.13*q,.55+.1*q,A);
     set(el,"transform","translateY("+px(-n*(12+10*q))+") rotate("+round((q-.5)*8*n)+"deg)");
    });
    set(sections[0],"visibility",A>=.755?"hidden":"visible");
   }
   const rise=between(.07,.93,A),slide=between(.14,.71,B);
   set(sheet,"transform","translate3d("+px(depart*slide)+","+px(lift*(1-rise))+",0)");
   set(sheet,"--curl",round(Math.sin(Math.PI*(rise+slide))**2));
   opacity(cost,between(.28,.4,A)*(1-between(.04,.21,B)));
   // Night falls from the left behind the sheet, never on top of it. A
   // timber emerges at the seam before rows become visible to its right.
   if(B!==prevB){
    const dusk=between(.025,.675,B);
    set(deck,"--dusk-edge",round(dusk*136-18)+"%");
    set(deck,"--nightfall",round(between(.04,.33,B)));
    set(beam,"--timber",round(142*between(.26,.64,B)-21)+"%");
    opacity(process,between(.265,.41,B));
    numbers.forEach((el,i)=>{
     const q=order(i,steps.length),n=between(.336+.155*q,.46+.16*q,B);
     opacity(el,n);set(el,"transform","translateY("+px(19*(1-n))+")");
     // The departing paper occludes these fixed lines. Only reveal a row
     // after its background is dark enough, never dim or displace its words.
     opacity(descriptions[i],between(.55+.078*q,.65+.09*q,B));
    });
    finish.forEach(el=>opacity(el,between(.64,.75,B)));
    set(sections[2],"visibility",B<=.1?"hidden":"visible");
   }
   prevA=A;prevB=B;
   accessible(A<.38?0:B>.66?2:1);
  };
  // Do not paint or apply inert until rebuild has put the previous panel
  // under the user's eyes. The temporary unpinned Y can point at a different
  // panel and would otherwise steal focus from an active price selector.
 }
 function rebuild(){
  if(signal.aborted)return;
  const heights=size(),top=here(root),expanded=!!root.querySelector("details[open]");
  const key=[innerWidth,innerHeight,top,...heights,expanded,...all("[data-record]").map(n=>n.dataset.record)].join(":");
  if(key===last)return;
  last=key;
  const before=!!sync,previousHeight=root.offsetHeight;
  const within=scrollY>=top-2&&scrollY<top+previousHeight-innerHeight+3;
  const below=scrollY>=top+previousHeight-innerHeight+3;
  const focused=sections.findIndex(s=>s.contains(document.activeElement));
  const old=focused>=0?focused:before&&active>=0?active:sections.reduce((winner,s,i)=>
   Math.abs(s.getBoundingClientRect().top)<Math.abs(sections[winner].getBoundingClientRect().top)?i:winner,0);
  const visual=bodies[old].getBoundingClientRect().top;
  const fraction=(scrollY-top)/Math.max(1,previousHeight-innerHeight);
  clear();
  if(!expanded && heights.every(v=>v>0&&v+Math.max(48,.065*innerHeight)<=innerHeight)){
   build(heights,top);
  }
  if(below)window.scrollBy(0,root.offsetHeight-previousHeight);
  else if(within&&(before||sync)){
   if(sync){
    const keep=before&&focused<0?clamp(fraction)*(root.offsetHeight-innerHeight):stopAt[old];
    window.scrollTo(0,top+keep);
   }else window.scrollBy(0,bodies[old].getBoundingClientRect().top-visual);
  }
  sync?.();reflow();
 }
 function refresh(){if(!scheduled)scheduled=requestAnimationFrame(()=>{scheduled=0;rebuild()})}
 const ro=new ResizeObserver(refresh);
 bodies.forEach(e=>ro.observe(e));
 const mo=new MutationObserver(refresh);
 mo.observe(root,{childList:true,subtree:true});
 root.addEventListener("toggle",refresh,{capture:true,signal});
 window.addEventListener("scroll",()=>{
  if(!paint&&sync)paint=requestAnimationFrame(()=>{paint=0;sync?.()});
 },{passive:true,signal});
 function topFor(el:Element){
  const i=sections.findIndex(s=>s===el||s.contains(el));
  return sync&&i>=0?here(root)+stopAt[i]:undefined;
 }
 function move(i:number,back:boolean){
  if(!sync)return;
  window.scrollTo(0,here(root)+stopAt[i]);sync();
  const targets=sections[i].querySelectorAll<HTMLElement>(fields);
  targets[back?targets.length-1:0]?.focus({preventScroll:true});
 }
 document.addEventListener("keydown",ev=>{
  if(!sync||ev.key!=="Tab"||ev.altKey||ev.ctrlKey||ev.metaKey||document.querySelector("dialog[open]"))return;
  fromKey=true;
  const focused=document.activeElement, backwards=ev.shiftKey;
  if(focused===root){
   ev.preventDefault();move(active,backwards);return;
  }
  if(active<0||!sections[active].contains(focused))return;
  const live=sections[active].querySelectorAll(fields);
  if(backwards&&active>0&&focused===live[0]){ev.preventDefault();move(active-1,true)}
  if(!backwards&&active<2&&focused===live[live.length-1]){ev.preventDefault();move(active+1,false)}
 },{capture:true,signal});
 document.addEventListener("pointerdown",()=>fromKey=false,{signal});
 root.addEventListener("focusin",ev=>{
  if(!sync||!fromKey||!(ev.target instanceof HTMLElement)||ev.target===root)return;
  const dest=topFor(ev.target);
  if(dest!==undefined&&Math.abs(dest-scrollY)>1){window.scrollTo(0,dest);sync?.()}
 },{signal});
 rebuild();
 return {
  destination:topFor,refresh,
  destroy(){
   const top=here(root),delta=scrollY-top,before=root.offsetHeight;
   const position=active>=0?bodies[active].getBoundingClientRect().top:0;
   const was=!!sync,track=Math.max(0,active);
   own.abort();ro.disconnect();mo.disconnect();cancelAnimationFrame(scheduled);cancelAnimationFrame(paint);
   clear();
   if(was&&delta>=0){
    window.scrollBy(0,delta>=before-innerHeight-1?root.offsetHeight-before:bodies[track].getBoundingClientRect().top-position);
   }
  }
 };
}
