"use client";

import {useEffect} from "react";
import {prepare} from "./readiness";
import {travel,type Stage} from "./travel";
import {natural} from "./drawing";
import {reflection} from "./reflection";
import {reading} from "./reading";

function feedback(signal:AbortSignal){
 const motions=new Map<HTMLElement,Animation>();
 function animate(node:HTMLElement,keyframes:Keyframe[],duration:number,delay=0){
  if(!node.animate||signal.aborted)return;
  motions.get(node)?.cancel();
  const a=node.animate(keyframes,{duration,delay,fill:"backwards",easing:"cubic-bezier(.21,.72,.24,1)"});
  motions.set(node,a);
  a.onfinish=()=>{if(motions.get(node)===a)motions.delete(node)};
 }
 function append(ev:Event){
  const first=(ev as CustomEvent<{start:HTMLElement}>).detail.start;
  const list=Array.from(first.parentElement!.children) as HTMLElement[];
  const more=list.slice(list.indexOf(first));
  more.forEach((node,i)=>{
   const edge=first.parentElement!.id==="pieces"?"inset(0 26% 0 0)":"inset(0 0 36% 0)";
   animate(node,[{clipPath:edge,opacity:.42},{clipPath:"inset(0)",opacity:1}],innerWidth>760?210:142,Math.min(3,i)*27);
  });
 }
 window.addEventListener("bath-more",append,{signal});
 signal.addEventListener("abort",()=>motions.forEach(a=>a.cancel()),{once:true});
 return animate;
}

export function Daylight(){
 useEffect(()=>{
  const dispose=new AbortController(),{signal}=dispose;
  const root=document.getElementById("construction")!;
  const hero=document.getElementById("opening")!;
  const calm=matchMedia("(prefers-reduced-motion: reduce)");
  const fine=matchMedia("(hover: hover) and (pointer:fine) and (min-width:761px)");
  const coarse=matchMedia("(pointer:coarse)");
  const wide=matchMedia("(min-width:1201px) and (min-height:600px)");
  // Some devices temporarily report neither coarse nor fine when the primary
  // pointer changes. A real mouse may resume the scene, never a synthetic tap.
  let mouseSeen=false;
  const fineInput=()=>fine.matches||(mouseSeen&&!coarse.matches&&innerWidth>=761);
  const profile=()=>[calm.matches,fineInput(),wide.matches].join("/");
  let settings="",pending=true,first=true,scheduled=0,interacted=false;
  let mode=new AbortController(),stage:Stage|undefined,measure:(()=>void)|undefined;
  const navigator_=travel(signal,()=>stage,()=>calm.matches);
  function clean(){
   const previous=stage;stage=undefined;mode.abort();measure=undefined;
   previous?.destroy();navigator_.cancel();
  }
  function mark(){interacted=true}
  for(const name of ["wheel","click","keydown","touchstart"])window.addEventListener(name,mark,{signal,capture:true,passive:true});
  function needMeasure(){if(!signal.aborted&&!pending){stage?.refresh();measure?.()}}
  function reset(){
   if(signal.aborted||pending)return;
   if(settings===profile()){needMeasure();return}
   settings=profile();clean();
   const running=new AbortController();
   mode=running;
   const desktop=fineInput();
   if(desktop){
    const doc=document.documentElement;
    const unset=()=>{delete doc.dataset.hand};
    const hand=(ev:PointerEvent)=>{
     if(ev.pointerType!=="mouse"){unset();return}
     if(!doc.dataset.hand)doc.dataset.hand="mouse";
    };
    document.addEventListener("pointermove",hand,{passive:true,signal:running.signal});
    document.addEventListener("pointerdown",hand,{passive:true,signal:running.signal,capture:true});
    document.addEventListener("visibilitychange",unset,{signal:running.signal});
    window.addEventListener("blur",unset,{signal:running.signal});
    running.signal.addEventListener("abort",unset,{once:true});
   }
   const openHash=()=>{if(first&&location.hash&&!interacted)navigator_.restore();first=false};
   if(calm.matches){openHash();return}
   const animate=feedback(running.signal);
   if(first&&!scrollY&&!location.hash&&!document.hidden){
    const glow=hero.querySelector<HTMLElement>(".bounce");
    const garden=hero.querySelector<HTMLElement>(".garden picture");
    if(glow)animate(glow,[{opacity:.36},{opacity:1}],desktop?820:460);
    if(desktop&&garden)animate(garden,[{transform:"translateY(-2.2%) scale(1.05)"},{transform:"none"}],940);
   }
   reflection(hero,running.signal);
   const moving=natural(desktop,running.signal);
   const type=reading(desktop,running.signal);
   measure=()=>{moving();type()};
   if(desktop){
    void import("./depth").then(m=>{if(!running.signal.aborted)m.depth(hero,running.signal)}).catch(()=>{});
   }
   if(!desktop||!wide.matches){openHash();return}
   const initial=first;
   first=false;
   // Only the desktop story needs the workshop ruler. Keep its transfer off the critical
   // mobile / reduced path, as well as off the first-frame readiness barrier.
   const run=()=>void import("./workshop").then(m=>{
    if(running.signal.aborted)return;
    stage=m.install(()=>measure?.(),type.release);
   }).catch(()=>{root.dataset.stageError="true"}).finally(()=>{
    if(initial&&location.hash&&!interacted&&!running.signal.aborted)navigator_.restore();
   });
   if(location.hash||scrollY>0)run();
   else{
    const id=requestAnimationFrame(run);
    running.signal.addEventListener("abort",()=>cancelAnimationFrame(id),{once:true});
   }
  }
  function schedule(){
   if(!scheduled)scheduled=requestAnimationFrame(()=>{scheduled=0;reset()});
  }
  function pointer(e:PointerEvent){
   if(!e.isTrusted)return;
   const mouse=e.pointerType==="mouse";
   if(mouse===mouseSeen)return;
   mouseSeen=mouse;
   if(!pending&&profile()!==settings)reset();
  }
  window.addEventListener("pointermove",pointer,{signal,capture:true,passive:true});
  window.addEventListener("pointerdown",pointer,{signal,capture:true,passive:true});
  [calm,fine,coarse,wide].forEach(m=>m.addEventListener("change",()=>{
   mouseSeen=false;reset();
  },{signal}));
  window.addEventListener("resize",schedule,{signal});
  window.addEventListener("pageshow",schedule,{signal});
  window.addEventListener("bath-more",needMeasure,{signal});
  document.addEventListener("toggle",needMeasure,{signal,capture:true});
  const flowObserver=new ResizeObserver(needMeasure);
  document.querySelectorAll("main>section,.handover>section").forEach(s=>flowObserver.observe(s));
  prepare(signal,()=>{pending=false;reset()},needMeasure);
  return ()=>{
   dispose.abort();cancelAnimationFrame(scheduled);
   flowObserver.disconnect();clean();
  };
 },[]);
 return null;
}
