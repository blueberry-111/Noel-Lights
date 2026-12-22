import {silence,playShow} from './fireAudio'
import {chime} from './magic'
const palettes=[['#ffd895','#ff9155','#fffbc5'],['#61efff','#658bff','#eafcff'],['#ff6ca6','#ffbcdd','#ffe3a5'],['#8efadc','#ffb473','#fcf8e3'],['#c394ff','#fb62ab','#ffe989']]
let sequence=0,queue=[],last=-10000
const rand=Math.random,pi=Math.PI
// Pre-render a soft luminous coma for each kind of shell.
const halos=palettes.map(([color])=>{
 const tile=document.createElement('canvas');tile.width=tile.height=48
 const ctx=tile.getContext('2d'),g=ctx.createRadialGradient(24,24,0,24,24,24)
 g.addColorStop(0,'white');g.addColorStop(.12,'#fffbe5ee');g.addColorStop(.25,color+'88')
 g.addColorStop(.5,color+'31');g.addColorStop(1,color+'00')
 ctx.fillStyle=g;ctx.fillRect(0,0,48,48)
 return tile
})
function pollen(){
 return Array.from({length:innerWidth<740?365:720},(_,j)=>{
  const a=pi*2*rand(),r=(.15+rand()**.64)*(.91+.16*rand())
  return {x:r*Math.cos(a),y:r*Math.sin(a)*.89,life:1.14+rand()*1.36,phase:rand()*pi*2,delay:rand()*.31,size:rand()**4,fall:.065+rand()*.19}
 })
}
function scatterDust(g,b,x,y,R,age){
 const heart=b.type===2
 g.fillStyle=b.palette[2]
 const mobile=innerWidth<740
 const f=1-Math.exp(-Math.max(0,age)*1.94)
 for(let j=0;j<b.dust.length;j++){
  const v=b.dust[j],t=age-v.delay
  if(t<=0||t>v.life)continue
  const k=(f*(heart?.69:1.08)-v.delay*(1-f)*.83)*R
  const X=x+k*v.x+R*v.phase*.004*t*t,Y=y+k*v.y+R*t*t*v.fall
  const a=Math.min(1,t*6,(v.life-t)*1.68)*(.56+.44*Math.sin(v.phase+t*9))*(heart?.56:1)
  if(a<.06)continue
  g.globalAlpha=a*.93
  const d=1+v.size*1.65
  g.fillRect(X,Y,d,d)
  if(v.size>.55){
   const w=(mobile?8:11)*v.size
   g.drawImage(halos[b.type],X-w,Y-w,2*w,2*w)
   if(v.size>.93&&a>.66){g.fillRect(X-4,Y,10,1);g.fillRect(X,Y-5,1,12)}
  }
 }
}

function shell(x,y,start,type,scale){
 const sparks=[],n=type===0?106:type===1?90:122
 const palette=palettes[type]
 for(let j=0;j<n;j++){
  let a=2*pi*(j+rand()*.77)/n,r=1,vx=Math.cos(a),vy=Math.sin(a),tail=.13+rand()*.092
  if(type===0){r=.64+.62*rand();vy*=.8;tail=.16+.18*rand()}
  if(type===1){r=j%3===0?.53:1;vy*=.79}
  if(type===2){
   vx=Math.sin(a)**3
   vy=-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16
   r=.94+rand()*.08
  }
  if(type===3){a=(j%13)*2*pi/13+rand()*.07;r=.3+rand()*.9;vx=Math.cos(a);vy=Math.sin(a);tail=.18}
  if(type===4){r=.28+rand()*.75;vx*=1.18}
  if(j%8===0)r*=.28
  sparks.push({wind:(rand()-.5)*.18,bend:(rand()-.5)*.4,vx:vx*r,vy:vy*r,color:palette[j%3],life:(type===0?1.9:1.35)+rand()*.58,tw:rand()*pi,drag:1.59+rand()*.78,tail})
 }
 queue.push({dust:pollen(),x,y,start,type,sparks,scale,palette,sounded:false})
}
export function clearShow(){silence();queue.length=0;last=-10000}
export function fire(reduced=false){
 last=performance.now()/1000
 let start=last,offset=sequence++%2
 queue=[]
 if(reduced){shell(.5,.39,start+.35,2,1.4);return}
 // Opening peony, answering pair, crossed launches, golden curtain, heart.
 const score=[
 [.50,.31,2.20,0,1.54],
 [.23,.44,2.89,1+offset*3,1.08],[.77,.39,3.16,4-offset*3,1.19],
 [.42,.22,3.61,3,1.14],[.62,.49,3.97,1,1.28],
 [.18,.33,4.64,0,.95],[.82,.29,4.87,0,.98],
 [.50,.32,5.38,4,1.67],[.5,.42,6.01,2,1.76]]
 for(let [x,y,time,kind,size] of score)shell(x,y,start+time,kind,size)
 playShow();chime('gather')
}
export function drawFireworks(g,w,h){
 if(!queue.length)return
 let t=performance.now()/1000
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
 queue=queue.filter(b=>t-b.start<2.78)
 g.save();g.globalCompositeOperation='lighter';g.lineCap='round'
 let elapsed=t-last
 if(elapsed<1.65&&!reduced){
  const u=Math.min(1,elapsed/1.65),r=Math.min(w,h)*(.34*(1-u*u*(3-2*u))+.009)
  const glow=g.createRadialGradient(w/2,h/2,0,w/2,h/2,r+48)
  glow.addColorStop(0,'#ffffec');glow.addColorStop(.24,'#ffc073ab');glow.addColorStop(1,'#ff925000')
  g.globalAlpha=u*u;g.fillStyle=glow;g.fillRect(0,0,w,h)
 }
 for(let b of queue){
  let age=t-b.start,x=w*b.x,y=h*b.y,R=Math.min(w*.223,h*.199)*b.scale
  if(age<-.65)continue
  
  let color=b.palette[0]
  if(age<0){
   if(reduced)continue
   const u=1+age/.65,first=b.start-last<2.5,py=y+(h*(first?.50:.84)-y)*(1-u)**1.58,px=x+(w*.5-x)*(1-u)**1.46+Math.sin(u*pi)*R*.14
   const drift=(w*.5-x)*.14
   let tail=g.createLinearGradient(px,py,px+drift,py+R*.58);tail.addColorStop(0,'white');tail.addColorStop(.18,color);tail.addColorStop(1,color+'00')
   g.globalAlpha=.97;g.strokeStyle=tail;g.lineWidth=1.75;g.beginPath();g.moveTo(px,py);g.lineTo(px+drift,py+R*.58);g.stroke()
   for(let j=0;j<15;j++){g.globalAlpha=(.5+.45*Math.cos(19*j+age*15));g.fillStyle=color;g.fillRect(px+drift*j/18+Math.sin(j*11+age*7)*j*.5,py+j*R*.052,1.65,1.65)}
   continue
  }
  if(!reduced)scatterDust(g,b,x,y,R,age)
  let glow=g.createRadialGradient(x,y,0,x,y,R*1.1)
  glow.addColorStop(0,'#fff6df');glow.addColorStop(.14,color+'bf');glow.addColorStop(1,color+'00')
  g.globalAlpha=(reduced?.16:.49*Math.exp(-age*4)+.13*Math.exp(-age*1.15));g.fillStyle=glow;g.fillRect(x-R*1.1,y-R*1.1,R*2.2,R*2.2)
  const sprite=halos[b.type]
  for(let v of b.sparks){
   if(age>v.life)continue
   const drag=v.drag,fade=Math.min(1,(v.life-age)*1.4),gravity=b.type===0?.185:.112
   const dt=Math.max(0,age-v.tail),length=reduced?.88:1-Math.exp(-age*drag),prev=reduced?.86:1-Math.exp(-dt*drag)
   const curve=b.type===2||reduced?0:v.bend
   function path(q,l){
    let a=curve*l*l,cs=Math.cos(a),sn=Math.sin(a)
    return [x+R*(l*(cs*v.vx-sn*v.vy)+(reduced?0:v.wind*q*q*.34)),y+R*(l*(sn*v.vx+cs*v.vy)+(reduced?0:gravity*q*q))]
   }
   let [X,Y]=path(age,length),[X0,Y0]=path(dt,prev)
   let [xm,ym]=path((dt+age)/2,(prev+length)/2)
   g.strokeStyle=v.color;g.beginPath();g.moveTo(X0,Y0);g.quadraticCurveTo(xm,ym,X,Y)
   if(v.tw>1.28){g.globalAlpha=.15*fade;g.lineWidth=4.4;g.stroke()}
   g.globalAlpha=fade*.86;g.lineWidth=.75+v.tw*.22;g.stroke()
   if(!reduced&&age>.09&&v.tw>1.06){
    g.fillStyle=v.color
    for(let j=1;j<=(w>760?6:4);j++){
     let q=age-j*.052-v.tw*.026
     if(q<0)continue
     let [sx,sy]=path(q,1-Math.exp(-q*drag))
     g.globalAlpha=(1-j/10)*fade*(.54+.44*Math.cos(v.tw*j*7+age*14))
     g.fillRect(sx+Math.sin(v.tw*j)*j*.46,sy+j*j*.12,1.65,1.65)
    }
   }
   g.fillStyle=v.color;g.globalAlpha=fade*(reduced?.7:.58+.42*Math.sin(age*23+v.tw*9))
   g.fillRect(X-1.2,Y-1.2,2.4,2.4)
   if(v.tw>1.65)g.drawImage(sprite,X-12,Y-12,24,24)
   if(v.tw>2.52){g.fillStyle='#fffbdf';g.fillRect(X-3,Y-.56,6,1.12);g.fillRect(X-.56,Y-3,1.12,6)}
  }
 }
 g.restore()
}
