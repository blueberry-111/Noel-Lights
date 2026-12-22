const endpoint='https://noel-lights.netlify.app/api/tree'
const error=status=>Response.json({error:'share failed'},{status})
export async function relay(req,send=fetch){
 if (req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return error(415)
 if(req.headers.get('origin')!==new URL(req.url).origin||req.headers.get('x-noel-share')!=='public-v1')return error(403)
 const parts=[]
 let length=0
 try{
  for await (const chunk of req.body){
   length+=chunk.length
   if(length>5500000)return error(413)
   parts.push(chunk)
  }
  const data=Buffer.concat(parts)
  const {op}=JSON.parse(data.toString())
  if(!['create','read','update','revoke'].includes(op))return error(400)
  const upstream=await send(endpoint,{method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},body:data,signal:AbortSignal.timeout(55000)})
  if(!upstream.ok)return error(upstream.status)
  return Response.json(await upstream.json(),{headers:{'Cache-Control':'no-store'}})
 }catch{return error(502)}
}
