import fs from 'node:fs'
import assert from 'node:assert/strict'
const {tracker,classify}=await import('data:text/javascript;base64,'+fs.readFileSync('client/src/recognize.ts').toString('base64'))
let f=t=>{
 let p=Array.from({length:21},()=>({x:.5,y:.8}))
 for(let i=0;i<4;i++){
  let x=.4+i*.07,y=.5,j=5+i*4
  p[j]={x,y};p[j+1]={x,y:.39};p[j+2]={x,y:.29};p[j+3]={x,y:(t==='fist'||(i>0&&t==='grab'))?.59:.2}
 }
 p[4]=['peace','grab','hold'].includes(t)?{x:.41,y:.22}:{x:.21,y:.51}
 if(t==='peace'){p[4]={x:.6,y:.56};p[8].x=.29;p[16].y=p[20].y=.61}
 return p
}
let events=[],target=1
const step=tracker({point:()=>target,hover(){},rotate(){},show(){},grab:i=>{events.push('grab'+i);return true},release:()=>events.push('release'),scatter:b=>events.push(b?'scatter':'gather'),fire:()=>events.push('peace')})
let now=500
for(const type of ['open','grab','fist','peace','open','grab','hold','open']){
 for(let i=0;i<8;i++)step(f(type),now+=45,1.33)
}
console.log(events)
assert.deepEqual(events,['scatter','grab1','release','gather','peace','scatter','grab1','release','scatter'])
