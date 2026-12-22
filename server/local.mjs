import http from 'node:http'
import {readFile} from 'node:fs/promises'
import {relay} from './relay.mjs'
const portArg=process.argv.indexOf('--port')
const port=Number(portArg>0?process.argv[portArg+1]:process.env.PORT||4173)
if(!Number.isInteger(port)||port<1||port>65535)throw Error('请指定有效端口')
const origin='http://127.0.0.1:'+port
const mime={html:'text/html; charset=utf-8',mp3:'audio/mpeg',mjs:'text/javascript',js:'text/javascript',wasm:'application/wasm'}
http.createServer(async(req,res)=>{
 try{
  const path=new URL(req.url,origin).pathname
  if(req.headers.host!=='127.0.0.1:'+port&&req.headers.host!=='localhost:'+port){res.writeHead(403);return res.end()}
  if(path==='/api/share'&&req.method==='POST'){
   const result=await relay(new Request('http://'+req.headers.host+path,{method:'POST',headers:req.headers,body:req,duplex:'half'}))
   res.writeHead(result.status,Object.fromEntries(result.headers))
   return res.end(await result.text())
  }
  const file=['/','/snow','/index.html'].includes(path)||/^\/t\/[a-f0-9]{32}$/.test(path)?'/index.html':path
  if(!/^\/(index\.html|noel\.mp3|hand\/[\w-]+\.[a-z]+)$/.test(file))throw Error()
  const buf=await readFile(new URL('../site'+file,import.meta.url))
  res.writeHead(200,{'Content-Type':mime[file.split('.').pop()]||'application/octet-stream'})
  res.end(buf)
 }catch{res.writeHead(404);res.end()}
}).listen(port,'127.0.0.1',()=>console.log('打开 '+origin+'  编辑保存在本机，点击上传后可生成公网链接。按 Ctrl+C 停止。'))
