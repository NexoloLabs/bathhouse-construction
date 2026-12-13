// The page is measured in ordinary document coordinates. A field-opening,
// resize or record insertion re-registers the real instances. Never scrub by
// event count; the same scroll coordinate reconstructs the same state.
type StyleNode=HTMLElement|SVGElement;
type Axis="heading"|"copy"|"detail"|"digit"|"quote"|"stamp"|"rule"|"proof"|"mark"|"legend"|"wall"|"deck"|"label"|"control"|"seam"|"grain"|"line"|"field"|"photo"|"pin"|"etch"|"sill";
const bound=(n:number)=>Math.min(1,Math.max(0,n));
const curve=(n:number)=>{const a=bound(n);return a*a*(3-2*a)};
const typed=<T extends Element=HTMLElement>(selector:string,root:ParentNode=document)=>Array.from(root.querySelectorAll<T>(selector));
const by=(id:string)=>document.getElementById(id)!;
const inView=(el:Element)=>el.getClientRects().length!==0;
const px=(v:number)=>v.toFixed(2)+"px";
const scalar=(v:number)=>v.toFixed(3);
const precision=["translate","opacity","scale","stroke-dasharray","stroke-dashoffset","--stroke","--seam"];
type Item={target:StyleNode; axis:Axis; top:number; height:number; minX:number; maxX:number; sign:number; offset:number; cache:number; lock?:HTMLElement; anchor?:HTMLElement; dialog?:HTMLDialogElement};
type Lock=HTMLElement|undefined;

export function reading(fine:boolean,signal:AbortSignal){
 const doc=document.documentElement;
 const site=by("construction"),plot=by("plot"),track=plot.parentElement!,blocks=typed("main>section,.handover>section,#construction,footer");
 const items=new Set<StyleNode>();
 let all:Item[]=[],frame=0,dirty=true;
 let page=0,top=0,range=1,width=1,hold=false,paperHeight=0,fold=-1;
 let current:HTMLDialogElement|undefined;
 const passive={passive:true,signal};
 const ratio=()=>Math.min(1.32,Math.max(.63,width/1420));
 const position=(node:Element)=>node.getBoundingClientRect();
 function erase(){
  for(const node of items){
   precision.forEach(prop=>node.style.removeProperty(prop));
   delete node.dataset.cue;
  }
  items.clear();all=[];
 }
 function measure(){
  dirty=false;
  erase();
  width=innerWidth;page=innerHeight;
  const height=Math.max(doc.scrollHeight,document.body.scrollHeight);
  range=Math.max(1,height-page);
  // A tall record set must not make Chromium rasterise a backdrop the size
  // of a book. Keep the dialog but localise feedback to its interior.
  doc.toggleAttribute("data-ledger",height>15700);
  current=document.querySelector<HTMLDialogElement>("dialog[open]")??undefined;
  paperHeight=plot.offsetHeight;
  hold=fine&&width>=1201&&page>=600&&paperHeight+45<=page&&!plot.querySelector("a,button,input,summary,select,textarea");
  track.toggleAttribute("data-hold",hold);
  top=position(track).top+scrollY;
  const correction=hold?position(plot).top+scrollY-top:0;
  fold=-1;
  if(!hold)track.style.removeProperty("--fold");
  const ready:Item[]=[];
  const fromStage=site.hasAttribute("data-active");
  const signup=by("inquiry"),map=by("map-surface");
  const book=current?position(current):undefined;
  const add=(axis:Axis,selector:string,origin=1,shift=0,lock?:Lock)=>{
   const nodes=typed<StyleNode>(selector);
   for(const [i,target] of nodes.entries()){
    if(items.has(target)||!inView(target)||(!target.matches("summary")&&target.closest("details:not([open])")))continue;
    const dialog=target.closest<HTMLDialogElement>("dialog")??undefined;
    if(dialog&&dialog!==current)continue;
    const b=position(target);
    if(!b.width||!b.height)continue;
    const local=dialog&&book?b.y-book.top+dialog.scrollTop:b.y+scrollY-(plot.contains(target)?correction:0);
    const anchor=target.closest<HTMLElement>("details,fieldset,.form-group,.project-card,.pin,form")??undefined;
    const offset=((i+shift)%4)*.021 + Math.max(0,b.left/width)*.047;
    const surround=target.parentElement?.closest("li,figure,article,.project-specs,details,.width,.dialog-page,.plot-checks>div,.offer,.menu,.request-fields");
    const box=surround&&position(surround);
    const minX=Math.min(0,Math.max(box?.left??0,0)-b.left+1);
    const maxX=Math.max(0,Math.min(box?.right??width,width)-b.right-1);
    ready.push({target,axis,minX,maxX,top:local,height:b.height,offset,sign:origin||((i%2)?1:-1),cache:2,anchor,dialog,lock});
    items.add(target);
   }
  };
  // The text and the object it describes come to a stop separately. A plus
  // animates inside its fixed hit area. The model, not its pin coordinates,
  // carries the five anchors.
  add("heading","#cut-title",1);
  add("pin",".map-surface .pin>span",0,1,map);
  add("photo",".map-surface>.layer .art-object",1,1,map);
  add("digit",".cut-text .num",-1);
  add("label",".cut-text li h3",1);
  add("copy",".cut-text li p,.cut-text dt,.cut-text dd",-1,2);
  add("stamp",".callout",0);
  add("legend",".callout>span:not(.layer)",0,1);
  add("etch",".engraving .torn .art-object,.engraving .hand .art-object,.engraving .compass .art-object",0);
  add("grain",".ring-crop img",1);
  add("heading","#plot-title",-1);
  add("mark","#plot-checks .icon",0);
  add("label","#plot-checks h3",1);
  add("copy","#plot-checks p",-1,2);
  add("legend",".rings figcaption",-1);
  add("grain",".leaf-edge img",-1);
  add("control",".poster .honey",-1);
  add("label",".project-name",-1);
  add("legend",".project-specs>span:not(.sum)",0,1);
  add("proof",".project-specs>.sum",1,2);
  // Main image masks, poster lines, compass, waves, room arcs and the
  // workshop are independently driven by drawing.ts and workshop.ts.
  if(!fromStage){
   add("heading","#service-title,#cost-title,#process-title",0);
   add("rule","#jobs>div",1,2);
   add("label","#jobs h3,#pieces h3,#steps h3,#estimate h3",-1);
   add("copy","#jobs p,#jobs small,#pieces p,#pieces small,#steps p",1,1);
   add("field",".project-select",1,1);
   add("proof",".sum-copy",1,1);
   add("detail",".bill li,.bill p",0,1);
   add("sill",".beam-clip .art-object",1);
  }
  add("heading","#solution-title",-1);
  add("copy","#solutions .lead",1);
  add("wall",".floor-plan .walls",0);
  add("deck",".floor-plan path:first-child",0);
  add("legend",".floor-plan text",0,2);
  add("label","#comparisons h3",1);
  add("copy","#comparisons p:not(.disclosure)",-1,2);
  add("label","#reviews-title",-1);
  add("quote","#remarks blockquote",0);
  add("legend","#remarks figcaption",0,2);
  add("heading","#faq-title",1);
  add("line","#questions details",1);
  add("detail","#questions summary",1,2);
  add("copy","#questions p",-1,1);
  add("heading","#request-title",-1,0,signup);
  add("field",".request-start label,.request-fields>label,.request-fields>div,.request-fields button.send",0,0,signup);
  add("legend",".request-fields>.optional,.request-fields>small",-1,2,signup);
  add("heading","#contacts-title",-1);
  add("copy","#contacts p:not(.disclosure)",1,1);
  add("photo","[data-layer=evening] picture",0,1);
  add("sill","[data-layer=porch] img",1);
  add("stamp","footer .mark",1);
  add("control","footer nav a",0);
  add("legend","footer .width>p",-1,2);
  add("seam","#reviews,#faq,#inquiry,#solutions"+(!fromStage?",#services":""),0);
  // The reading axis inside a dialog is its own scrollTop, not the obscured
  // document's. Avoid hidden records and never give hidden inputs a pose.
  if(current){
   add("label","dialog[open] h2,dialog[open] h3",1);
   add("photo","dialog[open] .art-scene .house .art-object,dialog[open] .views[open] .layer img",1);
   add("copy","dialog[open] p,dialog[open] small,dialog[open] label",-1);
   add("control","dialog[open] a,dialog[open] button:not(.close)",0);
  }
  const ordinary=fromStage?":not(#construction *)":"";
  add("control",":is(main,footer) :is(.more,.underline,.solid,summary)"+ordinary,0,2);
  add("legend","main .disclosure:not(#opening *)"+ordinary,-1,1);
  all=ready;
  for(const item of ready)item.target.dataset.cue=item.axis;
 }
 function draw(item:Item,scroll:number,h:number,max:number,active:Element|null,mapHeld:boolean){
  const {target,axis,offset,sign}=item;
  // Arrive before the text reaches the reader's central band. Last rows still
  // have a hold at the document end. Long paragraphs exit only by their tail.
  const entrance=Math.min(max-Math.min(16,h*.025),item.top+Math.min(item.height*.19,h*.095)-h*(.60-offset));
  const start=Math.max(0,entrance-h*(axis==="heading"||axis==="quote"?.385:.297));
  const end=item.top+item.height;
  const entry=entrance<=start?0:curve((entrance-scroll)/(entrance-start));
  const exit=curve((scroll-end+h*.223)/(h*.222));
  const textLock=active&&active!==document.body&&(target===active||target.contains(active)||item.anchor?.contains(active)||item.lock?.contains(active));
  const reading=!!textLock||!!(item.lock?.id==="map-surface"&&mapHeld);
  const a=reading?0:entry,b=reading?0:exit;
  const cache= a-b;
  if(cache===item.cache)return;
  item.cache=cache;
  const style=target.style,u=ratio(),v=sign*u;
  const pos=(x:number,y:number)=>{
   // A narrow line against a crop edge resolves into a vertical offset:
   // no spill outside an illustration, neighbouring track or text column.
   const dx=Math.min(item.maxX,Math.max(item.minX,x));
   const dy=y+(x-dx)*.44;
   style.translate=!dx&&!dy?"none":px(dx)+" "+px(dy);
  };
  const density=(value:number)=>{style.opacity=scalar(value)};
  switch(axis){
   case "heading":pos(v*(29*a-12*b),u*(5*a-3*b));density(1-.24*a-.09*b);break;
   case "quote":pos(v*(24*a-9*b),u*sign*7*a);density(1-.235*a-.15*b);break;
   case "label":pos(v*(14*a-5*b),0);density(1-.18*a-.07*b);break;
   case "legend":pos(v*(6*a-3*b),u*(7*a-3*b));density(1-.07*a);break;
   case "copy":pos(v*(9*a-5*b),u*(3*a-3*b));density(1-.16*a-.06*b);break;
   case "digit":pos(v*(17*a-4*b),0);density(1-.23*a);break;
   case "detail":pos(v*(9*a-3*b),0);density(1-.17*a);break;
   case "proof":pos(-10*u*a,3*u*b);break;
   case "control":pos(v*6*a,0);density(1-.09*a-.045*b);break;
   case "field":pos(0,u*(7*a-2*b));density(1-.11*a);break;
   case "stamp":pos(0,u*(14*a-6*b));break;
   case "sill":pos(u*(9*a-4*b),0);density(1-.19*a);break;
   case "pin":style.scale=scalar(1-.28*a-.105*b);density(1-.32*a);break;
   case "mark":pos(v*6*a,0);style.scale=scalar(1-.19*a-.05*b);break;
   case "grain":density(1-.28*a-.13*b);break;
   case "etch":density(1-.33*a-.125*b);break;
   case "photo":density(1-.24*a-.13*b);break;
   case "wall":style.strokeDasharray="1";style.strokeDashoffset=scalar(.39*a+.085*b);break;
   case "deck":density(1-.51*a-.12*b);break;
   case "rule":style.opacity=scalar(1-.12*a-.04*b);break;
   case "line":style.setProperty("--stroke",scalar(1-.62*a-.17*b));break;
   case "seam":style.setProperty("--seam",scalar(a*.86));break;
  }
 }
 const map=by("map-surface");
 function render(){
  frame=0;
  if(signal.aborted||document.hidden)return;
  if(dirty)measure();
  const active=document.activeElement, y=scrollY, held=!!map.querySelector('[aria-expanded="true"]');
  const dialogHeight=current?.clientHeight??0;
  const dialogRange=current?current.scrollHeight-dialogHeight:0, local=current?.scrollTop??0;
  if(hold){
   const value=curve((y-top)/(paperHeight*.39))*curve((top+paperHeight-y)/(paperHeight*.23));
   if(value!==fold){fold=value;track.style.setProperty("--fold",scalar(value))}
  }
  for(const item of all){
   if(item.dialog)draw(item,local,dialogHeight,dialogRange,active,held);
   else draw(item,y,page,range,active,held);
  }
 }
 function update(){if(!frame&&!signal.aborted)frame=requestAnimationFrame(render)}
 function register(){dirty=true;update()}
 const ro=new ResizeObserver(register);
 blocks.forEach(el=>ro.observe(el));
 const mo=new MutationObserver(register);
 // Observe only structural changes. In particular, never watch style or
 // aria-expanded, which are written by the independent motion controllers.
 for(const node of typed("#construction,#inquiry,#project-dialog,.handover,#solutions,#cutaway,#reviews,#faq"))
  mo.observe(node,{childList:true,subtree:true});
 window.addEventListener("scroll",update,passive);
 window.addEventListener("resize",register,passive);
 window.addEventListener("bath-more",register,passive);
 document.addEventListener("toggle",register,{signal,capture:true});
 document.addEventListener("scroll",update,{...passive,capture:true});
 document.addEventListener("focusin",update,{signal});
 document.addEventListener("focusout",update,{signal});
 document.addEventListener("visibilitychange",update,{signal});
 if(fine){
  // Pointer-transparent art (the sprig overlaps a CTA) must remain
  // pointer-transparent, even as the grain responds inside its own crop.
  const parts=typed(".beam-clip .post,.leaf-edge,.poster h2");
  let x=-1,y=-1,near=0;
  function paint(){
   near=0;
   for(const node of parts){
    const r=position(node);
    node.toggleAttribute("data-near",x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom);
   }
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
