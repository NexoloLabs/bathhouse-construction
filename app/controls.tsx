"use client";

import { Children, useEffect, useRef, useState, type ReactNode, type FormEvent, type CSSProperties } from "react";
import { channels, isExample, money, notices, pins, projectLabel, type Project } from "./content";
import {ZoneLight} from "./zone-light";
import { draft, nextChoice, type Mode, type Choice, type Summary, type Answers } from "./rules";

type Kids={children:ReactNode};
const idOf=(id:string)=>document.getElementById(id);
function openDialog(id:string){
 const box=idOf(id);
 if(box instanceof HTMLDialogElement&&!box.open){box.showModal();box.scrollTop=0;}
}
function closeDialog(el:HTMLElement){el.closest("dialog")?.close()}
const diag="project-dialog";
export function Dialog({id,title,children,classes=""}:Kids&{id:string;title:string;classes?:string}){
 return <dialog id={id} className={classes} aria-label={title} onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close()}}>
  <div className="dialog-page">
   <div className="close-slot"><button type="button" className="close" aria-label="Закрыть" onClick={e=>closeDialog(e.currentTarget)}><span aria-hidden="true"/></button></div>
   {children}
  </div>
 </dialog>;
}
export function Menu({children,icon}:Kids&{icon:ReactNode}){
 return <><button type="button" className="toggle-menu" aria-label="Открыть меню" aria-haspopup="dialog" aria-controls="site-menu" onClick={()=>openDialog("site-menu")}>{icon}</button>
 <Dialog id="site-menu" classes="menu" title="Все разделы"><nav aria-label="Все разделы" onClick={e=>{if((e.target as Element).closest("a"))closeDialog(e.currentTarget)}}>{children}</nav></Dialog></>;
}
export function More({children,initial,label,step,className,id}:Kids&{initial:number;label:string;step?:number;className:string;id:string}){
 const all=Children.toArray(children);
 const [n,setN]=useState(initial);
 const pending=useRef(false);
 useEffect(()=>{
  if(!pending.current)return;
  pending.current=false;
  const item=idOf(id)?.children[n-(step??all.length)] as HTMLElement|undefined;
  if(item){item.parentElement?.dispatchEvent(new CustomEvent("bath-more",{bubbles:true,detail:{start:item}}));item.tabIndex=-1;item.focus({preventScroll:true});item.scrollIntoView({block:"nearest"})}
 },[id,n,step,all.length]);
 return <><div id={id} className={className}>{all.slice(0,n)}</div>
 {n<all.length&&<button type="button" aria-controls={id} className="more" onClick={()=>{pending.current=true;setN(n+(step??all.length))}}>{label}<i aria-hidden="true"/></button>}</>;
}
export function Points({children}:Kids){
 const [active,setActive]=useState<number|null>(null);
 const [enhanced,setEnhanced]=useState(false);
 const buttons=useRef<(HTMLButtonElement|null)[]>([]);
 useEffect(()=>{const t=requestAnimationFrame(()=>setEnhanced(true));return()=>cancelAnimationFrame(t)},[]);
 const selected=active===null?null:pins[active];
 function clear(){if(active!==null)buttons.current[active]?.focus({preventScroll:true});setActive(null)}
 return <div className="map-host" onKeyDown={e=>{if(e.key==="Escape")clear()}}>
  <div id="map-surface" className="map-surface">{children}
   <ZoneLight current={selected?.id}/>
   {enhanced&&pins.map((p,i)=><button id={"pin-"+p.id} key={p.id} ref={btn=>{buttons.current[i]=btn}} className="pin" type="button" data-layer={"pin-"+p.id} style={{left:p.x+"%",top:p.y+"%","--pin-y":p.y} as CSSProperties} aria-label={p.name} aria-expanded={active===i} aria-controls="pin-pop" onClick={()=>active===i?clear():setActive(i)}><span aria-hidden="true"/></button>)}
   <div aria-live="polite" id="pin-pop" className={"pin-pop"+(selected?" showing":"")} style={selected?{"--x":selected.x+"%","--y":selected.y+"%"}as CSSProperties:undefined}>
    {selected&&<><strong>{selected.name}</strong><p>{selected.body}</p><button className="close" type="button" aria-label="Закрыть пояснение" onClick={clear}><span aria-hidden="true"/></button></>}
   </div>
  </div>
 </div>;
}

function choose(id:string){window.dispatchEvent(new CustomEvent("bath-project",{detail:id}))}
export function Request({children,project,mode="undecided",topic="",className=""}:Kids&{project?:string;mode?:Mode;topic?:string;className?:string}){
 return <a className={className} href="#inquiry" onClick={e=>{
  closeDialog(e.currentTarget);
  if(project)choose(project);
  if(mode==="custom")choose("");
  window.dispatchEvent(new CustomEvent("bath-inquiry",{detail:{mode:project?"catalog":mode,projectId:project??"",topic}}));
 }}>{children}</a>
}
export function OpenPlan({id,name,children}:Kids&{id:string;name:string}){
 return <button type="button" aria-haspopup="dialog" aria-controls={diag} className="open-plan" onClick={()=>{
 const doc=idOf(diag);
 if(!doc)return;
 for(const section of doc.querySelectorAll<HTMLElement>("[data-plan]"))section.hidden=section.dataset.plan!==id;
 openDialog(diag);
 }}>{children}<span className="sr">Посмотреть план бани «{name}»</span></button>
}
export function Back(){return <button type="button" className="underline" onClick={e=>closeDialog(e.currentTarget)}>К проектам</button>}

export function Estimate({projects,children}:Kids&{projects:Pick<Project,"id"|"name">[]}){
 const [current,update]=useState(0);
 useEffect(()=>{
  function sync(e:Event){const i=projects.findIndex(p=>p.id===(e as CustomEvent<string>).detail);update(Math.max(0,i))}
  window.addEventListener("bath-project",sync);return()=>window.removeEventListener("bath-project",sync)
 },[projects]);
 return <div className="estimate-sheet">
  <label className="project-select">Проект<span className="choice-face"><span aria-hidden="true">{projectLabel(projects[current])}</span><select value={projects[current].id} onChange={e=>{
   const id=e.currentTarget.value;choose(id);
   window.dispatchEvent(new CustomEvent("bath-inquiry",{detail:{mode:"catalog",projectId:id,topic:""}}));
  }}>{projects.map(p=><option key={p.id} value={p.id}>{projectLabel(p)}</option>)}</select></span></label>
  <div aria-live="polite">{Children.toArray(children)[current]}</div>
 </div>
}

export function Inquiry({projects}: {projects:Summary[]}){
 const [choice,change]=useState<Choice>({mode:"undecided",projectId:"",topic:""});
 const [answers,write]=useState<Answers>({location:"",rooms:"",question:""});
 const [error,warn]=useState(false);
 const [message,setMessage]=useState("");
 const [feedback,report]=useState("");
 const select=useRef<HTMLSelectElement>(null),area=useRef<HTMLTextAreaElement>(null);
 const cache=useRef(new Map<string,string>()),key=useRef("");
 const editing=useRef(0);
 function update(data:Choice){change(data);warn(false)}
 const p=projects.find(v=>v.id===choice.projectId);
 useEffect(()=>{
  function sync(e:Event){
   const intent=(e as CustomEvent<Choice>).detail;
   if(intent.mode==="undecided"){change(old=>({...old,topic:intent.topic||old.topic}));warn(false)}
   else update(intent);
  }
  window.addEventListener("bath-inquiry",sync);return()=>window.removeEventListener("bath-inquiry",sync)
 },[]);
 function show(e:FormEvent<HTMLFormElement>){
  e.preventDefault();
  const base=draft(choice,answers,projects);
  if(!base){warn(true);select.current?.focus();return}
  key.current=base;setMessage(cache.current.get(base)??base);report("");editing.current++;
  openDialog("contact-dialog");
 }
 async function copy(){
  const content=message;if(!content.trim())return;
  const revision=++editing.current;
  try{
   if(!navigator.clipboard?.writeText)throw Error();
   await navigator.clipboard.writeText(content);
   if(revision===editing.current)report("Текст скопирован. Ничего не отправлено");
  }catch{
   if(revision!==editing.current)return;
   area.current?.focus();area.current?.select();
   report("Текст выделен. Скопируйте его вручную. Ничего не отправлено.");
  }
 }
 const modes:[Mode,string][]=[["catalog","Из каталога"],["custom","Свой проект"],["undecided","Пока выбираю"]];
 const field=(id:keyof Answers,label:string,rows:number)=><label htmlFor={"input-"+id}>{label}<textarea id={"input-"+id} value={answers[id]} onChange={e=>write({...answers,[id]:e.currentTarget.value})} rows={rows} maxLength={id==="location"?180:2000}/></label>
 return <>
  <form className="request-form" onSubmit={show} noValidate>
   <div className="request-start"><h2 id="request-title">Какую баню<br/>вы хотите?</h2>
   <fieldset><legend className="sr">Вариант проекта</legend>
   {modes.map(([id,text])=><label key={id}><input type="radio" name="path" value={id} checked={choice.mode===id} onChange={()=>{update(nextChoice(choice,id));choose("")}}/>{text}</label>)}
   </fieldset></div>
   <div className="request-fields">
    {choice.mode==="catalog"&&<div>
     <label htmlFor="inquiry-project">Проект</label>
     <span className="choice-face"><span aria-hidden="true">{p?.name||"Выберите планировку"}</span><select ref={select} id="inquiry-project" required aria-invalid={error} aria-describedby={error?"project-warning":undefined} value={choice.projectId} onChange={e=>{const id=e.currentTarget.value;update(nextChoice(choice,"catalog",id));choose(id)}}>
      <option value="">Выберите планировку</option>{projects.map(q=><option key={q.id} value={q.id}>{q.name}</option>)}
     </select></span>
     {error&&<p id="project-warning" role="alert">Выберите проект или укажите «Пока выбираю».</p>}
     {p&&<p className="selected-project">{p.kind} · {money(p.price)}{isExample(p)&&" · Пример, не оферта"}</p>}
    </div>}
    {choice.topic&&<div className="topic"><span>{choice.topic}</span><button type="button" className="close" aria-label="Убрать тему" onClick={()=>update({...choice,topic:""})}><span aria-hidden="true"/></button></div>}
    <p className="optional">Заполните только то, что уже знаете.</p>
    {field("location","Населённый пункт",1)}{field("rooms","Пожелания к комнатам",2)}{field("question","Ваш вопрос",2)}
    <button className="send" type="submit">Составить запрос<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M3 15 15 3H5M15 3v10"/></svg></button>
    <small>Без регистрации и отправки. Текст можно изменить.</small>
   </div>
  </form>
  <Dialog id="contact-dialog" title="Как удобнее связаться?" classes="contact-dialog">
   <h2>Как удобнее связаться?</h2><p>{notices.contact} Выбор канала копирует текст, не открывая чат.</p>
   <label htmlFor="message">Текст сообщения</label><textarea ref={area} id="message" rows={7} value={message} onChange={e=>{editing.current++;report("");cache.current.set(key.current,e.target.value);setMessage(e.target.value)}}/>
   <div className="channels">{channels.destinations.map(c=><button type="button" key={c.id} onClick={copy} disabled={!message.trim()}>{c.name}<small>Демо · Скопировать</small></button>)}</div>
   <button type="button" className="copy" disabled={!message.trim()} onClick={copy}><i aria-hidden="true"/>Скопировать</button>
   <p role="status">{message.trim()?feedback:"Добавьте текст для копирования."}</p>
   <button type="button" className="underline" onClick={e=>closeDialog(e.currentTarget)}>К запросу</button>
  </Dialog>
 </>
}
