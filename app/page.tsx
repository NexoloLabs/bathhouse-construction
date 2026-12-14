import {Daylight} from "./daylight";
import {ReadyScreen} from "./roof";
import {Art, Mark, Icon, Scene, FloorPlan} from "./art";
import {
  data, samples, signature, nav, quick, notices, capacities as C, footer, pins, reasons, channels,
  projectLabel, projectCTA, money, groupNote, isExample, type Project, type Item, type LinkId
} from "./content";
import {Menu, Request, More, Points, Dialog, Back, OpenPlan, Estimate, Inquiry} from "./controls";

function Collection(props: Parameters<typeof More>[0]){
 // Static records stay in the server tree; hydrate the control only when there is more to reveal.
 if(Array.isArray(props.children)&&props.children.length<=props.initial){
   return <div id={props.id} className={props.className}>{props.children}</div>
 }
 return <More {...props}/>;
}
function Note({text,items=[]}:{text?:string;items?:Item[]}){
 const line=text??groupNote(items);
 return line?<p className="disclosure">{line}</p>:null;
}
function Links({items}:{items:LinkId[]}){
 return items.map(id=><a key={id} href={"#"+id}>{nav.find(([k])=>k===id)?.[1]}</a>);
}
function Opening({p}:{p:Project}){
 return <section id="opening" tabIndex={-1} aria-labelledby="main-title">
  <Scene hero p={p} slug="opening"/>
  <header id="masthead">
   <div className="menu-side">
    <Menu icon={<Icon name="menu"/>}><Links items={nav.map(([k])=>k)}/></Menu>
    <nav className="quick" aria-label="Быстрые ссылки"><Links items={quick}/></nav>
   </div>
   <Mark/>
   <Request className="own" mode="custom"><Icon name="edit"/><span>Свой проект</span></Request>
  </header>
  <div className="offer">
   <h1 id="main-title"><Art art="title" id="title" alt={signature.title} eager sizes="(max-width:760px) 85vw, 46vw"/></h1>
   <p>{signature.intro}</p>
   <a className="honey" href="#projects"><Icon name="play"/>Выбрать проект</a>
  </div>
  <button type="button" className="light-pause" aria-label="Пауза движения на первом экране" aria-pressed="false" hidden><span aria-hidden="true"/></button>
  <div className="index">
   <Art art="index" eager id="index" alt={signature.sampleNumber} sizes="(max-width:760px) 64px, 10vw"/>
   <span>Проект {projectLabel(p)}</span>
  </div>
  <Note text={isExample(p)?notices.lead:notices.mark}/>
 </section>
}

function Cutaway({p}:{p:Project}){
 return <section id="cutaway" aria-labelledby="cut-title">
  <div className="cut">
   <h2 id="cut-title">Как устроена<br/>{projectLabel(p)}</h2>
   <Points><span className="model-shade" data-layer="model-shade"/><Art art="model" id="model" alt="Разрез деревянной бани с печью, полоком, отдельной моечной и террасой" sizes="(max-width:760px) 96vw, 54vw"/></Points>
   <div className="cut-text">
    <ol>{reasons.map(([title,text],i)=><li key={title}>
     <span className="num" aria-hidden="true">0{i+1}</span><div><h3>{title}</h3><p>{text}</p></div>
    </li>)}</ol>
    <details id="pin-descriptions"><summary>Все пояснения к разрезу<i aria-hidden="true"/></summary>
      <dl>{pins.map(p=><div key={p.id}><dt>{p.name}</dt><dd>{p.body}</dd></div>)}</dl>
    </details>
    <Note text={notices.scheme+" "+notices.demo}/>
   </div>
   <aside className="callout" data-layer="bridge"><span>На плане</span><Art art="five" id="zone-count" alt={signature.count} sizes="90px"/><span>зон бани</span></aside>
  </div>
  <div className="cut-edge">
   <svg viewBox="0 0 596 57" preserveAspectRatio="none" aria-hidden="true" data-layer="wave"><path d="M0 10 C75 -18 98 32 165 49 C238 69 268 13 330 4 S479 57 596 22 L596 57H0Z"/></svg>
  </div>

 </section>
}
function Plot(){
 return <section id="plot" aria-labelledby="plot-title">
  <div className="plot-paper">
   <div className="engraving" data-group="drafting">
    <span className="torn"><Art art="slip" id="slip" sizes="(max-width:760px) 35vw, 25vw"/><Art art="note" id="note" alt={signature.note} sizes="(max-width:760px) 22vw, 14vw"/></span>
    <svg viewBox="0 0 320 232" className="arc" data-layer="arc" aria-hidden="true"><path pathLength="1" d="M222 221C184 228 162 215 174 205C193 189 274 177 284 196C293 209 248 219 222 221Z" fill="none" stroke="currentColor" strokeWidth="1.25"/></svg>
    <Art art="compass" className="compass" id="compass" sizes="(max-width:760px) 24vw, 13vw"/>
    <Art art="hand" className="hand" id="hand" sizes="(max-width:760px) 54vw, 28vw"/>
   </div>
   <div className="plot-list">
    <h2 id="plot-title">Что проверить на участке</h2>
    <Collection id="plot-checks" initial={C.plot} className="plot-checks" label="Ещё вопросы об участке">
     {data.plot.map(q=><div key={q.id} data-record={q.id}><Icon name={q.id==="location"?"plan":q.id}/><div>
      <h3>{q.name}</h3><p>{q.body}{isExample(q)&&data.plot.some(x=>!isExample(x))&&" (пример)"}</p></div>
     </div>)}
    </Collection>
   </div>
   <figure className="rings"><span className="ring-crop"><Art art="tree" id="rings" sizes="(max-width:760px) 48vw, 29vw"/></span><figcaption>Древесина<br/>для бани</figcaption></figure>
  </div>
  <Note items={data.plot}/>

 </section>
}

function ProjectCard({p}:{p:Project}){
 return <article className="project-card" data-record={p.id}>
  <OpenPlan id={p.id} name={p.name}>
   <Scene p={p} slug={"project-"+p.id}/>
   <span className="project-text"><span className="project-name">{p.name}</span>
    <span className="project-specs">
     <span><Icon name="wall"/>{p.kind}</span><span><Icon name="wash"/>{p.bath}</span><span><Icon name="outdoor"/>{p.exit}</span>
     <span className="sum"><span>{money(p.price)}</span><small>{isExample(p)?"Пример суммы":"Стоимость"}</small></span>
    </span>
   </span>
  </OpenPlan>
 </article>
}
function Projects(){
 return <section id="projects" aria-labelledby="project-title">
  <div className="width catalog">
   <div className="poster">
    <h2 id="project-title"><Art art="poster" id="poster" alt={signature.projectTitle} sizes="(max-width:760px) 50vw, 22vw"/></h2>
    <Request className="honey" mode="custom"><Icon name="plan"/>По своему эскизу</Request>
   </div>
   <Collection label="Ещё проекты" id="project-grid" initial={C.projects} step={3} className="project-grid">{data.projects.map(p=><ProjectCard p={p} key={p.id}/>)}</Collection>
   <Note text={data.projects.some(isExample)?notices.photo+" "+notices.demo+" Суммы в примерах не являются офертой.":undefined}/>
  </div>
  <Dialog id="project-dialog" title="План бани" classes="project-dialog">
   {data.projects.map(p=><article key={p.id} data-plan={p.id} hidden>
    <h2>План бани {projectLabel(p)}</h2>
    <div className="dialog-art"><Scene p={p} slug={"details-"+p.id}/><FloorPlan p={p} id={"drawing-"+p.id}/></div>
    {p.extraViews.length>0&&<details className="views"><summary>Ещё виды<i aria-hidden="true"/></summary>
    {p.extraViews.map((art,i)=><Art key={art+i} id={p.id+"-view-"+i} art={art} alt={"Вид "+(i+2)+" бани "+projectLabel(p)}/>)}</details>}
    <div className="plan-copy"><div><h3>Помещения</h3><p>{p.rooms}</p><small>{notices.scheme}</small></div>
    <div><h3>{isExample(p)?"Пример: ":""}{money(p.price)}</h3><p>{p.included.map(q=>q.name+(isExample(q)&&!isExample(p)?" (пример)":"")).join(", ")}.</p><p>Уточнить отдельно: {p.separate.map(q=>q.name.toLowerCase()+(isExample(q)&&!isExample(p)?" (пример)":"")).join(", ")}.</p></div></div>
    <Note items={[p,...p.included,...p.separate]} text={isExample(p)?notices.photo+" "+notices.price+" "+notices.demo:undefined}/>
    <div className="plan-actions"><Request className="solid" project={p.id}>{projectCTA(p)}</Request><Back/></div>
   </article>)}
  </Dialog>
 </section>
}

function Services(){
 return <section id="services" aria-labelledby="service-title" className="light">
  <div className="width">
   <h2 id="service-title">Что можно заказать</h2>
   <div className="service-grid">
    <div><Collection label="Все услуги" className="jobs" initial={C.work} id="jobs">
    {data.work.map(r=><div data-record={r.id} key={r.id}>
     <h3>{r.name}</h3><p>{r.body}</p>{isExample(r)&&data.work.some(x=>!isExample(x))&&<small>Пример услуги</small>}
    </div>)}</Collection></div>
    <div><Collection label="Все варианты" className="pieces" initial={C.variants} id="pieces">
    {data.variants.map(r=><article key={r.id} data-record={r.id}>
      <Art art={r.art} id={"sample-"+r.id} sizes="(max-width:760px) 105px, 15vw"/>
      <h3>{r.name}</h3><p>{r.body}</p>
      {isExample(r)&&data.variants.some(x=>!isExample(x))&&<small>Пример</small>}
      <Request className="underline" topic={"Интересует вариант «"+r.name+"». Расскажите о комплектации."}>Уточнить вариант</Request>
    </article>)}</Collection></div>
   </div>
   <Note items={[...data.work,...data.variants]}/>
  </div>
 </section>
}
function Costs(){
 return <section id="estimate" aria-labelledby="cost-title" className="light">
  <div className="width">
   <h2 id="cost-title">Что входит в стоимость</h2>
   <Estimate projects={data.projects.map(({id,name})=>({id,name}))}>
   {data.projects.map(p=><div key={p.id} data-record={p.id}>
    <div className="sum-copy"><strong className={p.price&&p.price>=10000000?"extended":undefined}>{money(p.price)}</strong>{isExample(p)&&<small>{notices.price}</small>}</div>
    <div className="bill">{([["Входит в сумму",p.included,C.included],["Уточнить отдельно",p.separate,C.separate]] as const).map(([title,items,count])=><div key={title}>
     <h3>{title}</h3><ul>{items.slice(0,count).map(q=><li data-record={q.id} key={q.id}>{q.name}{isExample(q)&&!isExample(p)&&" (пример)"}</li>)}</ul>
    </div>)}</div>
    <details className="bill-full"><summary>Полный состав<i aria-hidden="true"/></summary>
     <div className="bill">{[p.included,p.separate].map((rows,index)=><div key={index}><h3>{index===0?"Что учтено":"Что спросить"}</h3>
      {rows.map(q=><p key={q.id}><b>{q.name}{isExample(q)&&!isExample(p)&&" (пример)"}.</b> {q.body}</p>)}</div>)}</div>
    </details>
    <Request className="solid" project={p.id} topic={"Пришлите, пожалуйста, разбивку по работам. Что войдёт в стоимость? Отдельно интересуют: "+p.separate.map(q=>q.name.toLowerCase()+(isExample(q)&&!isExample(p)?" (пример)":"")).join(", ")+"."}>Запросить разбивку<Icon name="arrow"/></Request>
    <Note items={[p,...p.included,...p.separate]}/>
   </div>)}
   </Estimate>
  </div>
 </section>
}
function Process(){
 return <section id="process" aria-labelledby="process-title">
  <div className="width">
   <h2 id="process-title">От эскиза<br/>до приёмки</h2>
   <span className="beam-clip"><Art id="frame" art="post" className="post" sizes="(max-width:760px) 174px, 19vw"/></span>
   <Collection label="Все этапы" id="steps" initial={C.process} className="steps">
    {data.process.map((s,i)=><div key={s.id} data-record={s.id}>
     <span className="step-num" aria-hidden="true">{String(i+1).padStart(2,"0")}</span>
     <div><h3>{s.name}</h3><p>{s.body}{isExample(s)&&data.process.some(x=>!isExample(x))&&" (пример)"}</p></div>
    </div>)}
   </Collection>
   <Request className="underline" topic="Какие сроки можно зафиксировать для каждого этапа?">Уточнить сроки<Icon name="arrow"/></Request>
   <Note items={data.process}/>
  </div>
 </section>
}
function Solutions(){
 return <section id="solutions" className="light" aria-labelledby="solution-title">
  <div className="width">
   <h2 id="solution-title">{data.solutions.length===2?"Одна задача, две планировки":"Одна задача, разные планировки"}</h2>
   <p className="lead">Как выйти из моечной на воздух?</p>
   <Collection id="comparisons" label="Ещё решения" className="solutions" initial={C.solutions} step={2}>
    {data.solutions.map(r=>{
     const p=[...data.projects,...samples.projects].find(q=>q.id===r.project);
     if(!p)throw Error("Нет связанной планировки для "+r.id);
     return <article key={r.id} data-record={r.id}>
      <FloorPlan p={p} id={"solution-"+r.id}/>
      <h3>{projectLabel(p)}. {r.name}</h3><p>{r.body}</p>
      <Request className="underline" project={data.projects.some(q=>q.id===r.project)?p.id:undefined} topic={"Хочу такой же выход из моечной: "+r.name.toLowerCase()+"."}>Хочу так же<Icon name="arrow"/></Request>
      <Note text={isExample(r)?notices.photo:undefined}/>
     </article>
    })}
   </Collection>
   <Note items={data.solutions}/>
  </div>
 </section>
}
function Reviews(){
 return <section id="reviews" className="light" aria-labelledby="reviews-title"><div className="width">
  <h2 id="reviews-title">На что обратили внимание</h2>
  <Collection id="remarks" className="remarks" initial={C.reviews} label="Все отзывы">
   {data.reviews.map(r=><figure key={r.id} data-record={r.id}>
    <blockquote>«{r.body}»</blockquote><figcaption>{isExample(r)?notices.review:r.name}</figcaption>
   </figure>)}
  </Collection>
  <Note items={data.reviews}/>
 </div></section>
}
function FAQ(){
 return <section id="faq" className="light" aria-labelledby="faq-title"><div className="width">
  <h2 id="faq-title">Что спросить до заказа</h2>
  <div><Collection id="questions" label="Ещё вопросы" className="questions" initial={C.faq}>
   {data.faq.map(q=><details key={q.id} data-record={q.id}><summary>{q.name}<i aria-hidden="true"/></summary><p>{q.body}{isExample(q)&&data.faq.some(x=>!isExample(x))&&" (пример)"}</p></details>)}
  </Collection><Request className="underline">Задать свой вопрос<Icon name="arrow"/></Request></div>
  <Note items={data.faq}/>
 </div></section>
}
function Contacts(){
 return <>
  <section id="inquiry" tabIndex={-1} aria-labelledby="request-title"><div className="width">
   <Inquiry projects={data.projects.map(({id,name,kind,bath,exit,price,status})=>({id,name,kind,bath,exit,price,status}))}/>
   <Note text={notices.contact+" "+notices.demo}/>
  </div></section>
  <section id="contacts" aria-labelledby="contacts-title">
   <Art art="contact" id="evening" sizes="(max-width:760px) 944px, 100vw"/>
   <span className="porch-clip"><Art art="post" id="porch" className="porch" sizes="(max-width:760px) 140px, 16vw"/></span>
   <div className="width"><h2 id="contacts-title">Обсудить участок<br/>и доставку</h2>
    <p>{channels.destinations.map(c=>c.name).join(", ")}</p>
    <p>{notices.contact}</p>
    <a className="underline" href="#inquiry">Подготовить сообщение<Icon name="arrow"/></a>
    <Note text={notices.photo}/>
   </div>
  </section>
 </>
}
export default function Page(){
 return <>
  <a className="skip" href="#projects">Перейти к планировкам</a>
  <main>
   <Opening p={data.projects[0]}/>
   <ReadyScreen/>
   <Cutaway p={data.projects[0]}/>
   <div className="handover">
    <Plot/>
    <div className="sprig" aria-hidden="true">
     <div className="leaf-edge"><Art art="leaves" id="leaves" sizes="(max-width:760px) 40vw, 27vw"/></div>
    </div>
    <Projects/>
   </div>
   <div id="construction"><div className="workshop">
    <Services/><Costs/><Process/>
   </div></div>
   <Solutions/><Reviews/><FAQ/><Contacts/>
  </main>
  <footer id="footer"><div className="width">
   <Mark small/>
   <nav aria-label="Ссылки внизу страницы"><Links items={footer}/><a href="#opening">Наверх<Icon name="up"/></a></nav>
   <p>{notices.end}</p>
  </div></footer>
  <Daylight/>
 </>
}
