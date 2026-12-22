import {unlockShow} from './fireAudio'
import React,{useState as use,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {World,renderTree,Letter} from './stage'
import gsap from 'gsap'
import {layout,Scene,Aurora,state as s,small} from './tree'
import {Studio} from './editor'
import {magic,chime,fallbackPine} from './magic'
import {settings} from './tree'
import {card,terrain,village} from './art'
import {fire,drawFireworks,clearShow} from './fireworks'
import {hands} from './hand'
import c from './config'
import './style.css'
import {offline,savedKey,embedded,cloud,editing,viewing,api,Share,links} from './cloud'
declare const SONG:string
const PRESET=JSON.parse(document.querySelector("#defaults").textContent)
let shared:any=embedded;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const webgl=!!document.createElement('canvas').getContext('webgl2')
let seen=true
let dbQueue={},saveTimers={},cameraController,db,stop,press,swipe=0,active=new Map(),timer,track=SONG?new Audio(SONG):null
const icons={share:'M12 3v12M7 8l5-5 5 5M4 13v8h16v-8',edit:'M4 20l5-1L21 7l-4-4L5 15z M14 6l4 4',full:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',reset:'M4 10a8 8 0 1 1 2 8M4 4v6h6',hand:'M6 13V5a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-7a1.5 1.5 0 0 1 3 0v8-5a1.5 1.5 0 0 1 3 0v9c0 7-9 8-12 3l-4-6q0-3 4 0z',spread:'M3 9V3h6M3 3l6 6M21 15v6h-6M21 21l-6-6M15 3h6v6M21 3l-6 6M9 21H3v-6M3 21l6-6',close:'M5 5l14 14M19 5L5 19',music:'M9 17V5l11-2v12M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0M20 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0'}
function icon(k){return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinejoin="round" strokeLinecap="round"><path d={icons[k]}/></svg>}
function countdown(){
let now=new Date(),y=now.getFullYear(),d=new Date(y,11,25)
if(now.getMonth()===11&&now.getDate()===25)return '圣诞快乐'
if(+now>+d)d.setFullYear(y+1)
let m=Math.floor((+d-+now)/60000)
return '距圣诞节  '+Math.floor(m/1440)+' 天  '+String(Math.floor(m/60)%24).padStart(2,'0')+' 时  '+String(m%60).padStart(2,'0')+' 分'
}
const frames=()=>Array.from(document.querySelectorAll<HTMLElement>('.photo'))
const signs=[['open','🖐','散开'],['fist','✊','聚合'],['grab','🤏','抓照片'],['peace','✌️','烟花']]
function flush(){
 if(!db)return
 for(const key in dbQueue){
   let tx=db.transaction('tree','readwrite')
   tx.objectStore('tree').put(dbQueue[key],key)
   delete dbQueue[key]
   tx.onabort=()=>window.dispatchEvent(new Event('storage-full'))
 }
}
function persist(key,data){
 dbQueue[key]=data
 clearTimeout(saveTimers[key]);saveTimers[key]=setTimeout(flush,410)
}
const illustrations=[0,1,2].map(card)
function App(){
 const [act,scene]=use('idle'),timeline=useRef(null),showPreview=useRef(false)
 const launch=()=>{
  if(s.showing||s.focus)return
  s.showing=true;s.blocked=true;s.hold=false
  hover(-1);scene('show');fire(reduced)
  const tl=timeline.current=gsap.timeline()
  tl.to(s,{collapse:1,duration:reduced?.08:1.6,ease:'sine.inOut'},0)
    .call(()=>{scene('letter');chime('egg')},[],reduced?1.4:8.1)
 }
 function leave(){
  timeline.current?.kill();clearShow();s.showing=false;scene('idle')
  gsap.to(s,{collapse:0,duration:reduced?.01:.85,ease:'power2.out',overwrite:'auto'})
  if(showPreview.current){edit(true);showPreview.current=false}
 }
 function previewShow(){
  showPreview.current=true;s.focus=false;edit(false);launch()
 }
 const beforeEdit=useRef(false),flourish=useRef(null)
 function startEdit(){if(flourish.current?.isActive()){flourish.current.kill();s.p=+spread;s.flash=0}beforeEdit.current=spread;edit(true)}
 const releaseRef=useRef(null)

let [pose,gesture]=use('lost')
const [percent,progress]=use(0)
const locked=useRef(false),coords=useRef([]),target=useRef(-1)
function hover(i){
 if(i===target.current)return
 let list=frames();list[target.current]?.classList.remove('near');list[i]?.classList.add('near')
 target.current=i
}
function turnOff(){
 cameraController?.abort();cameraController=null
 stop=null;s.hold=false;hover(-1);mode(0);gesture('lost')
 if(cursor.current)cursor.current.hidden=true
}

let [sharing,showShare]=use(false),[dirty,mark]=use(!shared&&!!cloud.id),[stale,outdated]=use(false)
function finished(){mark(false);outdated(false)}
function openShare(){showShare(true)}
async function recover(e){
 try{
 let html=await e.target.files[0].text()
 let raw=html.match(/<script[^>]*id="shared"[^>]*>([^<]+)<\/script>/)?.[1]
 let data=JSON.parse(raw),list=data?.items||data
 if(!Array.isArray(list)||!list.length||list.length>30||list.some(x=>typeof x.label!=='string'||(x.url&&!/^data:image\/(jpeg|jpg|webp|png);base64,/i.test(x.url))))throw Error()
 let allowed={}
 for(let [k,v] of Object.entries(c))if(typeof data?.prefs?.[k]===typeof v&&typeof v!=='object'&&k!=='audio')allowed[k]=data.prefs[k]
 save(list);change(allowed);note('已导入，请检查照片和祝福后再分享。')
 }catch{note('请选旧版编辑器导出的分享版 HTML 文件。')}
 e.target.value=''
}

let [prefs,update]=use({...c,...shared?.prefs}),[tab,setTab]=use(0),sparkles=useRef(null)
Object.assign(settings,prefs)
function change(patch){
mark(true);Object.assign(settings,patch);update({...settings})
if(db)persist('options',{...settings})
else if(!shared)note('浏览器未启用本地存储，建议导出分享版')
}
function toggle(){
if(!track)return
track.volume=prefs.volume*.0065;track.loop=true
if(playing){track.pause();play(false)}
else track.play().then(()=>play(true)).catch(()=>note('请在浏览器中允许音乐播放'))
}
useEffect(()=>{if(track)track.volume=prefs.volume*.0065},[prefs.volume])
let [items,set]=use(shared?.items||shared||PRESET),[index,focus]=use(-1),[open,edit]=use(false),[spread,changeSpread]=use(false),[egg,end]=use(false),[intro,show]=use(!seen),[date,tick]=use(countdown()),[msg,toast]=use(''),[cam,mode]=use(0),[words,type]=use(''),[playing,play]=use(false)
let bg=useRef(null),cursor=useRef(null),current=useRef(items);current.current=items
useEffect(()=>{
 if(!cloud.id||!shared||sharing||dirty||open||index!==-1||egg)return
 let active=true
 async function refresh(){
 if(document.hidden||!cloud.id)return
 try{
 let r=await api('read')
 if(!active||r.unchanged)return
 if(editing){outdated(true);return}
 cloud.version=r.version;set(r.data.items);update({...c,...r.data.prefs})
 }catch(e){if(active&&e.message.includes('撤销'))location.reload()}
 }
 let poll=setInterval(refresh,30000)
 document.addEventListener('visibilitychange',refresh)
 return ()=>{active=false;clearInterval(poll);document.removeEventListener('visibilitychange',refresh)}
},[sharing,dirty,open,index,egg])
function note(t){toast(t);clearTimeout(timer);timer=setTimeout(()=>toast(''),4000)}
function save(arr){mark(true);set(arr);if(db)persist('list',arr);else if(!shared)note('当前浏览器未开启本地存储')}
function scatter(v){
 if(v!==false)flourish.current?.kill()
 if(v===false&&!spread&&!reduced&&s.p<.01&&!s.focus&&!open){
   chime('gather')
   gsap.killTweensOf(s,'p,flash')
   flourish.current=gsap.timeline().to(s,{p:1,flash:1,duration:1.18,ease:'sine.inOut'}).to(s,{p:0,flash:0,duration:1.38,ease:'sine.inOut'},1.52)
 }
 changeSpread(v)
}
function skip(){s.start=6;show(false)}
function close(){if(s.showing){leave();return}flush();locked.current=false;if(sharing){showShare(false);return}
if(index>=0&&!reduced){
let box=document.querySelector('.big')?.getBoundingClientRect(),target=frames()[index]?.getBoundingClientRect()
if(box&&target){let tmp=document.querySelector('.big').cloneNode(true) as HTMLElement;document.body.append(tmp);Object.assign(tmp.style,{transform:'none',position:'fixed',left:box.x+'px',top:box.y+'px',zIndex:20,width:box.width+'px',height:box.height+'px'});gsap.to(tmp,{x:target.x-box.x,y:target.y-box.y,transformOrigin:'0 0',scale:target.width/box.width,duration:.28,onComplete:()=>tmp.remove()})}}
if(open)changeSpread(beforeEdit.current);focus(-1);end(false);edit(false)
}
releaseRef.current=close
function step(n){focus(i=>(i+n+items.length)%items.length)}
useEffect(()=>{
s.focus=sharing||index>=0||egg||open||s.showing;s.blocked=sharing||egg||open||s.showing
s.pause=sharing||open&&tab!==0
s.dock=open?1:0
if(s.blocked){hover(-1);cursor.current.hidden=true}
if(index<0)locked.current=false
if(index>=0)chime("photo")
if(index>=0&&!reduced){
let box=document.querySelector('.big').getBoundingClientRect(),from=frames()[index].getBoundingClientRect()
gsap.from('.big',{x:from.x+from.width/2-box.x-box.width/2,y:from.y+from.height/2-box.y-box.height/2,scale:from.width/box.width,duration:.35,ease:'power3.out',overwrite:true})
}
},[index,egg,open,tab,sharing,act])
useEffect(()=>{
if(spread||s.p>.03)chime(spread?'scatter':'gather')
gsap.killTweensOf(s,'p,flash')
const tl=gsap.timeline()
if(reduced){s.p=+spread;s.flash=0}
else if(spread)tl.to(s,{p:1,flash:0,duration:1.52,ease:'sine.inOut'})
else if(s.p>.01)tl.to(s,{p:1,flash:1,duration:.86,ease:'sine.inOut'}).to(s,{p:0,flash:0,duration:1.38,ease:'sine.inOut'},1.07)
return ()=>{tl.kill()}
},[spread])
useEffect(()=>{
gsap.to(s,{e:+egg,duration:reduced?.01:1.1,ease:'power2.inOut',overwrite:'auto'})
type('');if(egg){chime('egg');let text=prefs.ending+'　— '+prefs.from,i=0,id=setInterval(()=>{type(text.slice(0,++i));if(i>=text.length)clearInterval(id)},reduced?1:103);return ()=>clearInterval(id)}
},[egg])
useEffect(()=>{
if(!shared&&!viewing)try{
let req=indexedDB.open('aurora-noel-v1',1)
req.onupgradeneeded=()=>req.result.createObjectStore('tree')
req.onsuccess=()=>{db=req.result;let readSettings=db.transaction('tree').objectStore('tree').get('options');readSettings.onsuccess=()=>{if(readSettings.result)update({...c,...readSettings.result})};let read=db.transaction('tree').objectStore('tree').get('list');read.onsuccess=()=>{if(read.result)set(read.result)}}
}catch{}
let repaint,landDirty=false,draw=()=>{if(s.pause){landDirty=true;return}terrain(bg.current);village(bg.current);landDirty=false};draw()
window.addEventListener('resize',()=>{clearTimeout(repaint);repaint=setTimeout(draw,220)})
window.addEventListener('storage-full',()=>note('本机存储空间不足，请保存分享链接'))
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()})
let prev=performance.now(),lastPaint=0,angleSpeed=0,coarseUntil=0,slow=0,hiddenTree=false;s.start=6
if(!reduced){s.opening=1;s.angle=-1.12;gsap.to(s,{opening:0,duration:2.5,ease:'power2.out'})}
function loop(now){
requestAnimationFrame(loop)
if(document.hidden||s.pause)return
if(landDirty)draw()
let interval=now-lastPaint
let idlePhoto=s.focus&&!s.showing&&!s.blocked
if(interval<(idlePhoto?67:s.focus&&!s.showing?32:small()&&now<coarseUntil?30:15))return
if(small()&&now>=coarseUntil&&!s.focus){
 slow=interval>24?slow+1:Math.max(0,slow-1)
 if(slow>=5){coarseUntil=now+3500;slow=0}
}
lastPaint=now
let collapsed=s.showing&&s.collapse===1
renderTree(now,!collapsed||!hiddenTree)
const hiddenBefore=hiddenTree;hiddenTree=collapsed
let dt=Math.min(.1,(now-prev)/1000);prev=now
if(s.start<6){s.start+=dt;if(s.start>=6)show(false)}else if(!reduced)s.start+=dt
let targetSpeed=s.hold||s.focus||reduced||active.size?0:settings.speed*(.002+.005*s.p)
angleSpeed+=(targetSpeed-angleSpeed)*(1-Math.exp(-dt*11))
s.angle+=(angleSpeed+(s.focus?0:1.55*s.opening))*dt
if(s.pan){let step=s.pan*(1-Math.exp(-dt*13));s.pan-=step;if(!s.focus)s.angle+=step}
let w=innerWidth,h=innerHeight,m=small(),view=layout(w,h),scale=view.scale*h/10,cx=view.cx,cy=view.cy
magic(sparkles.current,cx,cy,scale,w,h);if(!webgl)fallbackPine(sparkles.current,cx,cy,scale,w,h);drawFireworks(sparkles.current.getContext("2d"),w,h)
if(collapsed){if(!hiddenBefore)for(let el of frames())el.style.opacity="0";return}
let top=document.querySelector<HTMLElement>('#star')
if(top){top.style.left=cx+'px';top.style.top=cy-3.57*scale+'px'}
let list=frames(),n=list.length,cols=Math.ceil(Math.sqrt(n*(m?.72:1.55))),rows=Math.ceil(n/cols)
coords.current.length=n;list.forEach((el,i)=>{
let a=s.angle+i*2.38,u=n<=3?[.34,.58,.81][i]:(.22+.69*(i+.5)/n),x=n<=3?[-.69,1.15,-1.57][i]+Math.sin(a)*.16:Math.sin(a)*u*2.5,y=-3.15+6.45*u+.07*Math.cos(a)+s.tilt*u*s.p
let p=s.p,theta=s.angle+i*2.39996-.78,z=Math.cos(theta)
let vertical=n===1?0:(i+.5)/n*2-1
let orbit=(m?Math.min(3.45,w/h*5.85/Math.min(.68,w/h*1.65)):Math.min(4.37,w/h*3.4))*(.73+.12*Math.sin(i*42))*Math.sqrt(1-.56*vertical*vertical)
let tx=cx+scale*orbit*(1-.35*s.flash)*Math.sin(theta),ty=cy+scale*(1-.35*s.flash)*(vertical*3.05+.26*Math.sin(theta*.95+i)+z*orbit*Math.sin(s.tilt))
let baseSize=Math.max(31,Math.round(Math.min(m?66:96,scale*(n<=3?1.07:.85),w*(m?.84:.61)/cols,h*.60/rows)))
let size=baseSize*(1-.38*s.flash)*((1+.045*Math.sin(a))*(1-p)+p*(1+.29*z))*(1-s.collapse)
let px=Math.max(size*.56,Math.min(w-size*.56,cx+x*scale*(1-p)*Math.min(1.12,settings.width/100)+(tx-cx)*p)),py=Math.max(size*.6,Math.min(h-(m?140:85),cy+y*scale*(1-p)+(ty-cy)*p))
px+=(w*.5-px)*s.collapse;py+=(h*.5-py)*s.collapse
coords.current[i]={x:px,y:py,r:size*.55,z}
el.style.zIndex=String(p>.35&&z>.1?2:1)
el.style.opacity=String((1-.055*(1-z)*p)*(1-s.collapse))
if(el.style.width!==baseSize+'px')el.style.width=baseSize+'px'
let cap=Math.round(Math.min(.14*h,h*.45/rows))+'px'
if(el.style.getPropertyValue('--cap')!==cap)el.style.setProperty('--cap',cap)
el.style.transform='translate3d('+px+'px,'+py+'px,0) translate(-50%,-50%) perspective(600px) rotateY('+(-Math.sin(theta)*34*p)+'deg) rotate('+((i%2?8:-7)+Math.sin(a)*3+p*Math.sin(theta)*10+s.collapse*70)+'deg) scale('+size/baseSize+')'
})
}
requestAnimationFrame(loop);setInterval(()=>tick(countdown()),1000)
window.addEventListener('pagehide',()=>{flush();turnOff()})
},[])
useEffect(()=>{
function key(e){if(e.key==='Escape')close();else if(open||sharing||s.showing||e.target.tagName==='BUTTON'&&e.code==='Space')return;else if(index>=0){if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)}else if(e.code==='Space'&&!egg){e.preventDefault();if(intro)skip();scatter(v=>!v)}}
window.addEventListener('keydown',key);return ()=>window.removeEventListener('keydown',key)
})
async function camera(){
 if(cameraController){turnOff();return}
 unlockShow();let controller=cameraController=new AbortController()
 mode(1);progress(0)
 function error(){
  if(cameraController!==controller)return
  turnOff();note('手势未开启，请检查相机授权和网络。也可直接点按操作。')
 }
 try{
 let finish=await hands({progress,paused:()=>s.blocked,
  point:(u,v)=>{
    let x=u*innerWidth,y=v*innerHeight
    cursor.current.hidden=s.blocked;cursor.current.style.transform='translate3d('+x+'px,'+y+'px,0)'
    let best=small()?47:64,idx=-1
    if(!s.focus)coords.current.forEach((f,i)=>{
      let d=Math.hypot(f.x-x,f.y-y)-f.r-f.z*4-(i===target.current?17:0)
      if(d<best){best=d;idx=i}
    });return idx
  },
  hover,
  show:p=>{if(p==='lost')cursor.current.hidden=true;gesture(p);s.hold=p!=='lost'&&(target.current>=0||p!=='open')},
  rotate:(dx,y)=>{if(!s.focus){if(Math.abs(dx)>.003)s.pan=(s.pan||0)+Math.min(.115,Math.max(-.115,dx*2.65));s.tilt+=(.5-y-s.tilt)*.09}},
  scatter:v=>{if(!s.blocked&&(!s.focus||!v)){if(!v)focus(-1);scatter(v)}},
  grab:i=>{if(s.focus||i>=coords.current.length)return false;locked.current=true;focus(i);return true},
  release:()=>{if(locked.current){locked.current=false;releaseRef.current?.()}},
  fire:()=>{if(!s.focus)launch()},error
 },controller.signal)
 if(cameraController===controller&&finish){stop=finish;mode(2)}
 }catch{error()}
}
function zoom(z){s.zoom=Math.max(.68,Math.min(1.36,z))}
function drag(e){
let old=active.get(e.pointerId);if(!old)return
let point=[e.clientX,e.clientY],other=[...active].find(([k])=>k!==e.pointerId)?.[1]
if(other){let dist=p=>Math.hypot(p[0]-other[0],p[1]-other[1]);zoom(s.zoom*dist(point)/Math.max(1,dist(old)))}
else{s.angle+=(point[0]-old[0])*.009;s.tilt=Math.max(-.32,Math.min(.32,s.tilt+(point[1]-old[1])*.004))}
active.set(e.pointerId,point)
}
const img=(f,i)=>f.url||illustrations[i%3],missing=items.filter(x=>!x.url).map(x=>x.name)
let main=Math.max(0,items.findIndex(x=>x.url))
function tool(k,title,click,on=false){return <button title={title} aria-label={title} onClick={click} className={on?'on':''}>{icon(k)}</button>}
return <main style={{background:c.sky,'--gold':c.light} as any} className={(viewing?'recipient ':'')+'act-'+act+' theme'+prefs.theme+' '+(open?'editing ':'')+(intro?'intro ':'')+(egg?'egg ':'')+(!webgl?'flat':'')}>
<div className={spread?"world expanded":"world"}><canvas ref={bg} id="land"/>
<div id="floor"/>
<div className="dusk"/><div className="scene" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);active.set(e.pointerId,[e.clientX,e.clientY])}} onPointerMove={drag} onLostPointerCapture={e=>active.delete(e.pointerId)} onWheel={e=>zoom(s.zoom*Math.exp(-e.deltaY*.001))}>
{webgl&&<World camera={!!cam}/>}</div>
<canvas ref={sparkles} className="twinkles"/><div className="veil"/><header><div className="sub">✦　{c.subtitle}</div><h1>{c.title.split(' ').slice(0,-1).join(' ')} <i>{c.title.split(' ').pop()}</i></h1>
{prefs.countdown&&<div className="date">{date}</div>}
<div className="wish"><strong>{prefs.greeting.replaceAll('{to}',()=>prefs.to)}</strong><p>{prefs.message}</p><em>{prefs.from&&'—　'+prefs.from}</em></div></header>
<nav>{!viewing&&<button className="make" title="制作我的树" onClick={startEdit}>{icon('edit')}<span>编辑</span></button>}
{!viewing&&<button title="分享" className="cloudBtn" onClick={openShare}>{icon('share')}<span>分享</span></button>}
{!offline&&c.gestures&&navigator.mediaDevices&&tool('hand',cam?'关闭手势':'开启手势',camera,!!cam)}
{track&&tool('music',playing?'暂停圣诞音乐':'播放圣诞音乐',toggle,playing)}
{document.fullscreenEnabled&&tool('full','全屏',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())}
{tool('reset','重置视角',()=>{flourish.current?.kill();changeSpread(false);gsap.to(s,{p:0,flash:0,duration:.5,overwrite:'auto'});gsap.to(s,{angle:0,tilt:0,zoom:1,duration:.7})})}</nav>
{prefs.egg&&<button hidden={spread} id="star" title="长按一秒" aria-label="长按星星" onContextMenu={e=>e.preventDefault()} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);press=setTimeout(()=>end(true),1000)}} onLostPointerCapture={()=>clearTimeout(press)}>{!webgl&&'★'}</button>}
{items.map((f,i)=><button key={i} className="photo" aria-label={f.label||f.name} onClick={()=>focus(i)} onPointerEnter={e=>{if(e.pointerType==='mouse')s.hold=true}} onPointerLeave={()=>s.hold=false}><img draggable="false" src={img(f,i)}/></button>)}
<div className="handbar">
<button className="hand-toggle" disabled={offline||!navigator.mediaDevices?.getUserMedia} onClick={camera}>{icon('hand')}{cam===2?(pose==='lost'?'请举起手':'关闭手势'):cam===1?'取消加载':!offline&&navigator.mediaDevices?.getUserMedia?'开启手势':'请点按操作'}</button>
{signs.map(([id,emoji,text])=><button key={id} className={(pose==='hold'?'grab':pose)===id?'lit':''} title={id==='grab'?'食指对准相框，捏合时收起后三指':id==='peace'?'食指和中指比耶，开启烟花秀':text} onClick={()=>{if(id==='peace')launch();else if(id==='grab')note('食指对准相框，收起后三指，拇指食指捏合抓取，松开放回');else scatter(id==='open')}}><span>{emoji}</span>{text}</button>)}
</div>
<footer><button onClick={()=>scatter(!spread)}>{icon('spread')}{spread?'聚合':'散开'}</button><button className="launch" onClick={launch}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round"><path d="M12 2v5m0 7v3M2 10h5m10 0h5M5 3l4 4m6 6 4 4M19 3l-4 4m-6 6-4 4M12 21v1M3 14h.3M21 6h.3"/></svg>烟花</button><div>拖动旋转　·　点击照片{prefs.egg?'　·　长按星星':''}</div></footer></div>
{intro&&<button id="skip" onClick={skip}>跳过开场　›</button>}
{index>=0&&<section onClick={close} onTouchStart={e=>swipe=e.touches[0].clientX} onTouchEnd={e=>{let dx=e.changedTouches[0].clientX-swipe;if(Math.abs(dx)>44)step(dx>0?-1:1)}}>
<article onClick={e=>e.stopPropagation()}><img key={index} className="big" src={img(items[index],index)}/><p>{items[index].label}</p>{cam===2&&locked.current&&<div className="release">🤏　松开手指放回照片</div>}<small className="counter">{index+1}　/　{items.length}</small><div className="controls">{items.length>1&&<button title="上一张" onClick={()=>step(-1)}>‹</button>}{tool('close','关闭',close)}{items.length>1&&<button title="下一张" onClick={()=>step(1)}>›</button>}</div></article></section>}
{egg&&<section className="ending" onClick={close}><img src={img(items[main],main)}/><p>{words}</p><small>轻触返回</small></section>}
{open&&<Studio {...{prefs,change,items,save,close,tool,previewShow,exportPage:openShare,recover,playing,toggle,note,scatter,spread,tab,setTab,preset:PRESET}}/>}
{!open&&!sharing&&!intro&&!egg&&index<0&&editing&&<button className="sync" onClick={openShare}>{stale?'有新版，请刷新':dirty?'修改待同步 · 点击保存':'共同编辑 · 分享'}</button>}
{sharing&&<Share close={()=>showShare(false)} {...{items,prefs,dirty,done:finished}}/>}
{act!=='idle'&&<section className="theatre" onClick={e=>{if(e.target===e.currentTarget&&act==='letter')leave()}}>
{act==='letter'?<div className="finale"><Letter prefs={prefs}/><div className="encore"><button onClick={()=>{clearShow();fire(reduced);scene('show');timeline.current=gsap.delayedCall(reduced?1.4:8.1,()=>scene('letter'))}}>再看一次</button><button onClick={leave}>{showPreview.current?'返回编辑':'回到圣诞树'}</button></div></div>:<button className="skipshow" onClick={()=>{timeline.current?.kill();clearShow();s.collapse=1;scene('letter')}}>查看祝福</button>}
</section>}
<b ref={cursor} hidden/>{(msg||cam===1)&&<output>{msg||(percent?'手势加载中　'+percent+'%':'请允许使用相机，首次加载手势资源需要一点时间…')}</output>}
</main>}
const root=createRoot(document.getElementById('root'))
async function start(){
 if(cloud.id){
 root.render(<section>正在点亮圣诞树…</section>)
 try{const r=await api('read');shared=r.data;cloud.version=r.version}
 catch(e){root.render(<section><div><p>{e.message}</p><button onClick={()=>location.reload()}>重新加载</button>　<a style={{color:'#ffdb97'}} href="/">制作自己的树</a></div></section>);return}
 }else if(!viewing&&!offline){
 try{let last=JSON.parse(localStorage[savedKey]);if(last?.id&&last.key)Object.assign(cloud,last)}catch{}
 }
 root.render(<App/>)
}
start()
