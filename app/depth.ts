// Real fine mouse only. Camera and local repulsion are different channels.
export function depth(hero:HTMLElement, signal:AbortSignal){
 const forest=hero.querySelector<HTMLElement>(".forest")!;
 const garden=hero.querySelector<HTMLElement>(".garden")!;
 if(!garden||!forest)return;
 const view=[0,0,0,0], target=[0,0,0,0];
 let raf=0,stamp=0, enabled=true;
 function move(el:HTMLElement,x:number,y:number){
  // Extra width/height is proportional to the active gesture, zero at rest.
  el.style.translate=x.toFixed(2)+"px "+y.toFixed(2)+"px";
  // Overscan grows with displacement and damps out with the gesture.
  el.style.scale=String(1+2.18*Math.max(Math.abs(x)/area.width,Math.abs(y)/(el===forest?sky:plants)));
 }
 let area=hero.getBoundingClientRect(),sky=forest.offsetHeight,plants=garden.offsetHeight;
 function tick(now:number){
  raf=0;
  if(signal.aborted||document.hidden||!enabled)return;
  const step=Math.min(48,Math.max(4,now-(stamp||now-16)));stamp=now;
  let alive=false;
  for(let i=0;i<view.length;i++){
   const delta=target[i]-view[i];
   if(Math.abs(delta)<.002)view[i]=target[i];
   else{alive=true;view[i]+=delta*(1-Math.exp(-step/(i<2?115:88)))}
  }
  const [x,y,rx,ry]=view;
  move(forest,x*area.width*.021,y*sky*.011);
  move(garden,(-x*.031+rx*.012)*area.width,(-y*.016+ry*.022)*plants);
  if(alive)raf=requestAnimationFrame(tick);
 }
 function start(){if(!raf&&enabled&&!document.hidden)raf=requestAnimationFrame(tick)}
 function leave(){target.fill(0);start()}
 function clear(){
  cancelAnimationFrame(raf);raf=0;stamp=0;target.fill(0);view.fill(0);
  [forest,garden].forEach(el=>{el.style.removeProperty("translate");el.style.removeProperty("scale")});
  delete hero.dataset.mouse;
 }
 function point(e:PointerEvent){
  if(!enabled)return;
  if(e.pointerType!=="mouse"){leave();return}
  hero.dataset.mouse="true";
  const x=e.clientX/area.width;
  const y=(e.clientY+scrollY)/area.height;
  target[0]=Math.max(-1,Math.min(1,x*2-1));target[1]=Math.max(-1,Math.min(1,y*2-1));
  // Anchor at the visible crown of the closer right-hand sprig.
  const dx=(.858-x)*area.width,dy=(.912-y)*area.height,d=Math.hypot(dx,dy);
  const reach=Math.min(area.width*.263,area.height*.47);
  const fall=Math.pow(1-Math.min(1,d/reach),2)*Math.min(1,d/26);
  target[2]=dx/Math.max(1,d)*fall;target[3]=dy/Math.max(1,d)*fall;
  start();
 }
 const io=new IntersectionObserver(([entry])=>{enabled=entry.isIntersecting;if(!enabled)clear()});
 io.observe(hero);
 hero.addEventListener("pointermove",point,{signal,passive:true});
 hero.addEventListener("pointerleave",leave,{signal});
 hero.addEventListener("pointercancel",leave,{signal});
 window.addEventListener("blur",leave,{signal});
 document.addEventListener("visibilitychange",clear,{signal});
 window.addEventListener("resize",()=>{
  clear();area=hero.getBoundingClientRect();sky=forest.offsetHeight;plants=garden.offsetHeight;
 },{signal});
 signal.addEventListener("abort",()=>{io.disconnect();clear()},{once:true});
}
