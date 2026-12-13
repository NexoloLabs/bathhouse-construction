const shapes: Record<string, string> = {
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  next: 'M6 18 18 6M6 6h12v12',
  up: 'M12 20V4m-7 7 7-7 7 7',
  menu: 'M2 5h20M2 12h20M2 19h13',
  close: 'M4 4l16 16M20 4 4 20',
  note: 'M13 3H4v18h15v-9M8 16l1-4L19 2l3 3-10 10-4 1Zm8-11 3 3',
  base: 'M2 19h20M3 9h18v4H3zM5 13v6m4-6v6m6-6v6m4-6v6M3 9l8-5h2l8 5',
  truck: 'M7 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm14 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM3 17H1V5h13v12H7m7-9h4l4 5v4h-1m-4 0h-3m0-4h8',
  stove: 'M15 2v5H9V2m-5 5h16v13H4zM7 20v2m10-2v2M7 16h10M7 10h10v4H7z',
  water: 'M12 2C10 6 5 10 5 14a7 7 0 0 0 14 0c0-4-5-8-7-12ZM8 14a4 4 0 0 0 3 4',
  planks:'M2 6 16 3l6 3-14 3-6-3Zm0 0v12l6 3 14-3V6M2 12l6 3 14-3M8 9v12m3-8 4-1m-2 7 6-1',
  check:'M4 12l5 5L20 6',
  plus: 'M4 12h16M12 4v16',
  copy: 'M8 8h13v13H8zM15 8V3H3v12h5'
};
export function Icon({name,size=22}:{name:string; size?:number}) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round"><path d={shapes[name] ?? shapes.note} /></svg>;
}
export function Sign() {
  return <svg className="sign" aria-hidden="true" viewBox="0 0 112 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
    <path d="M3 30 55 10l53 20M24 24v-8h8v4M28 12c-7-3 5-6 0-10m7 9c-5-3 4-5 1-8M47 29l8-4 9 4" />
  </svg>;
}
