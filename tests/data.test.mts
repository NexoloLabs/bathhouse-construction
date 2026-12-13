import test from "node:test";
import assert from "node:assert/strict";
import {catalog,capacities,complete,data,money,pins,samples,groupNote,channels} from "../app/content.ts";
import {draft,nextChoice} from "../app/rules.ts";

const empty={location:"",rooms:"",question:""};
const pending={mode:"undecided",projectId:"",topic:""};
for (const [family,items] of Object.entries(samples)){
 test(family+": вместимость, порядок, границы и отдельное происхождение",()=>{
  const size=capacities[family];
  assert.equal(items.length,size);
  for(const n of [0,1,size-1,size,size+1,15]){
   const supplied=Array.from({length:n},(_,i)=>({...items[i%size],id:"record-"+i,status:"verified"}));
   const rows=complete(supplied,items,size);
   assert.equal(rows.length,Math.max(size,n));
   assert.deepEqual(rows.slice(0,n),supplied);
   assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
   assert.equal(!!groupNote(rows),n<size);
   assert.equal(rows.filter(r=>r.status==="illustrative").length,Math.max(size-n,0));
  }
 });
}
test("В смете заполнены обе колонки, данные снаружи не мутируют",()=>{
 const base={...samples.projects[0],status:"verified",included:[],separate:[]};
 const out=catalog({projects:[base]});
 assert.equal(base.included.length,0);
 assert.equal(out.projects[0].included.length,capacities.included);
 assert.equal(out.projects[0].separate.length,capacities.separate);
 assert.ok(groupNote(out.projects[0].included));
 assert.equal(out.projects.at(1).id,samples.projects[1].id);
});
test("Нельзя подменять подтверждённые записи или дублировать идентификаторы",()=>{
 const valid={...samples.plot[0],status:"verified"};
 assert.throws(()=>complete([valid,valid],samples.plot,3));
 assert.throws(()=>complete(samples.plot,samples.plot,5));
 assert.throws(()=>complete([],[],1));
 assert.throws(()=>complete([],samples.plot,0));
 assert.throws(()=>complete([{...valid,name:"  "}],samples.plot,1));
});
test("Пять отдельных центров разреза; безопасная демонстрация",()=>{
 assert.equal(pins.length,5);assert.equal(new Set(pins.map(p=>p.id)).size,5);
 for(const p of pins){assert.ok(p.x>0&&p.x<100&&p.y>0&&p.y<100&&p.body&&p.name)}
 assert.ok(channels.destinations.every(c=>c.recipient===null));
 assert.ok(Object.values(channels.display).every(v=>v===null));
});
test("Указан проект, текст и конкретные пожелания, но нет обещания цены",()=>{
 const p=data.projects[1],choice=nextChoice(pending,"catalog",p.id,"Прошу смету.");
 const result=draft(choice,{...empty,rooms:"  кухня  "},data.projects);
 for(const word of [p.name,p.kind,money(p.price),"не оферта","Прошу смету.","кухня"])assert.ok(result.includes(word));
 assert.ok(!result.includes("Участок:"));assert.ok(!result.includes("  кухня  "));
 assert.equal(draft(nextChoice(choice,"catalog","none"),empty,data.projects),null);
 const other=nextChoice(choice,"custom",p.id);
 assert.deepEqual(other,{mode:"custom",projectId:"",topic:""});
 const alternate=draft(other,empty,data.projects);
 assert.ok(alternate.includes("индивидуальный")&&!alternate.includes(p.name));
 assert.match(draft(pending,empty,data.projects),/Пока выбираю/);
 assert.equal(nextChoice(choice,"catalog",p.id).topic,choice.topic);
 assert.equal(nextChoice(choice,"catalog",data.projects[0].id).topic,"");
});
test("Нулевая, отсутствующая или отрицательная стоимость не является обещанием",()=>{
 for(const price of [null,0,-1,NaN,Infinity]){
  assert.equal(money(price),"По запросу");
  const x={...data.projects[0],price};
  assert.ok(!draft(nextChoice(pending,"catalog",x.id),empty,[x]).includes("₽"));
 }
});

