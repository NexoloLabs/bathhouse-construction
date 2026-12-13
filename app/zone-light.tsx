// Calibrated to the 1254 × 1254 cross-section. Changes to the illustration
// require tracing the corresponding surfaces again, not moving the light alone.
const surfaces: Record<string,string> = {
 entry:"M300 850L360 833L413 876L300 907Z M370 650L432 699V891L424 893V702L370 663Z M299 912L424 879L426 893L449 886L454 896L299 939Z",
 heater:"M441 496L453 482L458 485L465 479L474 482L481 477L496 484L507 491L516 508L518 581L512 587L518 599L472 611L441 585Z M454 483L458 328L481 325V477L474 482L463 478Z",
 steam:"M183 513L430 453L456 469V481L442 491L442 515L331 544L318 537L305 536L294 543L292 552L270 555L257 559L237 563L233 572L183 582Z M193 585L232 575L243 595L278 590L291 582L294 564L299 579L324 574L331 546L407 532L440 555V601L374 616L356 602L242 633Z",
 wash:"M648 574L693 562L747 601V761L648 785Z",
 deck:"M453 697L557 668V815L575 824L758 779L813 816L819 814V778L1128 723L1153 721L1226 790L665 974L584 918L511 940L453 892Z"
};

export function ZoneLight({current}:{current?:string}){
 return <svg className="zone-light" viewBox="0 0 1254 1254" aria-hidden="true">
   <defs>
    <linearGradient id="light-on-wood" x1="0%" y1="0%" x2="38%" y2="100%">
     <stop stopColor="#ffedb9" stopOpacity=".24"/>
     <stop offset=".58" stopColor="#ffe893" stopOpacity=".5"/>
     <stop offset="1" stopColor="#ffd084" stopOpacity=".27"/>
    </linearGradient>
   </defs>
   {Object.entries(surfaces).map(([id,path])=><path key={id} d={path}
    strokeLinejoin="round" fill="url(#light-on-wood)" stroke="#fff0bd" strokeWidth="3"
    data-surface={id} opacity={current===id?1:0}/>)}
 </svg>;
}
