import test from "node:test";
import assert from "node:assert/strict";
import {wavePath} from "../app/wave.ts";

test("Волна сохраняет края и общую касательную при остановке в любой фазе",()=>{
 for(const amplitude of [1.14,.96]){
  const curves=Array.from({length:101},(_,i)=>wavePath(amplitude*(100-i)/100));
  assert.equal(curves.at(-1),wavePath());
  assert.deepEqual(curves,Array.from({length:101},(_,i)=>wavePath(amplitude*i/100)).reverse());
  for(const d of curves){
   const parts=d.match(/-?\d+(?:\.\d+)?/g)!.map(Number);
   const [startX,startY,x1,,x2,y2,x3,y3,x4,y4,x5,,x6,,x8,,endX,endY,fillX,fillY,closeX]=parts;
   const x7=2*x6-x5;
   assert.ok([startX,x1,x2,x3,x4,x5,x6,x7,x8,endX].every((x,i,a)=>i===0||x>a[i-1]));
   assert.ok(Math.abs((y3-y2)/(x3-x2)-(y4-y3)/(x4-x3))<1e-10);
   assert.deepEqual([startX,startY,endX,endY,fillX,fillY,closeX],[0,10,596,22,596,61,0]);
  }
 }
});
