/** The source of all renderable examples. No company credentials or public destinations. */
export type Origin="verified"|"illustrative";
export type Item={id:string; status:Origin; name:string};
export type TextRow=Item&{body:string};
export type Variant=TextRow&{art: "stud"|"module"|"beam"|"log"};
export type PlanStyle="direct"|"pod"|"lounge"|"vestibule";
export type Project=Item&{
  choose:string; kind:string; bath:string; exit:string; price:number|null;
  plan:PlanStyle; art:string; rooms:string; extraViews:string[];
  included:TextRow[]; separate:TextRow[];
}
export type Solution=Item&{project:string; body:string};
export type Data={projects:Project[]; plot:TextRow[]; work:TextRow[]; variants:Variant[]; process:TextRow[]; solutions:Solution[]; reviews:TextRow[]; faq:TextRow[]};
export const capacities={projects:4, plot:5, work:3, variants:4, process:5, solutions:2, reviews:2, faq:5, included:4, separate:3, views:1};
export const signature={
 name:"Первый пар", temporary:true, tagline:"Проектирование и строительство бань",
 title:"Строим бани под ключ", intro:"Выберите готовую планировку или предложите свою",
 sampleNumber:"01", projectTitle:"Бани с разной планировкой", note:"План участка", count:"5",
 metadata:{title:"Строительство бань под ключ | Планировки и состав работ",description:"Сравните планировки бань, посмотрите разрез и подготовьте вопросы о проекте и составе работ."}
};
export const nav=[
 ["cutaway","Устройство"],["plot","Участок"],["projects","Проекты"],["services","Услуги"],["estimate","Стоимость"],["process","Этапы"],["solutions","Планировки"],["reviews","Отзывы"],["faq","Вопросы"],["inquiry","Запрос"],["contacts","Контакты"]
] as const;
export type LinkId=typeof nav[number][0];
export const quick:LinkId[]=["cutaway","projects","estimate","process","contacts"];
export const footer:LinkId[]=["projects","estimate","faq","contacts"];
export const notices={
 demo:"Данные приведены для демонстрации и не подтверждены организацией.",
 photo:"Иллюстрации, не фотографии выполненных работ.",
 price:"Демонстрационная сумма. Не оферта.",
 review:"Пример отзыва, текст вымышлен.",
 scheme:"Условная схема, не рабочий чертёж.",
 end:"Примеры проектов и цен не являются предложением подрядчика.",
 contact:"Демонстрация. Сообщения не отправляются.",
 lead:"Пример проекта. Изображение и название условные.",
 mark:"Демонстрационный сайт"
};
export const channels={
 display:{phone:null,address:null,hours:null},
 destinations:[{id:"telegram",name:"Telegram",recipient:null},{id:"max",name:"MAX",recipient:null},{id:"whatsapp",name:"WhatsApp",recipient:null}]
} as const;
export const pins=[
 {id:"entry",name:"Предбанник",x:26.3,y:68,body:"Здесь оставляют верхнюю одежду перед входом в комнату отдыха."},
 {id:"heater",name:"Печь",x:37.5,y:41.7,body:"В этом примере печь стоит у стены парной. Модель и монтаж уточняют отдельно."},
 {id:"steam",name:"Парная",x:19.1,y:39.7,body:"Полок идёт вдоль стены парной. Вход в парную расположен со стороны моечной."},
 {id:"wash",name:"Моечная",x:53.2,y:49.4,body:"Моечная отделена от парной. Отсюда есть прямой выход на террасу."},
 {id:"deck",name:"Терраса",x:71.8,y:64.5,body:"На террасу можно выйти и из моечной, и из комнаты отдыха."}
];
export const reasons=[
 ["Где переодеться","У входа есть предбанник. Куртки и обувь остаются у двери."],
 ["Как разделены парная и мойка","Душ рядом с парной, но за перегородкой. У полока остаётся сухой проход."],
 ["Как выйти на террасу","Из моечной можно выйти сразу на настил или пройти через комнату отдыха."]
] as const;
const rows=(items:[string,string,string][]):TextRow[]=>items.map(([id,name,body])=>({id,name,body,status:"illustrative"}));
const included=()=>rows([
 ["shell","Коробка","Стены, перекрытия и кровля."],["lining","Отделка","Внутренняя обшивка и полы."],
 ["stove","Печь с дымоходом","Состав оборудования уточняют по проекту."],["assembly","Сборка","Сборка комплекта на участке."]
]);
const separate=()=>rows([
 ["foundation","Основание","Какой фундамент подходит для участка?"],["delivery","Доставка","Понадобятся ли кран и отдельная разгрузка?"],["utilities","Внешние сети","Кто подведёт воду и электричество?"]
]);
const project=(id:string,name:string,choose:string,kind:string,bath:string,exit:string,price:number,plan:PlanStyle,rooms:string,art:string):Project=>({
 id,name,choose,status:"illustrative",kind,bath,exit,price,plan,rooms,art,extraViews:[],included:included(),separate:separate()
});
export const samples:Data={
 projects:[
  project("olha","Ольха","Ольху","Каркасная","Отдельная моечная","На террасу из моечной",1540000,"direct","Предбанник рядом с основным входом в комнату отдыха. Из моечной можно пройти в парную или выйти прямо на террасу.","house"),
  project("ples","Плёс","Плёс","Модульная","Мойка в парной","На крыльцо",1280000,"pod","Общая зона мойки и парения, раздевалка и компактное крыльцо.","pod"),
  project("lipa","Липа","Липу","Из бруса","Отдельная моечная","Через комнату отдыха",1870000,"lounge","У входа с террасы раздевалка, за ней комната отдыха. Дальше моечная и отдельная парная.","timber"),
  project("roscha","Роща","Рощу","Из бревна","Отдельная моечная","Через тамбур",2240000,"vestibule","Парная, мойка и комната отдыха. Выход на улицу защищён от прямого сквозняка отдельным тамбуром.","roundlog")
 ],
 plot:rows([
  ["location","Место для бани","Наметьте место постройки и отметьте, что уже есть на участке."],
  ["access","Подъезд","Укажите ширину ворот и место для разгрузки."],
  ["water","Отвод воды","Покажите, где проходит канализация или планируется слив."],
  ["power","Электричество","Отметьте ближайшую точку подключения."],
  ["outdoor","Выход на террасу","Решите, куда хотите выходить после парной."]
 ]),
 work:rows([
  ["design","Проектирование","Можно начать с готового плана или эскиза от руки. Сначала определяют комнаты и выходы."],
  ["make","Изготовление","По плану готовят детали для сборки или собирают модуль в мастерской."],
  ["install","Сборка на участке","Последовательность работ зависит от основания, подъезда и выбранного исполнения."]
 ]),
 variants:[
  {id:"frame",name:"Каркас",body:"Стойки образуют основу стены. Отдельно выбирают утепление и обшивку.",art:"stud",status:"illustrative"},
  {id:"module",name:"Готовый модуль",body:"Баню привозят в сборе. Это способ поставки, а не порода дерева.",art:"module",status:"illustrative"},
  {id:"square",name:"Брус",body:"В стене виден ровный профиль древесины. Уточните, как оформят стыки.",art:"beam",status:"illustrative"},
  {id:"rounded",name:"Бревно",body:"Округлый рельеф остаётся на виду. Обсудите отделку углов и проёмов.",art:"log",status:"illustrative"}
 ],
 process:rows([
  ["land","Участок","Вы показываете место для постройки, въезд и точки подключения."],
  ["sketch","План","Проектировщик отмечает перегородки, двери и место печи."],
  ["shop","Изготовление","Мастерская готовит комплект по согласованному плану."],
  ["site","Сборка","Бригада собирает баню или устанавливает готовый модуль."],
  ["accept","Приёмка","Вы сверяете выполненные работы и оборудование с договором."]
 ]),
 solutions:[
  {id:"terrace",project:"olha",name:"Прямо на террасу",body:"Из моечной есть отдельная дверь на террасу. Предбанник рядом с основным входом.",status:"illustrative"},
  {id:"through",project:"lipa",name:"Через комнату отдыха",body:"Из моечной идут через комнату отдыха к единственному выходу. Раздевалка сразу у входа.",status:"illustrative"}
 ],
 reviews:rows([
  ["walk","Планировка","Из моечной можно выйти на террасу, не проходя мимо стола"],
  ["haul","Смета","При сравнении смет мы отдельно спросили про доставку и кран"]
 ]),
 faq:rows([
  ["changes","Можно ли изменить план?","Назовите комнаты, которые нужны, и отметьте, где удобнее сделать вход. Попросите показать, как изменения повлияют на стоимость."],
  ["narrow","Что делать, если въезд узкий?","Опишите подъезд и ширину ворот. Спросите, пройдёт ли готовый модуль или лучше собрать баню на участке."],
  ["amount","Что входит в указанную сумму?","В этом примере учтены коробка, отделка, печь с дымоходом и сборка. Состав конкретного предложения указывают в смете."],
  ["connect","Кто подключает воду и электричество?","Уточните границу работ: кто подводит сети к бане, а кто отвечает за разводку внутри."],
  ["terms","Какие сроки и гарантия?","Их фиксируют в договоре. Попросите указать даты этапов и условия гарантии на работы и оборудование по отдельности."]
 ])
};

export function complete<T extends Item>(real:T[],fixtures:T[],capacity:number):T[]{
 if(!Number.isInteger(capacity)||capacity<=0)throw new Error("Неверная вместимость");
 const keys=new Set(real.map(x=>x.id));
 if(keys.size!==real.length||real.some(x=>x.status!=="verified"||!x.name.trim()))throw new Error("Проверьте подтверждённые записи");
 const valid=fixtures.filter(x=>x.status==="illustrative"&&!keys.has(x.id));
 const out=[...real,...valid.slice(0,Math.max(0,capacity-real.length))];
 if(out.length<capacity||new Set(out.map(x=>x.id)).size!==out.length)throw new Error("Не хватает разных подписанных примеров");
 return out;
}
export function catalog(verified:Partial<Data>):Data{
 const result={} as Data;
 function fill<K extends keyof Data>(key:K){
  const base=(verified[key]??[]) as Data[K][number][];
  result[key]=complete(base,samples[key] as Data[K][number][],capacities[key]) as Data[K];
 }
 (Object.keys(samples) as (keyof Data)[]).forEach(fill);
 result.projects=result.projects.map(p=>{
  const fallback=samples.projects.find(e=>e.plan===p.plan)??samples.projects[0];
  const set=(k:"included"|"separate")=>complete(p[k].filter(row=>row.status==="verified"),p.status==="illustrative"?p[k]:fallback[k],capacities[k]);
  return {...p,included:set("included"),separate:set("separate")};
 });
 return result;
}
export const money=(price:number|null)=>price!=null&&price>0&&Number.isFinite(price)?new Intl.NumberFormat("ru-RU").format(price)+"\u00a0₽":"По запросу";
export const isExample=(row:Item)=>row.status==="illustrative";
export const groupNote=(items:Item[])=>items.some(isExample)?notices.demo:"";
export const projectLabel=(p:Pick<Project,"name">)=>"«"+p.name+"»";
export const projectCTA=(p:Project)=>"Выбрать «"+(p.choose||p.name)+"»";
export const artFor=(plan:PlanStyle)=>({direct:"house",pod:"pod",lounge:"timber",vestibule:"roundlog"})[plan];
export const data=catalog({});

