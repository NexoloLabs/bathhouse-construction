"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { copy, variants } from "./content";
import { Icon } from "./icons";

const RequestContext = createContext<(id?: string) => void>(() => {});
const descriptionOf = (id: string) => variants.find(v => v.id === id)?.request ?? "Хочу построить баню под ключ.";
const typeOf = (id: string) => copy.projectTypes.find(t => t.id === id)?.message ?? "";
const original = ["Здравствуйте!", descriptionOf(""), typeOf("either"), copy.labels.questionBody].join("\n");

// Preserve free-form edits while replacing the previous choice, not the entire text.
function changeLine(text: string, previous: string, next: string) {
  if (previous === next) return text;
  if (previous && text.includes(previous)) return text.replace(previous, () => next).replace(/\n{3,}/g, "\n\n");
  if (!next || text.includes(next)) return text;
  return [text.trimEnd(), next].filter(Boolean).join("\n");
}

export function HeaderNav() {
  const panel = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const hide = (e: Event) => {
      if (!panel.current?.open || panel.current.contains(e.target as Node)) return;
      panel.current.open = false;
    };
    const close = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !panel.current?.open) return;
      panel.current.open = false;
      panel.current.querySelector("summary")?.focus();
    };
    document.addEventListener("pointerdown", hide);
    document.addEventListener("focusin", hide);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", hide);
      document.removeEventListener("focusin", hide);
      document.removeEventListener("keydown", close);
    };
  }, []);
  const links = copy.nav.map(({href, name}) => (
    <a key={href} href={href} onClick={() => { if (panel.current) panel.current.open = false; }}>{name}</a>
  ));
  return <div className="headerLinks">
    <details ref={panel} className="menu">
      <summary aria-label="Меню"><Icon name="menu" size={26}/><Icon name="close" size={26}/></summary>
      <nav aria-label="Меню разделов">{links}<a href="#top" onClick={()=> {if(panel.current) panel.current.open=false;}}>В начало</a></nav>
    </details>
    <nav className="inlineNav" aria-label="Основная навигация">{links}</nav>
  </div>;
}

export function OpenRequest({children, variant, className = "", title}: {
  children: React.ReactNode; variant?: string; className?: string; title?: string;
}) {
  const open = useContext(RequestContext);
  return <button type="button" className={className} title={title} aria-haspopup="dialog" onClick={() => open(variant)}>{children}</button>;
}

export function RequestProvider({children}: {children: React.ReactNode}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const [chosen,setChosen] = useState("");
  const [kind,setKind] = useState("either");
  const [text,setText] = useState(original);
  const [status,setStatus] = useState("");
  const revision = useRef(0);

  useEffect(() => {
    const failed = ({target}: Event) => {
      if (target instanceof HTMLImageElement) target.dataset.failed = "";
    };
    document.addEventListener("error",failed,true);
    for (const img of document.images) {
      if (img.complete && !img.naturalWidth) img.dataset.failed = "";
    }
    return () => document.removeEventListener("error",failed,true);
  },[]);

  const invalidate = useCallback(() => { revision.current++; setStatus(""); },[]);
  const selectVariant = useCallback((id:string) => {
    invalidate();
    setText(s => changeLine(s,descriptionOf(chosen),descriptionOf(id)));
    setChosen(id);
  },[chosen,invalidate]);
  const open = useCallback((id?:string) => {
    invalidate();
    if (id) selectVariant(id);
    dialog.current?.showModal();
    if (dialog.current) dialog.current.scrollTop = 0;
  }, [invalidate,selectVariant]);
  async function copyDraft() {
    const generation = ++revision.current;
    if (!text.trim()) { setStatus("Введите текст запроса."); field.current?.focus(); return; }
    try {
      await navigator.clipboard.writeText(text);
      if (generation === revision.current) setStatus("Текст скопирован");
    } catch {
      if (generation !== revision.current) return;
      field.current?.focus(); field.current?.select();
      setStatus("Текст выделен. Скопируйте его через меню устройства.");
    }
  }
  return <RequestContext.Provider value={open}>
    {children}
    <dialog id="draft" ref={dialog} aria-labelledby="dialog-title" onClose={invalidate}
      onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
      <div className="draftBody">
        <button type="button" className="close" onClick={()=>dialog.current?.close()} aria-label="Закрыть запрос"><Icon name="close"/></button>
        <h2 id="dialog-title">{copy.labels.dialog}</h2>
        <p>{copy.labels.recipient}</p>
        <div className="fields">
          <label>Вариант бани
            <select value={chosen} onChange={e => selectVariant(e.target.value)}>
              <option value="">Нужен совет</option>
              {variants.map(v=><option key={v.id} value={v.id}>{v.name}</option>)}
            </select>
          </label>
          <label>Проект
            <select value={kind} onChange={e=>{
              const id=e.target.value; invalidate();
              setText(s=>changeLine(s,typeOf(kind),typeOf(id)));setKind(id);
            }}>
              {copy.projectTypes.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </label>
        </div>
        {variants.find(v=>v.id===chosen)?.description && <p className="recommendation">{variants.find(v=>v.id===chosen)?.description}</p>}
        <label className="notes">Текст запроса
          <textarea ref={field} rows={7} value={text} placeholder="Напишите, какой вы видите вашу баню" aria-describedby="copy-feedback"
            aria-invalid={!text.trim() && Boolean(status)}
            onChange={e=>{invalidate();setText(e.target.value)}}/>
        </label>
        <div className="actions">
          <button type="button" onClick={copyDraft} className="pill copy"><Icon name="copy" size={19}/>Скопировать</button>
          <output role="status" id="copy-feedback">{status}</output>
        </div>
      </div>
    </dialog>
  </RequestContext.Provider>;
}
