import React from 'react'
import {Canvas} from '@react-three/fiber'
import {small,Scene,Aurora,state} from './tree'
let invalidate,renderAt=0
export function renderTree(now,forced=false){
 if(!invalidate)return
 if(forced||now-renderAt>=(state.pause?180:state.showing?82:state.focus?38:small()?21:13)){
   invalidate();renderAt=now
 }
}
export const World=React.memo(function World({camera}){
 return <Canvas resize={{offsetSize:true}} frameloop="demand" onCreated={o=>{invalidate=o.invalidate}} orthographic camera={{position:[0,0,20],near:.01,far:80}} dpr={small()?(camera?.85:1):camera?1:Math.min(1.45,devicePixelRatio)} gl={{alpha:true,antialias:!small(),powerPreference:'high-performance'}}><Aurora/><Scene/></Canvas>
})
export function Letter({prefs:q,mini=false}){
 return <div className={mini?'letter sample':'letter'}>
 {!mini&&<FireLetters/>}<div className="ornament">✧　✦　✧</div>
 <div className="noel">Merry Christmas</div>
 <h2>{q.greeting.replaceAll('{to}',()=>q.to)}</h2>
 <p>{q.message}</p>
 {q.from&&<div className="sign">—　{q.from}</div>}
 </div>
}
function FireLetters(){
 const ref=React.useRef<HTMLCanvasElement>(null)
 React.useLayoutEffect(()=>{
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return
  const cv=ref.current,parent=cv.parentElement
  let frame,start=performance.now()
  function draw(){
   let box=parent.getBoundingClientRect(),w=cv.width=Math.ceil(box.width),h=cv.height=Math.ceil(box.height)
   let g=cv.getContext('2d')
   g.fillStyle='white';g.textBaseline='middle'
   for(let el of parent.querySelectorAll('h2,p,.sign,.noel')){
    let st=getComputedStyle(el)
    g.font=[st.fontStyle,st.fontWeight,st.fontSize,st.fontFamily].join(' ')
    let node=el.firstChild
    if(!node)continue
    let range=document.createRange()
    for(let i=0;i<node.length;){
     let ch=String.fromCodePoint(node.data.codePointAt(i))
     range.setStart(node,i);i+=ch.length;range.setEnd(node,i)
     let r=range.getBoundingClientRect()
     g.fillText(ch,r.x-box.x,r.y-box.y+r.height*.51)
    }
   }
   let data=g.getImageData(0,0,w,h).data,particles=[]
   for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2)if(data[4*(x+w*y)+3]>64){
    let a=Math.random()*Math.PI*2,r=24+Math.random()*w*.31
    particles.push({x,y,dx:r*Math.cos(a),dy:r*Math.sin(a),seed:Math.random()})
   }
   let tick=now=>{
    g.clearRect(0,0,w,h);let time=(now-start)/1000
    for(let {x,y,dx,dy,seed} of particles){
     let u=Math.max(0,Math.min(1,(time-.26*seed-y/h*.32)/1.15)),v=(1-u)**3
     if(!u)continue
     g.globalAlpha=Math.min(1,u*4,Math.max(0,(2.32-time)*1.42))*(.69+.31*Math.sin(seed*46+time*15))
     g.fillStyle=seed>.5?'#ffe5a5':seed>.12?'#fffced':'#f9a682'
     let r=seed>.96?3:1.6
     g.fillRect(x+dx*v,y+dy*v-48*Math.sin(Math.PI*u),r,r)
    }
    if(time<2.36)frame=requestAnimationFrame(tick)
    else g.clearRect(0,0,w,h)
   }
   frame=requestAnimationFrame(tick)
  }
  draw();return ()=>cancelAnimationFrame(frame)
 },[])
 return <canvas className="firetext" ref={ref}/>
}
