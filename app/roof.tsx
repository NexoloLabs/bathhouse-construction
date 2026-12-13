// The static site never depends on this script. Only cover it if a critical
// image/font is in flight. A watchdog and Escape also work without React.
const bootstrap = '(function(){var e=document.getElementById("threshold"),h=document.getElementById("opening");if(!e||!h)return;'+
'var imgs=Array.from(h.querySelectorAll("img")),pending=imgs.some(function(i){return !i.complete||!i.naturalWidth});'+
'if(!pending&&document.fonts){var style=getComputedStyle(document.documentElement);pending=["--body","--display"].some(function(k){var face=style.getPropertyValue(k).split(",")[0].trim();return !face||!document.fonts.check("400 20px "+face,"Первый пар АБЯ ₽")})}'+
'if(!pending||window.scrollY>0||document.readyState==="complete"||performance.getEntriesByType("navigation")[0]?.type==="back_forward")return;'+
'function exit(){e.dataset.phase="bypass";e.setAttribute("aria-busy","false");clean()}'+
'function key(a){if(a.key==="Escape"||(a.key==="Tab"&&e.dataset.phase==="pending"))exit()}function clean(){clearTimeout(t);removeEventListener("keydown",key);removeEventListener("bath-ready",clean)}'+
'var t=setTimeout(function(){if(e.dataset.phase==="pending"){e.dataset.phase="error";e.setAttribute("aria-busy","false")}},12500);'+
'e.dataset.phase="pending";e.setAttribute("aria-busy","true");addEventListener("keydown",key);addEventListener("bath-ready",clean);'+
'e.querySelector(".continue").onclick=exit;e.querySelector(".reload").onclick=function(){location.reload()}})();';

const roof="M8 80L33 65V45H48V56L89 32L168 80M33 65L48 56";
export function ReadyScreen(){
 return <>
  <div id="threshold" suppressHydrationWarning role="status" aria-live="polite">
   <svg viewBox="0 0 176 91" fill="none" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
    <path d="M37 41C39 33 25 25 38 7C31 23 48 24 37 41M44 41C42 32 53 30 44 20C56 29 48 32 44 41" fill="currentColor"/>
    <path d={roof} stroke="#594d40"/>
    <path className="trace" pathLength="1" d={roof} stroke="currentColor"/>
   </svg>
   <span className="sr">Подготавливаем страницу</span>
   <div className="recovery">
    <p>Не удалось загрузить часть страницы.</p>
    <button className="reload" type="button">Повторить</button><button className="continue" type="button">Открыть без ожидания</button>
   </div>
  </div>
  <script dangerouslySetInnerHTML={{__html:bootstrap}}/>
 </>;
}

