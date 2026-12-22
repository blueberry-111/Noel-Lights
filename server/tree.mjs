const reply=(value,status=200)=>Response.json(value,{status,headers:{'cache-control':'private,no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer'}})
const idOK=/^[a-f0-9]{32}$/
const uid=()=>crypto.randomUUID().replaceAll('-','')
function clean(body){
 if(!Array.isArray(body.items)||body.items.length<1||body.items.length>30)throw Error()
 const items=body.items.map((item,i)=>{
   if(typeof item.url!=='string'||(item.url&&!/^data:image\/jpeg;base64,/.test(item.url)))throw Error()
   return {url:item.url,label:String(item.label||'').slice(0,80),name:(i+1)+'.jpg'}
 })
 let prefs={}
 for(const [k,len] of Object.entries({to:18,from:18,greeting:60,message:120,ending:80}))
   prefs[k]=String(body.prefs[k]??'').slice(0,len)
 for(const k of ['countdown','egg','sfx'])prefs[k]=!!body.prefs[k]
 for(const [k,max] of Object.entries({density:145,width:134,gifts:90,boxSize:145,variety:100,spark:100,lights:150,flakes:100,skyGlow:135,speed:100,volume:100,theme:2})){
   let n=body.prefs[k];if(!Number.isInteger(n)||n<0||n>max)throw Error()
   prefs[k]=n
 }
 return {items,prefs}
}
export async function handle(req,bucketStore){
 const env={BUCKET:bucketStore}
 const url=new URL(req.url)
if(url.pathname!=='/api/tree'||req.method!=='POST')return reply({},404)
 if(!req.headers.get('content-type')?.startsWith('application/json'))return reply({},415)
 const max=5500000
 if(Number(req.headers.get('content-length'))>max)return reply({},413)
 try{
 let bytes=0,parts=[],dec=new TextDecoder(),reader=req.body.getReader()
 while(true){let {value,done}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>max){await reader.cancel();return reply({},413)}parts.push(dec.decode(value,{stream:true}))}
 const body=JSON.parse(parts.join('')+dec.decode())
 let {op,id,key,version}=body
 const create=op==='create'
 if(create){id=uid();key=uid()}
 if(!idOK.test(id))return reply({},400)
 const path='trees/'+id+'.json',bucket=env.BUCKET
 if(!create){
   let record=await bucket.head(path)
   if(!record||record.customMetadata.revoked)return reply({},404)
   if(op==='read'){
     if(key&&record.customMetadata.key!==key)return reply({},403)
     if(record.etag===version)return reply({unchanged:true})
     let result=await bucket.get(path)
     if(!result||result.customMetadata.revoked)return reply({},404)
     return reply({data:await result.json(),version:result.etag})
   }
   if(!key||key!==record.customMetadata.key)return reply({},403)
   if(record.etag!==version)return reply({},409)
   if(!['update','revoke'].includes(op))return reply({},400)
 }
 let revoke=op==='revoke'
 let result=await bucket.put(path,revoke?'{}':JSON.stringify(clean(body)),{onlyIf:create?{etagDoesNotMatch:'*'}:{etagMatches:version},customMetadata:revoke?{revoked:'1'}:{key}})
 if(!result)return reply({},409)
 return reply({id,key,version:result.etag})
 }catch(e){console.warn(e.name,e.message.slice(0,100));return reply({error:'invalid'},400)}
}