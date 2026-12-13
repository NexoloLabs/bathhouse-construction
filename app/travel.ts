export type Stage = {
 destination:(el:Element)=>number|undefined;
 refresh:()=>void;
 destroy:()=>void;
};
const anchor=(name:string)=>document.getElementById(name.replace(/^#/,""));
// The paper can already be stuck to the top when following its link backwards.
const top=(el:HTMLElement)=>(el.id==="plot"&&el.parentElement?.hasAttribute("data-hold")?el.parentElement:el).getBoundingClientRect().top+scrollY;
export function travel(signal:AbortSignal, current:()=>Stage|undefined, calm:()=>boolean){
 let frame=0, followLink=false;
 const cancel=()=>{
  cancelAnimationFrame(frame);frame=0;followLink=false;
 };
 function jump(target:HTMLElement,animated:boolean){
  cancel();
  const start=scrollY;
  const destination=()=>Math.min(document.documentElement.scrollHeight-innerHeight,
   Math.max(0,current()?.destination(target)??top(target)));
  const distance=destination()-start;
  const duration=animated&&!calm()?Math.min(825,Math.max(260,240+Math.sqrt(Math.abs(distance))*6.8)):0;
  const then=performance.now();
  function step(now:number){
   const u=duration?Math.min(1,Math.max(0,(now-then)/duration)):1;
   const mix=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
   window.scrollTo(0,start+(destination()-start)*mix);
   if(u<1)frame=requestAnimationFrame(step);
   else frame=requestAnimationFrame(()=>{
    frame=0;
    if(followLink){
     if(!target.hasAttribute("tabindex"))target.tabIndex=-1;
     target.focus({preventScroll:true});
    }
   });
  }
  followLink=true;frame=requestAnimationFrame(step);
 }
 const opts={signal};
 for(const name of ["wheel","touchstart","pointerdown","keydown"])window.addEventListener(name,cancel,{...opts,capture:true,passive:true});
 document.addEventListener("click",ev=>{
  if(ev.defaultPrevented||ev.button!==0||ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey||!(ev.target instanceof Element))return;
  const a=ev.target.closest<HTMLAnchorElement>('a[href^="#"]');
  if(!a||a.hasAttribute("download")||a.target)return;
  const el=anchor(a.hash);if(!el)return;
  ev.preventDefault();
  if(location.hash!==a.hash)history.pushState(null,"",a.hash);
  jump(el,true);
 },opts);
 const restore=()=>{
  cancel();
  frame=requestAnimationFrame(()=>{
   const el=anchor(location.hash);
   if(el)jump(el,false);
  });
 };
 window.addEventListener("popstate",restore,opts);
 window.addEventListener("hashchange",restore,opts);
 window.addEventListener("resize",cancel,opts);
 signal.addEventListener("abort",cancel,{once:true});
 return {restore,cancel,active:()=>!!frame};
}
