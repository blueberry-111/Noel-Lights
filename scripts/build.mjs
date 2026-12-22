import fs from 'node:fs'
let html=fs.readFileSync('client/dist/index.html','utf8').replace(/data:audio\/mpeg;base64,[\w/+]+=*/g,x=>x.length>500000?'/noel.mp3':x).replace('new Audio("/noel.mp3")','Object.assign(new Audio(),{preload:"none",src:"/noel.mp3"})')
console.log(html.length,html.includes('/noel.mp3'))
fs.writeFileSync('site/index.html',html)
fs.copyFileSync('client/public/noel.mp3','site/noel.mp3')
fs.copyFileSync('client/dist/index.html','offline/Noel-Lights.html')
await import('./pack.cjs')
