// Lazy desktop-only code. CSS owns the pin; GSAP owns the subjects, never a panel.
import {gsap} from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";
import type {Stage} from "./travel";

const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const all=(s:string)=>Array.from(document.querySelectorAll<HTMLElement>("#construction "+s));
const get=(s:string)=>document.querySelector<HTMLElement>(s)!;
const here=(e:Element)=>e.getBoundingClientRect().top+scrollY;
const panels=()=>["services","estimate","process"].map(id=>get("#"+id));

// registerPlugin performs the initial enable; only resume after an explicit
// teardown. Enabling twice installs duplicate internal ticker work.
let sleeping=false;
export function install(reflow:()=>void,releaseReading:()=>void):Stage{
 const root=get("#construction"), deck=get(".workshop");
 const sections=panels(), bodies=sections.map(el=>el.querySelector<HTMLElement>(".width")!);
 const own=new AbortController(), {signal}=own;
 const field=getComputedStyle(sections[2]).backgroundImage;
 gsap.registerPlugin(ScrollTrigger);
 if(sleeping){ScrollTrigger.enable();sleeping=false}
 let context:gsap.Context|undefined, sync:(()=>void)|undefined;
 let active=-1,stopAt:number[]=[],last="",scheduled=0,fromKey=false;
 const size=()=>bodies.map(b=>{
  const style=getComputedStyle(b);
  return Math.ceil(b.getBoundingClientRect().height-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom)-parseFloat(style.borderTopWidth)-parseFloat(style.borderBottomWidth));
 });
 function accessible(index:number){
  if(active===index)return;
  active=index;
  sections.forEach((s,i)=>{
   // A scrolling visitor must never be trapped on an invisible control.
   if(i!==index&&s.contains(document.activeElement)){
    root.tabIndex=-1;root.focus({preventScroll:true});
   }
   s.inert=i!==index;
  });
  root.dataset.active=sections[index]?.id||"between";
 }
 function clear(){
  context?.revert();context=undefined;sync=undefined;
  sections.forEach(e=>e.inert=false);
  root.removeAttribute("data-active");root.removeAttribute("tabindex");
  for(const prop of ["--usable","--travel","--process-field"])root.style.removeProperty(prop);
  delete root.dataset.holds;
  stopAt=[];active=-1;
 }
 function build(heights:number[]){
  // Let GSAP read the unmodified typesetting, not a half-entered row.
  // Never leave an opacity from the ordinary flow on an inactive panel.
  releaseReading();
  const h=innerHeight;
  const [a,b,c]=heights.map(v=>Math.round(.52*v+.09*h));
  const move1=Math.round(.52*h),move2=Math.round(.58*h);
  const t=a+move1+b,run=t+move2+c;
  stopAt=[a/2,a+move1+b/2,t+move2+c/2];
  root.style.setProperty("--usable",h+"px");
  root.style.setProperty("--travel",run+"px");
  root.style.setProperty("--process-field",field);
  root.dataset.holds=stopAt.join(",");
  root.dataset.active="services";
  const timeline=gsap.timeline({paused:true,defaults:{ease:"power1.inOut"}});
  // Spatial values are in document travel, not elapsed time.
  timeline.to({y:0},{y:run,duration:run,ease:"none"},0);
  type Targets=HTMLElement | HTMLElement[];
  const add=(target:Targets,start:number,end:number,props:gsap.TweenVars,phase:1|2,enter=false)=>{
   if(Array.isArray(target)&&!target.length)return;
   const len=phase===1?move1:move2,at=(phase===1?a:t)+start*len;
   const cfg={...props,duration:(end-start)*len};
   if(enter)timeline.from(target,cfg,at);else timeline.to(target,cfg,at);
  };
  const out=(el:Targets,start:number,end:number,x:number,y:number,part:1|2=1)=>
   add(el,start,end,{opacity:0,x,y},part);
  const enter=(el:Targets,start:number,end:number,x:number,y:number,part:1|2=1)=>
   add(el,start,end,{opacity:0,x,y},part,true);
  const unit=Math.min(1.34,innerWidth/1440);
  const at=(i:number,n:number)=>n<2?0:i/(n-1);
  // A: the ink withdraws; the four samples separate along their grain.
  out(get("#service-title"),.065,.31,-27*unit,0);
  all(".jobs>[data-record]").forEach((el,i,items)=>{
   const q=at(i,items.length);out(el,.04+.09*q,.29+.12*q,-(27+12*q)*unit,4);
  });
  all(".pieces article").forEach((el,i,items)=>{
   const q=at(i,items.length), side=q<.5?-1:1;
   out(Array.from(el.querySelectorAll<HTMLElement>(":scope > :not(.layer)")),.03+.05*q,.26+.08*q,0,-12);
   out(el.querySelector<HTMLElement>(".layer")!,.18+.12*q,.51+.15*q,side*(36+64*Math.abs(q-.5))*unit,8-18*q);
  });
  out(all("#services .disclosure, #services .more"),.02,.21,0,9);
  // B: the sheet has an independent edge and shadow. Values always travel
  // together with their source marks; numbers are never interpolated.
  const sheet=get(".estimate-sheet"),cost=get("#cost-title"),select=get(".project-select");
  const sum=get(".sum-copy"), columns=all(".estimate-sheet [data-record] > .bill > div");
  const line=all(".estimate-sheet [data-record] > .bill");
  const foot=all(".estimate-sheet .bill-full, .estimate-sheet .solid, .estimate-sheet .disclosure");
  enter(cost,.27,.51,-15,14);
  timeline.fromTo(sheet,{"--paper":"102%"},{"--paper":"-5%",duration:move1*.36},a+move1*.365);
  enter(select,.61,.77,16,0);
  enter(sum,.65,.82,0,13);
  add(line,.71,.84,{borderColor:"transparent"},1,true);
  columns.forEach((col,i)=>enter(col,.71+.05*i,.87+.05*i,0,12+i*4));
  enter(foot,.83,.995,0,8);
  out(foot,0,.17,0,9,2);
  columns.forEach((col,i)=>out(col,.1-.055*i,.31-.05*i,12*(i?1:-1),3,2));
  add(line,.11,.3,{borderColor:"transparent"},2);
  out(sum,.13,.32,0,-10,2);
  out(select,.19,.35,18,0,2);
  out(cost,.29,.45,-27,-3,2);
  timeline.fromTo(sheet,{"--return":"-5%"},{"--return":"105%",duration:move2*.185},t+move2*.266);
  // A continuous, background-only blend behind all objects.
  timeline.fromTo(deck,{"--nightfall":0},{"--nightfall":1,duration:move2*.43,ease:"sine.inOut"},t+move2*.177);
  // C: a standing post, then the numbered marks and stage descriptions.
  add(get(".beam-clip"),.285,.536,{clipPath:"inset(92% 0 0 0)",opacity:0},2,true);
  enter(get("#process-title"),.435,.56,-24*unit,0,2);
  all("#steps > [data-record]").forEach((entry,i,items)=>{
   const q=at(i,items.length);
   enter(entry.querySelector<HTMLElement>(".step-num")!,.49+.23*q,.66+.23*q,17,-4,2);
   enter(entry.querySelector<HTMLElement>("div")!,.58+.21*q,.78+.17*q,28*unit,0,2);
  });
  enter(all("#process .underline, #process .more, #process .disclosure"),.85,1,0,10,2);
  const render=(p:number)=>{
   const y=p*run;
   timeline.progress(p,true);
   const index=y<=a+.01?0:y>=a+move1-.01&&y<=t+.01?1:y>=t+move2-.01?2:-2;
   accessible(index);
  };
  sync=()=>render(clamp((scrollY-here(root))/run));
  ScrollTrigger.create({
   id:"oak-workshop",trigger:root,start:"top top",end:"bottom bottom",
   onUpdate:st=>render(st.progress),onRefresh:st=>render(st.progress),
  });
  sync();
 }
 function rebuild(force=false){
  if(signal.aborted)return;
  const heights=size();
  const expanded=!!root.querySelector("details[open]");
  const key=[innerWidth,innerHeight,Math.round(here(root)),...heights,expanded,
    ...all("[data-record]").map(n=>n.dataset.record)].join(":");
  if(!force&&key===last)return;
  last=key;
  const before=!!context, top=here(root),below=scrollY>=top+root.offsetHeight-1;
  const previousHeight=root.offsetHeight;
  const within=scrollY>=top-2&&scrollY<top+previousHeight-innerHeight+3;
  const old=before&&active>=0?active:sections.reduce((winner,s,i)=>
   Math.abs(s.getBoundingClientRect().top)<Math.abs(sections[winner].getBoundingClientRect().top)?i:winner,0);
  const visual=bodies[old].getBoundingClientRect().top;
  clear();
  if(!expanded && heights.every(v=>v>0&&v+Math.max(48,.065*innerHeight)<=innerHeight)){
   context=gsap.context(()=>build(heights),root);
  }
  if(below)window.scrollBy(0,root.offsetHeight-previousHeight);
  else if(within&&(before||context)){
   if(context)window.scrollTo(0,here(root)+stopAt[old]);
   else window.scrollBy(0,bodies[old].getBoundingClientRect().top-visual);
  }
  sync?.();reflow();
 }
 function refresh(){if(!scheduled)scheduled=requestAnimationFrame(()=>{scheduled=0;rebuild()})}
 const ro=new ResizeObserver(refresh);
 bodies.forEach(e=>ro.observe(e));
 const mo=new MutationObserver(refresh);
 mo.observe(root,{childList:true,subtree:true});
 root.addEventListener("toggle",refresh,{capture:true,signal});
 function topFor(el:Element){
  const i=sections.findIndex(s=>s===el||s.contains(el));
  return context&&i>=0?here(root)+stopAt[i]:undefined;
 }
 function move(i:number,back:boolean){
  if(!context)return;
  window.scrollTo(0,here(root)+stopAt[i]);sync?.();
  const targets=sections[i].querySelectorAll<HTMLElement>("a[href],button,select,summary");
  targets[back?targets.length-1:0]?.focus({preventScroll:true});
 }
 // Native Tab/Shift+Tab traverse each panel once, including from the ends.
 document.addEventListener("keydown",ev=>{
  if(!context||ev.key!=="Tab"||ev.altKey||ev.ctrlKey||ev.metaKey||document.querySelector("dialog[open]"))return;
  fromKey=true;
  const focused=document.activeElement, backwards=ev.shiftKey;
  if(focused===root||active<0&&root.getBoundingClientRect().top<=0&&root.getBoundingClientRect().bottom>=innerHeight){
   const diff=scrollY-here(root);
   const index=backwards?(diff<stopAt[1]?0:1):(diff<stopAt[1]?1:2);
   ev.preventDefault();move(index,backwards);return;
  }
  if(active<0||!sections[active].contains(focused))return;
  const live=sections[active].querySelectorAll("a[href],button,select,summary");
  if(backwards&&active>0&&focused===live[0]){ev.preventDefault();move(active-1,true)}
  if(!backwards&&active<2&&focused===live[live.length-1]){ev.preventDefault();move(active+1,false)}
 },{capture:true,signal});
 document.addEventListener("pointerdown",()=>fromKey=false,{signal});
 root.addEventListener("focusin",ev=>{
  if(!context||!fromKey||!(ev.target instanceof HTMLElement)||ev.target===root)return;
  const dest=topFor(ev.target);
  if(dest!==undefined&&Math.abs(dest-scrollY)>1){window.scrollTo(0,dest);sync?.()}
 },{signal});
 rebuild(true);
 return {
  destination:topFor,refresh,
  destroy(){
   const top=here(root),delta=scrollY-top,before=root.offsetHeight;
   const track=active>=0?active:stopAt.length&&delta<stopAt[1]?0:1;
   const position=bodies[track].getBoundingClientRect().top;
   const was=!!context;
   own.abort();ro.disconnect();mo.disconnect();cancelAnimationFrame(scheduled);
   clear();
   if(was&&delta>=0){
    window.scrollBy(0,delta>=before-innerHeight-1?root.offsetHeight-before:bodies[track].getBoundingClientRect().top-position);
   }
   if(!ScrollTrigger.getAll().length){ScrollTrigger.disable(false);sleeping=true}
  }
 };
}
