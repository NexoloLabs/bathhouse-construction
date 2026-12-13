import type {Project} from "./content.ts";
import {isExample,money,projectLabel} from "./content.ts";
export type Mode="catalog"|"custom"|"undecided";
export type Choice={mode:Mode;projectId:string;topic:string};
export type Answers={location:string;rooms:string;question:string};
export type Summary=Pick<Project,"id"|"status"|"name"|"price"|"kind"|"bath"|"exit">;

export function nextChoice(old:Choice,mode:Mode,projectId="",topic=""):Choice{
 const id=mode==="catalog"?projectId:"";
 return {mode,projectId:id,topic:topic||(old.mode===mode&&id===old.projectId?old.topic:"")};
}
export function draft(choice:Choice, answers:Answers, projects:Summary[]){
 const p=choice.mode==="catalog"?projects.find(row=>row.id===choice.projectId):undefined;
 if(choice.mode==="catalog"&&!p)return null;
 const lines=["Здравствуйте! Хочу обсудить строительство бани."];
 if(p){
  lines.push((isExample(p)?"За ориентир беру демонстрационный проект ":"Меня интересует проект ")+projectLabel(p)+".", [p.kind,p.bath.toLowerCase(),p.exit.toLowerCase()].join(", ")+".");
  if(p.price&&Number.isFinite(p.price)&&p.price>0)lines.push((isExample(p)?"Сумма в примере, не оферта: ":"Указанная сумма: ")+money(p.price)+".");
 } else lines.push(choice.mode==="custom"?"Есть свой эскиз. Хочу обсудить индивидуальный проект.":"Пока выбираю планировку. Помогите сравнить варианты.");
 if(choice.topic.trim())lines.push(choice.topic.trim());
 for(const key of ["location","rooms","question"] as const){
  const value=answers[key].trim();
  if(value)lines.push(({location:"Участок",rooms:"Пожелания к комнатам",question:"Мой вопрос"}[key])+": "+value);
 }
 return lines.join("\n");
}
