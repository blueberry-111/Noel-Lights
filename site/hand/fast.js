const packs=[{"parts":["v2-0-0.bin","v2-0-1.bin","v2-0-2.bin","v2-0-3.bin"],"size":2899604},{"parts":["v2-1-0.bin","v2-1-1.bin","v2-1-2.bin","v2-1-3.bin","v2-1-4.bin","v2-1-5.bin","v2-1-6.bin","v2-1-7.bin"],"size":5813795}];
let model
onmessage=async({data})=>{
 const {frame,time}=data
 try{
  if(!frame){
   const zipped=typeof DecompressionStream==='function'
   let total=zipped?packs[0].size+packs[1].size:17393137
   let progress=0,reported=-1
   async function load(url){
    for(let k=0;k<3;k++){
     let size=0,controller=new AbortController(),timeout
     const refresh=()=>{clearTimeout(timeout);timeout=setTimeout(()=>controller.abort(),40000)}
     try{
      refresh()
      const r=await fetch('/hand/'+url,{signal:controller.signal})
      if(!r.ok)throw Error('HTTP '+r.status)
      const reader=r.body.getReader(),bytes=[]
      for(;;){
       const {done,value}=await reader.read()
       if(done)break
       refresh();bytes.push(value);size+=value.length;progress+=value.length
       const pc=Math.min(99,Math.floor(progress*100/total))
       if(pc>reported){postMessage({progress:pc});reported=pc}
      }
      return new Blob(bytes)
     }catch(e){progress-=size;if(k===2)throw e}finally{clearTimeout(timeout)}
    }
   }
   const library=import('/hand/vision_bundle.mjs')
   const names=zipped?packs.flatMap(x=>x.parts):['vision_wasm_internal.wasm','hand.task']
   let next=0,parts=[]
   async function run(){
    while(next<names.length){let i=next++;parts[i]=await load(names[i])}
   }
   await Promise.all(Array.from({length:4},run))
   async function asset(i){
    if(!zipped)return parts[i].arrayBuffer()
    const start=i?packs[0].parts.length:0
    const data=new Blob(parts.slice(start,start+packs[i].parts.length))
    if(data.size!==packs[i].size)throw Error('truncated')
    return new Response(data.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
   }
   const [{HandLandmarker},bin,task]=await Promise.all([library,asset(0),asset(1)])
   const wasm=URL.createObjectURL(new Blob([bin],{type:'application/wasm'}))
   try{
    model=await HandLandmarker.createFromOptions({wasmLoaderPath:'/hand/vision_wasm_internal.js',wasmBinaryPath:wasm},{
     baseOptions:{modelAssetBuffer:new Uint8Array(task),delegate:'CPU'},runningMode:'VIDEO',numHands:1,minHandDetectionConfidence:.48,minHandPresenceConfidence:.48,minTrackingConfidence:.48})
   }finally{URL.revokeObjectURL(wasm)}
   postMessage({ready:true})
  }else postMessage({points:model.detectForVideo(frame,time).landmarks[0]||null})
 }catch(err){postMessage({error:String(err)})}finally{frame?.close()}
}
