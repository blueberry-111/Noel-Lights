import {settings} from './tree'
declare const FIRE_AUDIO:string
let context:AudioContext, buffer:Promise<AudioBuffer>, source:AudioBufferSourceNode
let generation=0
export function unlockShow(){
 if(!settings.sfx)return
 try{
  context ||=new AudioContext()
  if(context.state!=='running')context.resume().catch(()=>{})
  buffer ||=fetch(FIRE_AUDIO).then(r=>r.arrayBuffer()).then(bytes=>context.decodeAudioData(bytes))
  buffer.catch(()=>{})
 }catch{}
}
export function silence(){
 generation++
 if(source){try{source.stop()}catch{} source.disconnect();source=null}
}
export async function playShow(){
 silence()
 if(!settings.sfx)return
 unlockShow()
 const n=generation,start=performance.now()
 try{
  let pcm=await buffer
  if(n!==generation||!pcm)return
  const offset=(performance.now()-start)/1000
  if(offset>=pcm.duration)return
  source=context.createBufferSource()
  source.buffer=pcm
  const gain=context.createGain()
  gain.gain.value=.85
  source.connect(gain).connect(context.destination)
  source.start(0,offset)
 }catch{}
}
