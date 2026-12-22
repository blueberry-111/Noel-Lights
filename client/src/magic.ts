import {settings as cfg,state as s} from './tree'
let context:AudioContext
export function chime(type){
if(!cfg.sfx)return
try{
context ||= new AudioContext()
if(context.state==='suspended')context.resume()
const melody={launch:[64,71,76,83],bloom:[83,88,92,95],scatter:[65,72,76,81,84,88,93,96],gather:[93,88,84,81,76,72,65],photo:[81,88],egg:[65,69,72,76,81,84,88,93,96,100],on:[76,81,84]}[type]
melody.forEach((k,i)=>{
let t=context.currentTime+.018+i*(type==='egg'?.16:type==='photo'?.067:.087)
for(let mult of [1,2.004,3.015]){
let a=context.createOscillator(),g=context.createGain()
a.frequency.value=440*2**((k-69)/12)*mult
g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.036/mult**2,t+.012);g.gain.exponentialRampToValueAtTime(.00001,t+1.52/mult)
a.connect(g).connect(context.destination);a.start(t);a.stop(t+1.65)
}
})
}catch{}
}
const random=Math.random,pi=Math.PI,stars=Array.from({length:920},(_,i)=>({a:random()*pi*2,f:.25+random()*.9,r:random()**3,x:random(),y:random(),k:random()*15}))
const stamp=(color)=>{
let canvas=document.createElement('canvas');canvas.width=canvas.height=128
let g=canvas.getContext('2d');g.translate(64,64)
let glow=g.createRadialGradient(0,0,0,0,0,64)
glow.addColorStop(0,'white');glow.addColorStop(.11,color+'b0');glow.addColorStop(1,color+'00');g.fillStyle=glow;g.fillRect(-64,-64,128,128)
g.fillStyle='#fff8df';g.beginPath();g.moveTo(0,-63)
for(let j=0;j<4;j++){g.quadraticCurveTo(3,-3,48,0);g.rotate(Math.PI/2)}
g.fill();return canvas
}
const stamps=['#ffbd54','#83eaff','#ffacf7'].map(stamp)
export function magic(el,cx,cy,scale,w,h){
if(!el)return
const d=Math.min(innerWidth<760?1.05:1.22,devicePixelRatio)
if(el.width!==Math.round(w*d)||el.height!==Math.round(h*d)){el.width=Math.round(w*d);el.height=Math.round(h*d)}
let g=el.getContext('2d'),t=s.start,p=Math.min(1,Math.max(0,s.p)),burst=Math.sin(p*pi),top=cy-scale*3.57
g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);g.globalCompositeOperation='lighter'
pearlCloud(g,cx,cy,scale,w,h,t,p)
let strength=cfg.spark/100*(1-s.collapse)
function shine(x,y,r,a,id=0){
if(r<1||a<=0)return
g.globalAlpha=Math.min(1,a);g.drawImage(stamps[id],x-r,y-r,2*r,2*r)
}
for(let i=0;i<96;i++){
let {a,f,r,x,y,k}=stars[i],twinkle=.52+.48*Math.cos(k+t*(.82+f*1.7))
if(i<68)shine(w*x,h*y*.79,(3+r*12)*twinkle,twinkle*strength,i%3)
if(i<48&&t>4&&p<.55){
let l=((t*.21+x)%1),u=a+2*l
shine(cx+scale*Math.sin(u)*(.28+l*.67),top+scale*(l*1.5-.62)+scale*.34*Math.cos(u),(.028+.063*r)*scale*twinkle,Math.sin(pi*l)*strength*(1-s.e)*(1-p*1.7))
}
if(i<95)shine(cx+Math.sin(a)*scale*(.24+2.44*y)*cfg.width/100,cy+(6.43*y-3.04)*scale,scale*(.056+.22*r)*twinkle**2,(1-p)*strength*(1-s.e)*Math.min(1,t-3.6))
if(p>0&&i<72){
 const theta=a+s.angle,rad=scale*(2.1+f)*Math.sqrt(1-(y*1.85-.93)**2)
 shine(cx+Math.sin(theta)*rad,cy+(y-.5)*6.3*scale,(5+15*r)*twinkle,p*twinkle*strength*(1-s.e),0)
}
}
if(t>4&&p<.65){
 g.globalAlpha=1
 g.save();g.translate(cx,top);g.rotate(Math.sin(t*.65)*.08)
 g.globalAlpha=strength*(1-s.e)*Math.min(1,(t-4)*1.7)*(1-p/.65)
 for(let j=0;j<16;j++){
  let r=scale*(j%4===0?.86:j%2?.47:.64)*(1+.096*Math.cos(t*2.1+j))
  let beam=g.createLinearGradient(0,0,r,0)
  beam.addColorStop(0,'#ffffea');beam.addColorStop(.46,'#ffe3a3bc');beam.addColorStop(1,'#ffbe6700')
  g.fillStyle=beam;g.beginPath();g.moveTo(0,-scale*.031);g.lineTo(r,0);g.lineTo(0,scale*.031);g.fill()
  g.rotate(pi/8)
 }
 g.restore()
}
let u=(t%10)/2.1
if(u<1){
let X=w*(.94-.52*u),Y=h*(.012+.31*u)
g.globalAlpha=Math.sin(u*pi)*strength
let gradient=g.createLinearGradient(X,Y,X+w*.15,Y-h*.09);gradient.addColorStop(0,'#ffeecd');gradient.addColorStop(1,'#a5d3ff00')
g.strokeStyle=gradient;g.lineWidth=1.3;g.beginPath();g.moveTo(X,Y);g.lineTo(X+w*.15,Y-h*.09);g.stroke()
shine(X,Y,15,Math.sin(u*pi)*strength)
}
}
const pearls=['#ffc27b','#ffac95','#ffe8b5','#b8dcff','#fff8d8'].map(color=>{
 const a=document.createElement('canvas');a.width=a.height=96
 const b=a.getContext('2d')
 let glow=b.createRadialGradient(48,48,9,48,48,48)
 glow.addColorStop(0,color+'a0');glow.addColorStop(.4,color+'39');glow.addColorStop(1,color+'00')
 b.fillStyle=glow;b.fillRect(0,0,96,96)
 let p=b.createRadialGradient(43,41,1,48,48,15)
 for(let [k,c] of [[0,'white'],[.19,'#fffff4'],[.53,color],[.84,color+'88'],[1,'#fff5df']] as any)p.addColorStop(k,c)
 b.fillStyle=p;b.beginPath();b.arc(48,48,15,0,2*pi);b.fill()
 return a
})
function pearlCloud(g,cx,cy,S,w,h,t,p){
 let a=s.flash,fold=Math.sin(Math.PI*s.collapse)
 let f=Math.max(p,fold),radius=S*(3.55-1.26*a)
 if(f<.001||s.e>.99)return
 g.save()
 g.globalCompositeOperation='source-over'
 let travel=1-s.collapse
 cx=w*.5+(cx-w*.5)*travel;cy=h*.5+(cy-h*.5)*travel
 const mobile=w<740
 let count=mobile?484:920
 let spin=s.angle+t*.11+a*.78+s.collapse*2.3
 let halo=g.createRadialGradient(cx,cy,0,cx,cy,radius*travel*1.15)
 halo.addColorStop(0,'#ffcc7661');halo.addColorStop(.52,'#ff943b36');halo.addColorStop(1,'#f7a15700')
 g.globalAlpha=f*(1-s.e)*travel;g.fillStyle=halo;g.fillRect(cx-radius*1.2,cy-radius*1.2,radius*2.4,radius*2.4)
 for(let j=0;j<count;j++){
  let {x,y,k,r}=stars[j],q=2*y-1,theta=j*2.39996+spin*(.86+.21*x)
  let R=radius*(.36+.69*Math.sqrt(x))*Math.sqrt(1-q*q),z=Math.cos(theta),depth=.61+.39*z
  let px=Math.sin(theta)*R,py=radius*(.47+.55*Math.sqrt(x))*q+.08*S*Math.sin(k+t)
  let ring=f*f*(3-2*f)
  let X=cx+travel*(px*ring+(1-ring)*(1+q)*S*Math.sin(theta+1.4)*1.12)
  let Y=cy+travel*(py*ring+(1-ring)*q*S*3.21)
  let pulse=.78+.22*Math.cos(k*4+t*1.9)
  let size=(4.8+24*r*r)*(.62+.66*depth)*Math.min(1.48,S/69)*pulse*(1+a*.41)*Math.sqrt(travel)
  g.globalAlpha=Math.min(.99,(.55+.69*depth)*f*(1-s.e)*Math.min(1,travel*4))
  g.drawImage(pearls[j%5],X-size,Y-size,2*size,2*size)
  if(r>.94&&pulse>.93)g.drawImage(stamps[0],X-size*.57,Y-size*.57,size*1.14,size*1.14)
 }
 g.restore()
}
export function fallbackPine(el,cx,cy,S,w,h){
 const g=el.getContext('2d'),k=(1-s.p)*(1-s.collapse)*(1-s.e)
 if(k<.01)return
 g.save();g.globalCompositeOperation='source-over'
 for(let i=0;i<1750;i++){
  const u=Math.sqrt((i+.5)/1750),a=i*2.4+s.angle
  const x=cx+Math.sin(a)*u*2.45*S*k*cfg.width/100,y=cy+(6.4*u-3.14+.12*Math.cos(a))*S*k
  let r=S*(.032+.045*stars[i%420].x)
  g.globalAlpha=k*.88
  g.fillStyle=i%12===0?'#ffe7a6':Math.cos(a)>0?'#146952':'#09352c'
  g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()
  if(i%16===0)g.drawImage(pearls[i%5],x-r*3,y-r*3,r*6,r*6)
 }
 g.restore()
}
