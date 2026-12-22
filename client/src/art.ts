export function card(i){
let scene=[
'<path fill="#234763" d="M0 125L51 54 100 111 145 41 200 111V180H0"/><path fill="#fff" d="M33 79L51 54 70 80 52 71 47 76M118 72L145 41 166 68 143 58"/><path fill="#bc5741" d="M66 113L101 85 137 113V154H66"/><path stroke="white" stroke-width="9" d="M56 117L101 82 145 117"/><path fill="#ffe497" d="M77 119h15v17H77M110 119h15v17h-15"/>',
'<ellipse cx="100" cy="145" rx="71" ry="10" fill="#e1ae76"/><circle cx="146" cy="98" r="25" fill="none" stroke="#fff4ce" stroke-width="11"/><path fill="#d54436" d="M45 75H150Q150 145 110 145H85Q45 145 45 75"/><ellipse cx="97" cy="75" rx="52" ry="14" fill="#613527" stroke="#ffebc5" stroke-width="5"/><path stroke="white" stroke-linecap="round" stroke-width="17" d="M76 74l4 -7M99 70l-4 -9M115 72l9 2"/><text x="82" y="125" fill="white" font-size="35">❄</text>',
'<circle cx="117" cy="66" r="50" fill="url(#g)"/><path stroke="#192336" stroke-width="6" d="M117 156V87L99 52H135L117 87M117 35V52"/><path fill="#ffe29a" d="M104 55H130L122 80H112Z"/><path fill="#142c46" d="M0 160L40 49 75 160M145 160L180 88 211 160"/>'][i%3]
return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 180"><linearGradient id="a" x2="0" y2="1"><stop stop-color="${['#133767','#6f2835','#252451'][i%3]}"/><stop offset="1" stop-color="${['#83c5df','#f4aa72','#f99481'][i%3]}"/></linearGradient><radialGradient id="g"><stop stop-color="#ffd46f"/><stop offset="1" stop-color="#ffde73" stop-opacity="0"/></radialGradient><path fill="url(#a)" d="M0 0H200V180H0z"/><path fill="#fff6e6" d="M0 138Q100 165 200 130V180H0"/>${scene}${Array.from({length:50},(_,n)=>`<circle fill="white" cx="${n*71%200}" cy="${n*n*31%170}" r="${n%3*.8+.6}"/>`).join('')}</svg>`)
}
export function terrain(el){
let w=el.width=innerWidth*1.5,h=el.height=innerHeight*1.5,g=el.getContext('2d'),s=44,r=()=> (s=s*16807%2147483647)/2147483647
for(let i=0;i<550;i++){
let x=r()*w,y=r()*h*.8;g.fillStyle='rgba(220,246,255,'+r()+')';g.beginPath();g.arc(x,y,r()*1.8,0,7);g.fill()
if(i%33==0){g.fillRect(x-6,y,12,1);g.fillRect(x,y-6,1,12)}
}
 // A series of ridges with irregular silhouettes and lit snowfields. Draw once per resize.
 const ground=w/h<.94?.55+.365*Math.min(.68,w/h*1.65):.878
 function path(pts,c){
  g.beginPath();g.moveTo(...pts[0]);for(let j=1;j<pts.length;j++)g.lineTo(...pts[j]);g.closePath();g.fillStyle=c;g.fill()
 }
 function fracture(x,y,u,v,rough,depth,out=[]){
  if(!depth){out.push([x,y]);return out}
  let d=(r()-.5)*rough,midX=(x+u)*.5+d*.38,midY=(y+v)*.5+d
  fracture(x,y,midX,midY,rough*.55,depth-1,out)
  return fracture(midX,midY,u,v,rough*.55,depth-1,out)
 }
 let haze=g.createLinearGradient(0,h*(ground-.53),0,h*ground)
 haze.addColorStop(0,'#593b8800');haze.addColorStop(.56,'#586da082');haze.addColorStop(.88,'#e9a8ca77');haze.addColorStop(1,'#6078ac')
 g.fillStyle=haze;g.fillRect(0,h*(ground-.53),w,h*.53)
 for(let layer=0;layer<3;layer++){
  let d=layer===0?.197:layer===1?.135:.076
  const half=h*(layer===0?.23:.27)
  let start=-half*.7
  for(let x=start;x<w+half;x+=half*(.72+r()*.67)){
   const edge=Math.abs(x/w-.5)*2
   let top=h*(ground+(x/w<.32?.04:0)-d*(.64+r()*.46+.46*edge)-.03),low=h*(ground+.023),H=low-top
   let left=x-H*(1.02+r()*.98),right=x+H*(1.15+r()*.88)
   let L=fracture(x,top,left,low,H*(layer?.37:.22),7),R=fracture(x,top,right,low,H*(layer?.39:.23),7)
   let spine=fracture(x,top,x+H*(r()-.43)*.77,low,H*.25,7)
   let shade=g.createLinearGradient(0,top,0,low)
   shade.addColorStop(0,['#37517e','#233c66','#132e51'][layer])
   shade.addColorStop(1,['#516a93','#375779','#1e375b'][layer])
   path([...L.slice().reverse(),...R,[right,low],[left,low]],shade)
   for(let side of [-1,1]){
    let rim=side<0?L:R
    let lit=(x<w*.79)===(side>0)
    let snow=g.createLinearGradient(0,top,0,top+H*.94)
    snow.addColorStop(0,lit?'#ddf3ff':'#a0c0e8');snow.addColorStop(.4,lit?'#82afdb':'#5879aa');snow.addColorStop(1,'#5d88b900')
    if(layer===0){
     g.globalAlpha=lit?.88:.41
     path([...rim,...spine.slice().reverse()],snow)
     for(let j=0;j<122;j++){
      let n=1+Math.floor(r()**1.45*103),[sx,sy]=rim[n],q=r()*.93
      sx+=(spine[n][0]-sx)*q;sy+=(spine[n][1]-sy)*q
      let h2=H*(.025+r()**2*.33)*(1-n/135),X=sx+side*h2*(r()*.73-.16)
      let a=fracture(sx,sy,X,sy+h2,h2*.25,4)
      let b=fracture(X,sy+h2,sx+side*h2*(.025+r()*.38),sy,h2*.2,4)
      g.globalAlpha=(1-n/145)*(.32+r()*.48)
      path([...a,...b],r()<(lit?.55:.27)?snow:shade)
     }
     g.globalAlpha=1
    }
   }
  }
  if(layer<2){
   let mist=g.createLinearGradient(0,h*(ground-.22+layer*.07),0,h*ground)
   mist.addColorStop(0,'#99c7fc00');mist.addColorStop(.68,'#90bde34a');mist.addColorStop(1,'#26386133')
   g.fillStyle=mist;g.fillRect(0,h*(ground-.22+layer*.07),w,h*.23)
  }
 }
 for(let j=0;j<3;j++){
  g.fillStyle=['#152c4f','#0c203b','#061228'][j]
  for(let x=0;x<w;x+=r()*7+2){
   let y=h*(ground+.015),l=h*(.026+.02*(2-j)+r()**3*(.045+Math.abs(x/w-.5)**4*1.68)+.015*Math.sin(x/h*19+j))
   g.beginPath();g.moveTo(x,y-l)
   for(let k=1;k<9;k++){g.lineTo(x-l*k*.017,y-l+l*k*.125);g.lineTo(x-l*k*.009,y-l+l*k*.109)}
   for(let k=8;k>0;k--){g.lineTo(x+l*k*.017,y-l+l*k*.125);g.lineTo(x+l*k*.009,y-l+l*k*.106)}
   g.fill()
  }
 }
let floor=Math.min(.878,w/h<.94?.55+.365*Math.min(.68,w/h*1.65):.878);let a=g.createLinearGradient(0,h*(floor-.02),0,h);a.addColorStop(0,'#5b7c9c');a.addColorStop(.35,'#233d60');a.addColorStop(1,'#07152e');g.fillStyle=a;g.beginPath();g.moveTo(0,h*(floor-.026));g.quadraticCurveTo(w*.5,h*(floor+.026),w,h*(floor-.029));g.lineTo(w,h);g.lineTo(0,h);g.fill()
}

export function village(el){
let w=el.width,h=el.height,g=el.getContext('2d'),seed=8823,r=()=> (seed=seed*16807%2147483647)/2147483647
let m=w/h<.94,floor=Math.min(.878,m?.55+.365*Math.min(.68,w/h*1.65):.878)
function haze(x,y,R,color){
let a=g.createRadialGradient(x,y,0,x,y,R);a.addColorStop(0,color);a.addColorStop(1,'transparent');g.fillStyle=a;g.fillRect(x-R,y-R,R*2,R*2)
}
g.save()
g.globalCompositeOperation='lighter'
haze(w*.78,h*.244,h*.37,'#36589390')
haze(w*.24,h*.58,h*.36,'#26245b70')
for(let i=0;i<2900;i++){
let x=r()*w,y=(.48-.39*x/w+(r()+r()-1)*.28)*h
g.fillStyle='rgba(217,230,255,'+r()*.48+')';g.fillRect(x,y,r()*2,r()*2)
}
g.restore()
if(!m){
let x=w*.807,y=h*.188,R=h*.034
haze(x,y,R*4.8,'#95d4ff91')
g.save();g.translate(x,y);g.rotate(-.55);g.fillStyle='#fff6dc';g.shadowColor='#ffedd2';g.shadowBlur=R*.7
g.beginPath();g.arc(0,0,R,-Math.PI*.34,Math.PI*.34,true);g.arc(R*.94,0,R,Math.PI*.66,Math.PI*1.34);g.fill();g.restore()
}
function poly(color,...coords){
g.fillStyle=color;g.beginPath();for(let i=0;i<coords.length;i+=2)g.lineTo(coords[i],coords[i+1]);g.closePath();g.fill()
}
// The houses sit in separate pools of light along a shallow, snowy ridge.
function cabin(x,y,S,flip=1){
 g.save();g.translate(x,y);g.scale(S*flip,S)
 const line=(p,q,u,v,c,t)=>{g.lineWidth=t;g.strokeStyle=c;g.beginPath();g.moveTo(p,q);g.lineTo(u,v);g.stroke()}
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 g.save();g.scale(1,.16);haze(.1,-.08,2.18,'#142a4b');g.restore()
 poly('#1b2c46',-1,0,-1,-1.15,-.31,-1.97,.42,-1.1,.42,0)
 poly('#392e3d',.42,0,.42,-1.12,1.45,-1.12,1.45,-.12)
 for(let j=0;j<8;j++)line(-1,-.11-j*.126,1.39,-.15-j*.126,'#84626060',.029)
 rect(.73,-2.15,.24,.65,'#443546');rect(.69,-2.19,.31,.09,'#cbdff7')
 for(let i=0;i<12;i++)haze(.84+i*.024+.06*Math.sin(i*.51),-2.31-i*.089,.11+i*.017,'#b6dcf72a')
 poly('#26415e',-.33,-1.97,.88,-1.97,1.69,-.99,.41,-.95)
 poly('#90b3db',-1.27,-.9,-.36,-2.12,.88,-2.12,1.7,-1.02,.45,-.96,-.34,-1.88)
 poly('#e2f4ff',-1.24,-1.01,-.39,-2.19,.89,-2.19,1.59,-1.2,.46,-1.13,-.34,-2.01)
 line(-.34,-2.05,.47,-1,'#fff5de',.064)
 line(-1.22,-1,-.34,-2.05,'#d5f1ff',.078)
 for(let i=0;i<10;i++){
  let x=.45+i*.12
  haze(x,-.98,.12,'#ffac3aaa');rect(x,-.99,.04,.058,'#ffe6a5')
 }
 function win(x,y,w,h){
   haze(x+w/2,y+h/2,w*1.46,'#ffab4266')
   rect(x-.04,y-.04,w+.08,h+.08,'#1a1f34')
   rect(x,y,w,h,'#ffad44');rect(x+.035,y+.02,w-.07,h*.67,'#ffe59a')
   line(x+w/2,y,x+w/2,y+h,'#603126',.029);line(x,y+h*.44,x+w,y+h*.44,'#59372b',.022)
   rect(x-.035,y+h,w+.07,.047,'#b4cce6')
 }
 win(-.52,-1.41,.36,.31);win(-.86,-.78,.34,.43);win(.62,-.79,.27,.39);win(1.06,-.81,.27,.39)
 rect(-.28,-.85,.44,.87,'#684332');win(-.21,-.78,.30,.25)
 line(-.37,-.07,.22,-.07,'#dae9ff',.1)
 g.save();g.scale(1,.33);haze(.12,.42,1.58,'#ffc36b88');g.restore()
 g.restore()
}
function spruce(x,y,S){
 g.save();g.translate(x,y);g.scale(S,S)
 for(let j=0;j<6;j++){
  let d=.08+j*.051,top=-1.48+j*.185
  for(let sign of [-1,1]){
   poly('#11263b',0,top,sign*d,top+.49,0,top+.40)
   poly(sign===1?'#577493':'#8caecc',0,top,sign*d*.94,top+.41,sign*d*.41,top+.31,0,top+.35)
  }
 }
 g.restore()
}
const ridge=x=>h*(floor-.024+.095*x*(1-x))
for(let i=0;i<64;i++){
 let x=r()
 if(x>.3&&x<.80)continue
 let y=ridge(x)-h*r()*.027
 haze(x*w,y,h*.008,'#ffb45899')
 g.fillStyle='#ffdc9a';g.fillRect(x*w,y,2,2)
}
for(let [x,size,side] of (m?[[.071,.023,1],[.946,.019,-1]]:[[.025,.019,1],[.111,.031,-1],[.191,.019,1],[.238,.013,-1],[.84,.017,-1],[.924,.032,1],[.987,.014,-1]])){
 let y=ridge(x)
 cabin(w*x,y,h*size,side)
 spruce(w*x-side*h*size*1.24,y+h*.004,h*size*1.67)
 spruce(w*x+side*h*size*1.68,y+h*.003,h*size*1.16)
}
for(let i=0;i<950;i++){
let x=r()*w,y=(floor+r()*(1-floor))*h
g.fillStyle='rgba(205,232,255,'+r()*.39+')';g.fillRect(x,y,r()*3,1.5)
}
}
