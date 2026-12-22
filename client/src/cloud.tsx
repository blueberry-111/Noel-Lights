import React,{useState,useEffect} from 'react'
import QRCode from 'qrcode'
const q=new URLSearchParams(location.search),fragment=new URLSearchParams(location.hash.slice(1))
export const offline=location.protocol==='file:'
export const embedded=offline?JSON.parse(document.getElementById('shared').textContent):null
const base=location.origin+'/'
export const cloud={id:q.get('tree')||location.pathname.match(/^\/t\/([a-f0-9]{32})$/)?.[1],key:fragment.get('edit'),version:'',demo:q.has('demo')||location.pathname==='/snow'}
export const editing=!!cloud.id&&!!cloud.key
export const viewing=!!embedded||cloud.demo||!!cloud.id&&!cloud.key
export const links=()=>[base+'t/'+cloud.id,base+'?tree='+cloud.id+'#edit='+cloud.key,base]
export async function api(op,body={}){
 const res=await fetch('/api/tree',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...cloud,...body,op}),cache:'no-store'})
 if(!res.ok)throw Error(({403:'协作密钥无效，请使用完整的协作链接。',404:'这棵树已撤销或链接不完整。',409:'有人先更新了这棵树。为避免覆盖，请另存为新树，或重新加载协作版。',413:'照片总量过大，请减少几张照片。'})[res.status]||'未能完成操作，请检查网络后重试。')
 return res.json()
}
async function resize(items){
 let output=[],count=items.filter(x=>x.url).length,size=Math.min(1600,Math.round(Math.sqrt(12500000/Math.max(1,count))))
 for(let item of items){
   let url=''
   if(item.url){
     let im=new Image();im.src=item.url;await im.decode()
     let cv=document.createElement('canvas'),scale=Math.min(1,size/Math.max(im.naturalWidth,im.naturalHeight))
     cv.width=Math.max(1,Math.round(im.naturalWidth*scale));cv.height=Math.max(1,Math.round(im.naturalHeight*scale))
     let ctx=cv.getContext('2d');ctx.fillStyle='#fff8ee';ctx.fillRect(0,0,cv.width,cv.height);ctx.drawImage(im,0,0,cv.width,cv.height)
     im.removeAttribute('src')
     let blob:Blob
     for(let quality of [.84,.74,.62,.48,.35]){
       blob=await new Promise<Blob>((ok,no)=>cv.toBlob(b=>b?ok(b):no(Error('请减少照片数量后重试')),'image/jpeg',quality))
       if(blob.size*4/3+32<=4930000/count)break
     }
     cv.width=0
     url=await new Promise<string>((ok,no)=>{let reader=new FileReader();reader.onload=()=>ok(String(reader.result));reader.onerror=no;reader.readAsDataURL(blob)})
   }
   output.push({url,label:item.label})
 }
 return output
}
export function Share({close,items,prefs,done,dirty}){
 let [status,set]=useState(''),[mode,select]=useState(cloud.id?0:2),[busy,wait]=useState(false),[qr,image]=useState(''),[confirm,ask]=useState(false),[ver,refresh]=useState(0)
 let url=offline?'https://noel-lights.netlify.app/':links()[mode]
 async function download(){
  wait(true);set('正在打包照片…')
  try{
   const data={items:await resize(items),prefs}
   const doc=document.documentElement.cloneNode(true) as Element
   doc.querySelector('#root').replaceChildren()
   doc.querySelector('#shared').textContent=JSON.stringify(data).replaceAll('<',String.fromCharCode(92)+'u003c')
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob(['<!doctype html>',doc.outerHTML],{type:'text/html;charset=utf-8'}))
   a.download='Noel-Gift.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
   set('已导出，可以将 HTML 文件发给朋友。')
  }catch{set('导出失败，请减少照片后重试。')}finally{wait(false)}
 }
 useEffect(()=>{image('');set('');QRCode.toDataURL(url,{width:540,margin:4,errorCorrectionLevel:'M'}).then(image)},[url])
 async function publish(op){
   wait(true);set('正在准备…')
   try{
     const result=await api(op,op==='revoke'?{}:{items:await resize(items),prefs})
     if(op==='revoke'){
       cloud.id=cloud.key=null;cloud.version='';localStorage.removeItem('noelLatest');ask(false);select(2);history.replaceState(null,'','/');done();set('旧链接已停用。')
     }else{
       Object.assign(cloud,result)
       try{localStorage.noelLatest=JSON.stringify(result)}catch{}
       if(editing)history.replaceState(null,'',links()[1])
       done();select(0);set('已保存，朋友刷新后可见。')
     }
     refresh(v=>v+1)
   }catch(e){set(e.message||'上传失败，请检查网络。')}
   finally{wait(false)}
 }
 async function copy(){
   let el=document.querySelector<HTMLInputElement>('#link');el.select();el.setSelectionRange(0,el.value.length)
   try{await navigator.clipboard.writeText(url);set('已复制，可粘贴到微信。')}
   catch{set(document.execCommand('copy')?'已复制，可粘贴到微信。':'请长按链接复制。')}
 }
 if(offline)return <section className="share"><div className="sharebox"><button className="x" onClick={close}>×</button><h2>保存圣诞树</h2><p>本地版可导出包含照片与祝福的互动 HTML，照片不会上传。</p><div className="publish"><button disabled={busy} onClick={download}>导出分享版 HTML</button></div><p role="status">{status}</p><p>要用相机手势或生成网址，请打开在线版。可在「照片」中导入刚导出的 HTML。</p><a href={url} target="_blank" rel="noreferrer" style={{color:'#ffda94'}}>打开在线版</a></div></section>
 return <section className="share"  onClick={()=>!busy&&close()}><div className="sharebox" onClick={e=>e.stopPropagation()}>
 <button className="x" disabled={busy} onClick={close}>×</button><small>✦　AURORA NOËL</small><h2>分享圣诞树</h2>
 <p>点击生成或更新后，压缩照片和祝福会上传。拿到链接的人都能查看，请只分享给信任的人。</p>
 <div className="publish"><button disabled={busy} onClick={()=>publish(cloud.id?'update':'create')}>{cloud.id?(dirty?'保存修改并更新':'更新原链接'):'生成我的分享链接'}</button>
 {cloud.id&&<button disabled={busy} onClick={()=>publish('create')}>另存为新树</button>}</div>
 {cloud.id&&dirty&&<p className="notice">当前修改尚未同步，原链接仍显示上次保存的版本。</p>}
 <div className="tabs">{['仅观看','共同编辑','空白模板'].map((v,i)=><button key={i} className={mode===i?'chosen':''} disabled={i!==2&&!cloud.id} onClick={()=>select(i)}>{v}</button>)}</div>
 <p>{['可互动，不能修改。可转发给朋友。','持有者能改照片、改祝福或撤销分享。请自己留存此链接，谨慎转发。','大家各做自己的树。不会带上你上传的照片。'][mode]}</p>
 {qr&&<img alt="分享二维码" src={qr}/>}
 <div className="copy"><input id="link" readOnly value={url} onClick={e=>e.currentTarget.select()}/><button onClick={copy}>复制链接</button></div>
 <p role="status">{status||'长按二维码保存，或截图发到微信。'}</p>
 {cloud.id&&(confirm?<div><button onClick={()=>ask(false)}>取消</button>　<button disabled={busy} onClick={()=>publish('revoke')}>确认移除云端内容并停用链接</button></div>:<button className="muted" onClick={()=>ask(true)}>撤销这棵树的分享</button>)}
 </div></section>
}
