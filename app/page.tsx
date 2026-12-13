import Image from "next/image";
import { Atmosphere } from "./motion";
import { copy, variants, topics, countLabel } from "./content";
import { Icon, Sign } from "./icons";
import { HeaderNav, OpenRequest, RequestProvider } from "./controls";

function Mark() {
  return <a className="brand" href="#top" title="В начало">
    <Sign/><span>{copy.name}</span><small>{copy.specialty}</small>
  </a>;
}

function Dusk() {
  return <section className="dusk" id="top" aria-labelledby="title">
    <div className="landscape" aria-hidden="true">
      <div className="panorama">
        <Image src="/media/forest.webp" loading="eager" fetchPriority="high" decoding="sync" alt="" unoptimized fill/>
      </div>
      <div className="building">
        <div className="foundation"/>
        <Image src="/media/facade.webp" loading="eager" fetchPriority="high" decoding="sync" alt="" width={1536} height={1024} unoptimized/>
      </div>
      <div className="pine">
        <Image src="/media/needles.webp" width={900} height={600} alt="" unoptimized loading="eager" fetchPriority="low"/>
      </div>
      <div className="shade"/>
    </div>
    <header>
      <HeaderNav/>
      <Mark/>
      <OpenRequest className="requestHead" title="Открыть мой запрос">
        <Icon name="note"/><span>Мой запрос</span>
      </OpenRequest>
    </header>
    <div className="lead">
      <h1 id="title">{copy.intro[0]}<br/>{copy.intro[1]}</h1>
      <p>{copy.subtitle}</p>
      <OpenRequest className="pill first"><Icon name="arrow" size={21}/>{copy.cta}</OpenRequest>
    </div>
    {variants.length > 0 && <a className="catalogLink" href="#variants">
      <span>{String(variants.length).padStart(2,"0")}</span>
      <small>{countLabel(variants.length,["вариант","варианта","вариантов"])} бани</small>
    </a>}
    <small className="credit">{copy.labels.heroImage}</small>
  </section>;
}

function Cut() {
  return <section id="layout" aria-labelledby="layout-title" className="layout">
    <div className="cut">
      <div className="miniature">
        <Image className="model" src="/media/model.webp" alt="Разрез бани: слева парная, за ней душевая и зона отдыха, перед входом терраса" width={1287} height={1222} unoptimized/>
      </div>
      <div className="detail">
        <h2 id="layout-title">{copy.planning}</h2>
        <ol>{copy.steps.map((item,i)=><li key={item.id}>
          <span aria-hidden="true">{String(i+1).padStart(2,"0")}</span>
          <div><h3>{item.title}</h3><p>{item.text}</p></div>
        </li>)}</ol>
      </div>
    </div>
    {topics.length > 0 && <a href="#estimate" className="bridge">
      <small>Уточните</small>
      <strong>{topics.length}</strong>
      <small>{countLabel(topics.length,["вопрос","вопроса","вопросов"])} к смете</small>
    </a>}
  </section>;
}

function Paper() {
  return <section id="estimate" aria-labelledby="estimate-title" className="paper">
    <svg className="wave" viewBox="0 0 600 60" preserveAspectRatio="none" aria-hidden="true">
      <path fill="currentColor" d="M0 10C98-26 124 59 203 54S304 1 373 2 479 58 600 23V60H0Z"/>
    </svg>
    <div className="craft">
      <h2 id="estimate-title" className="slip">{copy.labels.estimate}</h2>
      <Image className="hand" alt="" src="/media/compass.webp" width={887} height={887} unoptimized/>
      <svg className="trace" viewBox="0 0 200 60" fill="none" aria-hidden="true"><path pathLength="1" d="M196 24C183 9 154 6 111 10 54 15 1 34 8 47S161 55 187 38" stroke="currentColor" strokeWidth="1.5"/></svg>
    </div>
    {topics.length ? <div className="topics">
      {topics.map(topic=><details key={topic.id} className="question">
        <summary><Icon name={topic.icon}/><span>{topic.title}</span><Icon name="plus" size={18}/></summary>
        <p>{topic.question}</p>
      </details>)}
    </div> : <p className="topics">Перед началом работ попросите разделить в смете материалы, доставку и монтаж.</p>}
    <div className="wood">
      <Image width={887} height={887} src="/media/wood.webp" alt="" unoptimized/>
      <p>Порода дерева<br/>и отделка</p>
    </div>
    <div className="living"><Image width={620} height={1240} src="/media/hedge.webp" alt="" unoptimized/></div>
  </section>;
}

function Gallery() {
  return <section id="variants" aria-labelledby="variants-title" className="gallery" data-size={Math.min(variants.length,4)}>
    <div className="poster">
      <h2 id="variants-title">{copy.labels.gallery}</h2>
      <OpenRequest className="pill again"><Icon name="note" size={19}/><span>{copy.cta}</span></OpenRequest>
    </div>
    {variants.length ? variants.map((v,i)=>
      <OpenRequest key={v.id} variant={v.id} className={"option"+(i===0?" prime":"")} title={v.name+" "+v.feature+" — добавить в запрос"}>
        {v.image && <Image className="example" src={"/media/"+v.image+".webp"} alt={v.alt} fill unoptimized/>}
        <span className="optionShade"/>
        <span className="variantCopy">
          <span className="variantName">{v.name}</span>
          <span className="variantDescription">{v.feature}</span>
        </span>
        <span className="go"><Icon name="next"/></span>
      </OpenRequest>) : <p className="noVariants">Опишите участок и ваши пожелания к бане в свободной форме.</p>}
    {variants.length>0 && <p className="notice">Иллюстрации для выбора направления. Нажмите на вариант, чтобы добавить его в запрос.</p>}
  </section>;
}

export default function Home() {
  return <RequestProvider>
    <Atmosphere/>
    <main>
      <Dusk/>
      <noscript><p className="nojs">Для составления запроса включите JavaScript. Вопросы к смете можно прочитать и без него.</p></noscript>
      <Cut/>
      <Paper/>
      <Gallery/>
    </main>
    <footer><Mark/><nav aria-label="Внизу страницы">{copy.nav.map(item=><a href={item.href} key={item.href}>{item.name}</a>)}</nav>
      <a className="toTop" href="#top">Наверх <Icon name="up" size={18}/></a>
    </footer>
  </RequestProvider>;
}
