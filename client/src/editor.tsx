import React,{useState,useRef} from 'react'
import {Letter} from "./stage"
import c from './config'
import {card} from './art'
import {chime} from './magic'
const tabs=['场景','照片','祝福','声音']
export function Studio({prefs:q,change,items,save,close,tool,previewShow,exportPage,recover,playing,toggle,note,scatter,spread,tab,setTab,preset}){
const target=useRef(-1),file=useRef<HTMLInputElement>(null)
const panel=useRef(null)
React.useEffect(()=>{
 let vv=window.visualViewport
 if(!vv)return
 function adjust(){
  if(!panel.current)return
  panel.current.style.setProperty('--view',vv.height+'px')
  panel.current.style.setProperty('--vtop',vv.offsetTop+'px')
 }
 adjust();vv.addEventListener('resize',adjust);vv.addEventListener('scroll',adjust)
 return ()=>{vv.removeEventListener('resize',adjust);vv.removeEventListener('scroll',adjust)}
},[])
let [busy,setBusy]=useState(false),[reset,setReset]=useState(false)
function range(key,label,min=0,max=100,unit='%'){
return <label className="slider"><span>{label}</span><input aria-label={label} type="range" min={min} max={max} value={q[key]} style={{'--amount':(q[key]-min)/(max-min)*100+'%'} as any} onChange={e=>change({[key]:+e.target.value})}/><span>{q[key]}{unit}</span></label>
}
function field(key,title,max,rows=0){
const props={value:q[key],maxLength:max,onChange:e=>change({[key]:e.target.value})}
return <label className="field"><span>{title}{rows>0&&<small>{q[key].length} / {max}</small>}</span>{rows?<textarea rows={rows} {...props}/>:<input {...props}/>}</label>
}
function flip(key,title){
return <button className="toggle" role="switch" aria-checked={q[key]} onClick={()=>{change({[key]:!q[key]});if(key==='sfx'&&!q[key])chime('on')}}>{title}<span/></button>
}
function move(i,j){
let a=items.slice();a.splice(i,1);a.splice(j,0,items[i]);save(a)
}
async function files(e){
let arr=items.slice(),count=0
setBusy(true)
try{
for(let f of Array.from(e.target.files) as File[]){
if(!['image/jpeg','image/png','image/webp'].includes(f.type)){note('请选择 JPG、PNG 或 WebP 图片');continue}
let i=target.current<0?arr.findIndex(x=>!x.url):target.current
if(i<0)i=arr.length
if(i>=30){note('最多可挂 30 张照片');break}
let im=new Image(),object=URL.createObjectURL(f)
let url
try{
 im.src=object;await im.decode()
 let cv=document.createElement('canvas'),scale=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight))
 cv.width=Math.max(1,Math.round(im.naturalWidth*scale));cv.height=Math.max(1,Math.round(im.naturalHeight*scale))
 let g=cv.getContext('2d');g.fillStyle='#fff5dc';g.fillRect(0,0,cv.width,cv.height);g.drawImage(im,0,0,cv.width,cv.height)
 const blob=await new Promise<Blob>(res=>cv.toBlob(res,'image/jpeg',.88))
 cv.width=0
 url=await new Promise((res,rej)=>{let reader=new FileReader();reader.onload=()=>res(reader.result);reader.onerror=rej;reader.readAsDataURL(blob)})
}finally{im.removeAttribute("src");URL.revokeObjectURL(object)}
arr[i]={url,label:arr[i]?.label||'',name:f.name}
count++;if(target.current>=0)break;await new Promise(resolve=>requestAnimationFrame(resolve))
}
}catch{note('部分照片读取失败，请尝试其他图片')}
finally{if(count)save(arr);e.target.value='';setBusy(false)}
}
const replace=i=>{target.current=i;file.current.multiple=i<0;file.current.click()}
const groups=[['density','width','gifts','boxSize','variety','spark','lights','flakes','skyGlow','speed','theme'],[],['to','from','greeting','message','ending','countdown','egg'],['volume','sfx']]
return <section ref={panel} className={"scrim page"+tab} onClick={close}>
<aside className={tab===1||tab===2?"writing":""} role="dialog" aria-label="制作我的树" onClick={e=>e.stopPropagation()}>
<div className="topline"><div><small>✦　NOËL ATELIER</small><h2>制作我的树</h2></div>{tool('close','关闭编辑',close)}</div>
<div className="tabs">{tabs.map((t,i)=><button key={t} className={tab===i?'chosen':''} onClick={()=>{setTab(i);setReset(false)}}>{t}</button>)}</div>
<div className="inside" key={tab}>
{tab===0&&<>
<h3>冬夜配色</h3>
<div className="palettes">{['极光蓝','暮光紫','松石绿'].map((v,i)=><button key={v} aria-pressed={q.theme===i} onClick={()=>change({theme:i})}><span/>{v}</button>)}</div>
<h3>树形与礼物</h3>
{range('density','枝叶浓密度',35,145)}{range('width','树冠宽度',80,134)}{range('gifts','树下礼盒',0,90,' 个')}{range('boxSize','礼盒尺寸',45,145)}{range('variety','大小差异')}
<h3>光影与飘雪</h3>
{range('spark','梦幻星光')}{range('lights','灯串亮度',0,150)}{range('skyGlow','极光亮度',0,135)}{range('flakes','飘雪量')}{range('speed','自转速度')}
<button className="preview" onClick={()=>scatter(!spread)}>✧　{spread?'聚合成树':'预览星光散开'}</button>
</>}
{tab===1&&<>
<input ref={file} hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={files}/>
<button className="upload" disabled={busy} onClick={()=>replace(-1)}>{busy?'正在读取…':'＋　选择照片'}<small>JPG · PNG · WebP　最多 30 张</small></button>
<label className="restore">导入旧版分享 HTML<input hidden type="file" accept=".html" onChange={recover}/></label><h3>树上的回忆　{items.length} / 30</h3>
{items.map((f,i)=><div className="entry" key={i}>
<button className="thumb" title="替换照片" disabled={busy} onClick={()=>replace(i)}><img src={f.url||card(i)}/><span>替换</span></button>
<div><div className="order"><small>{String(i+1).padStart(2,'0')}　{!f.url?'插画':i===items.findIndex(x=>x.url)?'彩蛋主图':'照片'}</small>
<button title="上移" disabled={!i||busy} onClick={()=>move(i,i-1)}>↑</button><button title="下移" disabled={i===items.length-1||busy} onClick={()=>move(i,i+1)}>↓</button><button title="移除" disabled={items.length===1||busy} onClick={()=>save(items.filter(x=>x!==f))}>×</button></div>
<input maxLength={60} disabled={busy} aria-label={'照片说明 '+(i+1)} placeholder="写下这张照片的故事" value={f.label} onChange={e=>save(items.map((x,j)=>i===j?{...x,label:e.target.value}:x))}/></div>
</div>)}
{items.some(x=>!x.url)&&<p>未找到 {items.filter(x=>!x.url).map(x=>x.name).join('、')}，已用插画代替。新照片会先填入插画位置。</p>}
</>}
{tab===2&&<>
<Letter prefs={q} mini/>
<button className="seeShow" onClick={previewShow}>✧　预览烟花与祝福</button>
<div className="names">{field('to','送给',12)}{field('from','署名',12)}</div>
{field('greeting','问候语',36)}
{field('message','烟花后的祝福',76,3)}
<div className="picks">{['愿每一场雪，都有你在身边。','把这一夜的星光，全都送给你。','愿我们年年都能一起过圣诞。'].map((v,i)=><button key={i} onClick={()=>change({message:v})}>{['初雪','星光','相伴'][i]}</button>)}</div>
<p>点选短句可替换正文。问候语中的 {'{to}'} 会自动显示对方名字。</p>
{flip('countdown','圣诞倒计时')}
{flip('egg','长按星顶开启彩蛋')}
{q.egg&&field('ending','彩蛋寄语',52,3)}
</>}
{tab===3&&<>
<h3>圣诞八音盒</h3>
<button className="song" onClick={toggle}><div className={playing?'disc spin':'disc'}>♫</div><div>铃儿响叮当<small>Jingle Bells　·　循环播放</small></div><span>{playing?'暂停':'播放'}</span></button>
{range('volume','音乐音量')}
<h3>互动音效</h3>
{flip('sfx','星光与烟花音效')}<p>互动时响起铃音，烟花秀包含升空、绽放和余火声。</p>
<button disabled={!q.sfx} className="preview" onClick={()=>chime('scatter')}>♫　试听星光与烟花音效</button>
</>}
{reset?<div className="confirm">恢复本页默认设置？<button onClick={()=>setReset(false)}>取消</button><button onClick={()=>{if(tab===1)save(preset);else change(Object.fromEntries(groups[tab].map(k=>[k,c[k]])));setReset(false)}}>恢复</button></div>:<button className="restore" onClick={()=>setReset(true)}>恢复本页默认设置</button>}
</div>
<div className="bar"><small>分享前仅本地</small><button disabled={busy} onClick={exportPage}>保存与分享</button><button onClick={close}>完成</button></div>
</aside></section>
}
