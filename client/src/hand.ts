import {tracker} from './recognize'
export async function hands(actions,signal){
 const video=document.createElement('video')
 let stream,worker,detector,id,stopped=false,busy=false,prev=-1,last=-1000
 let input=tracker(actions)
 function stop(){
  stopped=true;cancelAnimationFrame(id)
  stream?.getTracks().forEach(t=>t.stop());video.srcObject=null
  worker?.terminate();detector?.close();input(null,performance.now()+1000)
 }
 signal.addEventListener('abort',stop,{once:true})
 const result=points=>{
  if(stopped)return
  busy=false
  if(actions.paused())return
  input(points,performance.now(),video.videoWidth/video.videoHeight)
 }
 function fail(){if(!stopped){stop();actions.error()}}
 try{
  video.playsInline=true;video.muted=true
  stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:384},height:{ideal:288},frameRate:{ideal:24,max:30}},audio:false})
  if(stopped){stop();return}
  video.srcObject=stream;await video.play()
  stream.getVideoTracks()[0].onended=fail
  try{
   if(!window.OffscreenCanvas||!window.createImageBitmap)throw Error()
   worker=new Worker('/hand/fast.js')
   await new Promise<void>((ok,no)=>{
    let timer=setTimeout(()=>no(Error('timeout')),210000)
    worker.onmessage=e=>{if('progress' in e.data){actions.progress(e.data.progress);return}clearTimeout(timer);e.data.ready?ok():no(Error(e.data.error))}
    worker.onerror=()=>{clearTimeout(timer);no(Error())}
    worker.postMessage({})
   })
   worker.onmessage=e=>e.data.error?fail():result(e.data.points)
   worker.onerror=fail
  }catch{
   worker?.terminate();worker=null
   if(stopped)return
   const url='/hand/vision_bundle.mjs'
   const {HandLandmarker}=await import(/* @vite-ignore */ url)
   detector=await HandLandmarker.createFromOptions({wasmLoaderPath:'/hand/vision_wasm_internal.js',wasmBinaryPath:'/hand/vision_wasm_internal.wasm'},{baseOptions:{modelAssetPath:'/hand/hand.task'},runningMode:'VIDEO',numHands:1,minTrackingConfidence:.48})
  }
  if(stopped){detector?.close();return}
  const frame=async now=>{
   if(stopped)return
   id=requestAnimationFrame(frame)
   if(document.hidden||actions.paused()||busy||video.readyState<2||video.currentTime===prev||now-last<(worker?42:84))return
   last=now;prev=video.currentTime;busy=true
   try{
    if(worker){
     let img=await createImageBitmap(video,{resizeWidth:320,resizeHeight:Math.round(320*video.videoHeight/video.videoWidth),resizeQuality:"low"}).catch(()=>createImageBitmap(video))
     if(stopped){img.close();return}
     worker.postMessage({frame:img,time:now},[img])
    }else result(detector.detectForVideo(video,now).landmarks[0])
   }catch{fail()}
  }
  id=requestAnimationFrame(frame)
  return stop
 }catch(err){stop();throw err}
}
