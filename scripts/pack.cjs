const fs=require('node:fs'),z=require('node:zlib')
const root='site/hand/'
let sizes=[]
for(const [i,f] of ['vision_wasm_internal.wasm','hand.task'].entries()){
 const buf=z.gzipSync(fs.readFileSync(root+f),{level:9})
 const step=805000
 let parts=[]
 for(let j=0;j<buf.length;j+=step){
  const name='v2-'+i+'-'+(j/step)+'.bin'
  fs.writeFileSync(root+name,buf.subarray(j,j+step));parts.push(name)
 }
 sizes.push({parts,size:buf.length})
}
console.log(sizes)
fs.writeFileSync(root+'fast.js','const packs='+JSON.stringify(sizes)+';\n'+fs.readFileSync('scripts/workerfast.js','utf8'))
