// Use palm-relative measurements in camera pixels and time-based confirmation.
export function classify(p,ratio,holding){
 const dist=(a,b)=>Math.hypot((p[a].x-p[b].x)*ratio,p[a].y-p[b].y)
 const palm=Math.max(.025,dist(0,9)*.64+dist(5,17)*.36)
 const gap=dist(4,8)/palm
 const up=[8,12,16,20].map(i=>dist(0,i)>dist(0,i-2)*1.15&&dist(i,i-3)>dist(i-2,i-3)*1.42)
 const total=up.filter(Boolean).length
 const closed=[8,12,16,20].filter(i=>dist(i,0)<dist(i-2,0)*1.06).length>=3
 if(closed&&total<2&&dist(8,5)<.67*palm&&(gap>.36||dist(8,0)<dist(5,0)*1.12))return 'fist'
 if(holding)return gap>.54?'release':'hold'
 if(up[0]&&up[1]&&!up[2]&&!up[3]&&dist(8,12)>.25*palm&&gap>.46)return 'peace'
 if(gap<.345)return 'grab'
 if(total===4&&gap>.56)return 'open'
 return 'aim'
}
export function tracker(actions){
 let last='',since=0,held=false,locked='',lastSeen=0,lastFire=-5000,hot=-1,hotTime=-1e4
 let x=.5,y=.5,old=.5,neutral=0,delay=0
 const clear=()=>{if(held)actions.release();held=false;actions.hover(-1);hot=-1}
 return function input(p,now,ratio){
  if(!p){
   if(now-lastSeen>320){last='';locked='';clear();actions.show('lost')}
   return
  }
  let dt=now-lastSeen,first=dt>245||!lastSeen
  lastSeen=now
  let pose=classify(p,ratio,held),alpha=first?1:1-Math.exp(-dt/35)
  let px=1-p[8].x,py=p[8].y
  if(pose==='grab'||held){px=(px+1-p[4].x)/2;py=(py+p[4].y)/2}
  x+=(Math.min(1,Math.max(0,(px-.105)/.79))-x)*alpha
  y+=(Math.min(1,Math.max(0,(py-.105)/.79))-y)*alpha
  if(pose!==last){since=now;last=pose}
  const duration=now-since
  let near=held?-1:actions.point(x,y)
  if(pose==="grab"&&hot>=0&&now-hotTime<180)near=hot
  else if(near>=0){hot=near;hotTime=now}
  if(now-hotTime>215)hot=-1
  actions.hover(held||pose==='open'||pose==='fist'||pose==='peace'?-1:hot)
  if(!first&&pose==='open'&&!held&&duration>190)
   actions.rotate(old-p[9].x,p[9].y)
  old=p[9].x
  if(pose==='aim'||pose==='release'){if(!neutral)neutral=now;if(now-neutral>90)locked=''}
  else neutral=0
  if(held&&(pose==='fist'||pose==='release')&&duration>=67){
    clear();locked='';delay=now+(pose==='fist'?0:125)
  }
  if(!held&&pose!==locked&&now>=delay){
   if(pose==='fist'&&duration>=72){actions.scatter(false);locked=pose}
   if(pose==='open'&&duration>=115){actions.scatter(true);locked=pose}
   if(pose==='grab'&&duration>=32&&hot>=0){
    held=actions.grab(hot);if(held){actions.hover(-1);locked='';hot=-1}
   }
   if(pose==='peace'&&duration>=190&&now-lastFire>1250){
    actions.fire();lastFire=now;locked=pose
   }
  }
  actions.show(held?'hold':pose)
 }
}
