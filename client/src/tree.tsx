import React,{useMemo} from 'react'
import * as T from 'three'
import {useFrame} from '@react-three/fiber'
import c from './config'
export const small=()=>innerWidth<740||innerWidth/innerHeight<.94
export const state={dock:0,opening:0,collapse:0,flash:0,blocked:false,pause:false,showing:false,angle:0,tilt:0,zoom:1,p:0,e:0,start:0,hold:false,focus:false}
export const settings={...c}
export function layout(w,h){
 const m=small(),s=state,k=s.dock
 const normal=Math.min(m?Math.min(.68,w/h*1.65):.97,m?1:1.55*w/h)
 const area=w-Math.min(405,.42*w)-24
 const fit=m?.413:Math.min(.89,area/h*1.32)
 const scale=(normal*s.zoom*(1-k)+fit*k)*(1-.12*s.opening)
 return {scale,cx:w*(m?.5:.58)*(1-k)+(m?w*.5:area*.5)*k,cy:h*((m?.562:.508)*(1-k)+(m?.178:.49)*k)}
}
const r=Math.random, tau=Math.PI*2,V=T.Vector3,polar=(a,y,d)=>new V(Math.sin(a)*d,y,Math.cos(a)*d)
function build(){
let group=new T.Group(),tree=new T.Group(),lights=new T.Group(),star=new T.Group()
group.add(tree,star);tree.add(lights)
let pos=[],colors=[],dest=[],heart=[],sizes=[]
const baseColors=colors
function add(v,color,size){
pos.push(...v.toArray());colors.push(...color.toArray());sizes.push(size)
if(pos!==null&&colors===baseColors){
let az=tau*r(),q=2*r()-1,rad=Math.cbrt(r()),xz=Math.sqrt(1-q*q)*rad
dest.push(Math.sin(az)*xz,rad*q,Math.cos(az)*xz)
}else return
let a=tau*r(),d=.16*(.77+.33*r())
if(String(c.shape)==="circle")heart.push(15*d*Math.cos(a),15*d*Math.sin(a),r()-.5);else heart.push(16*d*Math.sin(a)**3,d*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))+.65,r()-.5)
}
for(let i=0;i<26;i++){
let u=(i+1)/26,n=10+Math.floor(u*24)
for(let j=0;j<n;j++){
let a=(j+r()*.6)*tau/n+i*2,L=(.16+2.36*u)*(.76+.29*r())
for(let k=0;k<(small()?32:63);k++){
let f=Math.sqrt(r()),q=a+.32*f+(r()-.5)*.48*(1-f*.68)
let y=3.19-6.17*u-.62*f+.38*f**5+(r()-.5)*.39
let color=new T.Color(c.leaf).lerp(new T.Color('#69fdd4'),r()**5*.66).multiplyScalar((.24+r()*.89)*(.4+f))
add(polar(q,y,L*f),color,r())
}}}
function points(p,co,sz,mode){
let geo=new T.BufferGeometry()
for(let [name,data,count] of [['position',p,3],['col',co,3],['sz',sz,1],['away',mode?p:dest,3],['love',mode?p:heart,3]] as any)geo.setAttribute(name,new T.Float32BufferAttribute(data,count))
let m=new T.ShaderMaterial({transparent:true,premultipliedAlpha:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{time:{value:0},spread:{value:0},egg:{value:0},scale:{value:1},intro:{value:1},mode:{value:mode},aspect:{value:1},power:{value:1},collapse:{value:0},flash:{value:0},orbit:{value:1},width:{value:1}},vertexShader:`
attribute vec3 col,away,love;attribute float sz;
uniform float spread,time,egg,scale,intro,mode,aspect,power,collapse,flash,orbit,width;
varying vec3 C;varying float seed;
void main(){
 vec3 v=position;float f=clamp(spread,0.,1.);float t=time;float size=sz;seed=sz;
 if(mode==0.){
  float b=smoothstep(0.,.34,intro-(v.y+3.7)*.09);
  vec3 cloud=away*vec3(orbit/width,3.78,orbit/width);
  cloud+=.075*sin(away.zxy*7.+vec3(.85,1.1,.83)*t);
  cloud*=1.-.35*flash;float k=clamp(f+.52*(sz-.5)*f*(1.-f),0.,1.);
  v=mix(vec3(3.2*sin(away.x*8.),-4.,away.z*3.),v,b);
  v=mix(v,cloud,k);
  float swirl=1.25*4.*k*(1.-k)*(.55+away.y*.29+sz*.42)+(1.-b)*4.+collapse*(5.+sz);
  float cs=cos(swirl),sn=sin(swirl);
  v.xz=mat2(cs,sn,-sn,cs)*v.xz;
  v.y+=sin(k*3.14159)*(.6*away.x+.48*sin(away.z*7.));
  v=mix(v,love,egg);
  v*=1.-collapse;
  float glint=pow(.5+.5*sin(t*(1.5+sz*2.8)+away.z*60.+sz*220.),6.);
  float large=pow(sz,9.);
  float lum=.44+1.28*glint+large*.61;
  float z=(modelViewMatrix*vec4(v,1.)).z+20.;
  float depth=clamp(1.+z*.145,.35,1.62);
  vec3 gold=mix(vec3(1.,.42,.025),vec3(1.,.84,.31),fract(sz*107.3));
  if(fract(sz*299.)>.943)gold=vec3(1.,.043,.019);
  vec3 tone=mix(col*.77,gold,mix(.28+.72*smoothstep(.62,.88,sz),1.,max(f,collapse)));
  C=mix(tone,vec3(1.,.47,.22),egg)*lum*b*power*(.48+.65*depth)*(.8+.12*f-flash*.28)*(1.-collapse*.78)*(1.-smoothstep(.86,1.,collapse));
  size=(1.35+2.1*sz+large*(10.+glint*15.))*(.95+f*.12)*depth*(1.-flash*.1)*(1.-collapse*.77);
  float sweep=flash*exp(-pow(abs(v.y-3.4+7.0*f)*1.56,2.0));
  C+=sweep*vec3(.07,.035,.006)*lum*(1.-collapse);
  float airy=1.-smoothstep(.135,.265,fract(away.x*563.31+away.y*31.97));
  float mask=mix(1.,airy,smoothstep(.0,.49,f)*(1.-egg));
  C*=mask;size*=sqrt(mask);C*=1.-.51*flash;
 }else if(mode==1.){
  C=col*power*(.64+.36*sin(v.y*14.+t*2.)+1.5*exp(-pow(abs(v.y-3.5+7.*(intro-1.)),2.)*4.))*smoothstep(.65,1.,intro)*(1.-egg)*(1.-smoothstep(0.,.51,f))*(1.-smoothstep(0.,.45,collapse));
 }else{v.y=mod(v.y-t*sz*.038+5.,10.)-5.;v.x=v.x*aspect+.16*sin(t+v.z);C=col;}
 gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
 gl_PointSize=max(1.,size*scale);
}`,fragmentShader:`varying vec3 C;varying float seed;uniform float mode;
void main(){
 vec2 uv=abs(gl_PointCoord-.5)*2.;
 float d=length(uv);float a=1.-smoothstep(.03,1.,d);
 if(mode==0.&&seed>.81){
  float shape=d;
  a=.32*pow(max(0.,1.-d),2.)+1.52*(1.-smoothstep(.20,.39,shape));
  if(seed>.968)a+=.39*exp(-25.*min(uv.x,uv.y))*(1.-min(d,1.));
 }
 if(mode==1.)a=.32*pow(max(0.,1.-d),3.)+1.4*(1.-smoothstep(.08,.22,d));
 gl_FragColor=vec4(C*a,0.);
}`})
let o=new T.Points(geo,m);o.frustumCulled=false;return o
}
let pine=points(pos,colors,sizes,0);tree.add(pine)
pos=[];colors=[];sizes=[]
let line=[]
for(let i=0;i<1350;i++){
let u=i/1350,v=polar(u*tau*8,3.07-u*6.45,.15+u*2.34)
line.push(v);if(i%3===0)add(v,new T.Color(c.light).lerp(new T.Color('white'),r()*.55).multiplyScalar(1.75),16+r()*23)
}
for(let i=0;i<460;i++){let u=Math.sqrt(r());add(polar(tau*r(),3.14-u*6.43,u*2.36),new T.Color(c.light).multiplyScalar(2),7+18*r())}
let bulbs=points(pos,colors,sizes,1),wire=new T.Line(new T.BufferGeometry().setFromPoints(line),new T.LineBasicMaterial({color:c.light,transparent:true,opacity:.48}))
lights.add(bulbs,wire)
pos=[];colors=[];sizes=[]
for(let i=0;i<1600*c.snow;i++)add(new V(r()*10-5,r()*10-5,r()*14-7),new T.Color('#c4e8ff').multiplyScalar(.28+r()*.72),1+r()**5*7)
let snow=points(pos,colors,sizes,2)
// Dense swept boughs below the fine needles
let layers=new T.Group();tree.add(layers)
for(let k=0;k<14;k++){
let u=(k+1)/14,R=.13+2.18*u,verts=[],cols=[],faces=[],N=small()?96:168
for(let j=0;j<=8;j++)for(let i=0;i<N;i++){
let f=j/8,a=tau*i/N,z=Math.cos((11+k)*a+k*3),tip=.76+.145*z+.055*Math.sin(51*a)+.045*Math.cos(79*a)
let v=polar(a,3.21-u*6.42+(1-f)*(.46+u*.8)-.17*f*z+.08*Math.cos(55*a)*f,f*R*tip)
verts.push(...v.toArray())
let tint=new T.Color(c.leaf).lerp(new T.Color('#81ffdb'),.035+.065*f**6).multiplyScalar((.065+.23*f)*(.82+z*.22+r()*.24))
cols.push(...tint.toArray())
let h=j*N+i,l=j*N+(i+1)%N
if(j)faces.push(h,l,h-N,l,l-N,h-N)
}
let geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3));geometry.setAttribute('color',new T.Float32BufferAttribute(cols,3));geometry.setIndex(faces)
let bough=new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:true}));bough.renderOrder=-8;layers.add(bough)
}
let shape=new T.Shape()
for(let i=0;i<10;i++){let v=polar(i*tau/10,0,i%2?.19:.43);shape[i?'lineTo':'moveTo'](v.x,v.z)}
shape.closePath()
let facets=[],tones=[]
for(let i=0;i<10;i++){
let v=polar(i*tau/10,0,i%2?.209:.49),w=polar((i+1)*tau/10,0,i%2?.49:.209)
for(let sign of [-1,1]){
facets.push(0,0,.21*sign,v.x,v.z,0,w.x,w.z,0)
for(let color of ['#fffde7',i%2?'#ffbb40':'#fffbc5',i%2?'#ffdf81':'#fff9b0'])tones.push(...new T.Color(color).toArray())
}}
let starGeo=new T.BufferGeometry()
starGeo.setAttribute('position',new T.Float32BufferAttribute(facets,3));starGeo.setAttribute('color',new T.Float32BufferAttribute(tones,3))
star.add(new T.Mesh(starGeo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))
let outline=new T.LineLoop(new T.BufferGeometry().setFromPoints(shape.getPoints().map(p=>new V(p.x,p.y,0))),new T.LineBasicMaterial({color:'#fff0a9'}))
outline.scale.setScalar(1.245);star.add(outline)
star.position.y=3.57
let pieces=[],dummy=new T.Object3D()
function batch(geometry,color,items,part=""){
let mesh=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({color,metalness:.48,roughness:.24}),items.length)
mesh.frustumCulled=false;(part?group:tree).add(mesh);pieces.push({mesh,items,part})
if(part)items.forEach((it,i)=>mesh.setColorAt(i,new T.Color(it[part])))
}
function item(v,s){return {v,s,a:r()*tau,d:new V((r()-.5)*14,(r()-.5)*8,r()*6-3)}}
for(let col of [c.gift,c.light,'#e6ffff']){
let balls=Array.from({length:col==='#e6ffff'?15:44},()=>{let u=.15+.85*Math.sqrt(r());return item(polar(r()*tau,3.16-6.46*u,2.31*u),.058+r()*.084)})
batch(new T.SphereGeometry(1,16,12),col,balls)
}
// Ground presents are packed in rows, the smaller boxes travel with the tree.
let palette=[c.gift,'#0b7466','#ffdb99','#a00929','#315491','#ac3763','#428e95','#e44839']
let boxes=Array.from({length:90},(_,i)=>{
let box=item(new V(),1)
return {...box,wrap:palette[(i*3+Math.floor(i/4))%8],bow:(i%8===6||i%8===3)?'#ff424b':i%3?'#ffcd67':'#fff1c3',factor:r(),height:.74+r()*.62,angle:(r()-.5)*1.02,spin:r()*tau}
})
batch(new T.BoxGeometry(),0xffffff,boxes,'wrap')
batch(new T.BoxGeometry(1.065,.19,1.065).translate(0,.43,0),0xffffff,boxes,'wrap')
batch(new T.BoxGeometry(.18,1.07,1.08),0xffffff,boxes,'bow')
batch(new T.BoxGeometry(1.08,1.07,.16),0xffffff,boxes,'bow')
for(let sign of [-1,1])batch(new T.TorusGeometry(.18,.042,6,14).scale(1,.65,1).rotateZ(sign*.56).translate(sign*.16,.66,0),0xffffff,boxes,'bow')
let hanging=Array.from({length:21},()=>{let u=.27+r()*.71;return item(polar(tau*r(),3.08-6.2*u,2.32*u),.095+r()*.16)})
batch(new T.BoxGeometry(),c.gift,hanging);batch(new T.BoxGeometry(.16,1.07,1.06),c.light,hanging);batch(new T.BoxGeometry(1.06,1.07,.16),c.light,hanging)
let ornaments=()=>Array.from({length:17},()=>{let u=.28+r()*.7;return item(polar(tau*r(),3.15-6.5*u,2.38*u),1)})
let candy=ornaments(),path=new T.CatmullRomCurve3([new V(0,-.19,0),new V(0,.1,0),new V(.07,.16,0),new V(.14,.09,0)])
batch(new T.TubeGeometry(path,18,.032,7,false),'#fffbea',candy)
for(let i=0;i<5;i++)batch(new T.CylinderGeometry(.034,.034,.039).translate(0,i*.06-.16,0),c.gift,candy)
batch(new T.CylinderGeometry(.046,.117,.18,12),c.light,ornaments())
return {layers,boxes,group,tree,star,pine,bulbs,wire,snow,pieces,dummy}
}
export function Scene(){
let b=useMemo(build,[]),s=state
useFrame(({gl,size,camera},dt)=>{
let {group,tree,star,pine,bulbs,wire,snow,pieces,dummy}=b,t=s.start,h=size.height,w=size.width,m=small(),view=layout(w,h),scale=view.scale*(1-s.e)+s.e
camera.zoom=h/10;camera.updateProjectionMatrix()
pine.visible=s.collapse<.998;let vanish=Math.min(1,s.p*1.65+s.e+s.collapse*1.5)
let travel=1-s.collapse
group.position.set((view.cx-w*.5)*10/h*(1-s.e)*travel,(h*.5-view.cy)*10/h*(1-s.e)*travel,0)
group.scale.setScalar(scale);tree.rotation.set(s.tilt*s.p*(1-s.e),s.angle*(1-s.e),0)
let cfg=settings,p=Math.max(0,Math.min(1,s.p)),width=1+(cfg.width/100-1)*(1-s.e)
tree.scale.set(width,1,width)
b.layers.children.forEach((o:any,k)=>{
o.visible=vanish<.94&&t>2
o.scale.setScalar(Math.max(.001,Math.min(1,(t-2-(13-k)*.097)*2))*(1-vanish))
o.material.opacity=Math.max(0,(1-vanish)*.88)*cfg.density/100
})
pine.material.uniforms.power.value=cfg.density/100*(m?1.26:.89)
bulbs.material.uniforms.power.value=cfg.lights/90
snow.geometry.setDrawRange(0,Math.round(snow.geometry.attributes.position.count*cfg.flakes/100))
let u0=pine.material.uniforms
u0.orbit.value=m?Math.min(3.45,w/h*5.85/Math.min(.68,w/h*1.65)):Math.min(4.37,w/h*3.4)
u0.width.value=width;u0.flash.value=s.flash;u0.collapse.value=s.collapse
bulbs.parent.visible=vanish<.96
star.visible=vanish<.96
star.rotation.y=Math.sin(t*.94)*.48;star.rotation.z=Math.sin(t*.9)*.09;star.scale.setScalar(Math.max(0,Math.min(1,(t-4)*2))*(1-vanish))
for(let o of [pine,bulbs,snow]){
let u=o.material.uniforms;u.time.value=t;u.spread.value=s.p;u.egg.value=s.e;u.scale.value=gl.getPixelRatio()*Math.min(1.6,h/850)*(o===snow?1:scale);u.intro.value=(t-2)/2;u.aspect.value=w/h
}
wire.material.opacity=.46*Math.min(1,Math.max(0,t-3))*(1-vanish)
for(let piece of pieces)piece.mesh.visible=vanish<.99
if(vanish>=.99)return
let n=cfg.gifts,rows=Math.ceil(n/12),start=0
for(let j=0;j<rows;j++){
let len=Math.ceil((n-start)/(rows-j)),row=b.boxes.slice(start,start+len),depth=rows===1?.5:j/(rows-1)
let sum=0
for(let obj of row){
obj.s=(.56+cfg.variety*.008*(obj.factor-.5))*(1.13-.54*depth)*cfg.boxSize/100
sum+=obj.s
}
let factor=Math.min(1,(m?5.17:5.95)*width/sum),x=-sum*factor/2
for(let obj of row){
obj.s*=factor
obj.v.set(x+obj.s/2,-3.77+obj.s*obj.height/2+.22*(1-depth)+.025*Math.sin(obj.spin),2.45+j*.78)
x+=obj.s
}
start+=len
}
let giftMatrix=null
for(let {mesh,items,part} of pieces){
if(part&&giftMatrix){mesh.count=n;mesh.instanceMatrix.array.set(giftMatrix);mesh.instanceMatrix.needsUpdate=true;continue}
if(part){mesh.count=n;giftMatrix=mesh.instanceMatrix.array}
items.forEach(({v,s:sz,a,d},i)=>{
if(part){
if(i>=n)return;let it=items[i],f=sz*(1-vanish)*Math.min(1,Math.max(0,t-3.45))*(1-p*.42)
dummy.position.copy(v).lerp(d,p*.25)
dummy.position.x+=p*Math.cos(it.spin+t*.41)*.26
dummy.position.y+=Math.sin(p*Math.PI)*(2+Math.sin(a)*1.3)+.18*p*Math.sin(a+t)
dummy.rotation.set(.21+p*Math.sin(a+t)*.54,it.angle+p*(t*.23+it.spin),p*Math.sin(t*.6+a))
dummy.scale.set(f,f*it.height,f);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);return
}
dummy.position.copy(v).lerp(d,s.p*.36);dummy.position.y+=Math.sin(s.p*Math.PI)*Math.sin(a)+.07*s.p*Math.cos(a+t)
dummy.rotation.set(.12,a+t*.09,.23*Math.sin(a+t*.3))
dummy.scale.setScalar(sz*(1-vanish)*Math.min(1,Math.max(0,t-3.4)));dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)
});mesh.instanceMatrix.needsUpdate=true
}
})
return <><ambientLight intensity={1.15}/><directionalLight position={[4,7,5]} intensity={3}/><pointLight position={[-3,1,4]} intensity={52} color="#ffeac5"/><primitive object={b.group}/><primitive object={b.snow}/></>
}
export function Aurora(){
const uniforms=useMemo(()=>({t:{value:0},strength:{value:1},col:{value:new T.Color(c.aurora)}}),[])
const ref=React.useRef<any>(null);useFrame(()=>{let u=ref.current.uniforms;u.t.value=state.start;u.strength.value=settings.skyGlow/85*(1-.61*Math.min(1,state.p+state.collapse));u.col.value.set([c.aurora,'#b383ff','#5effc3'][settings.theme])})
return <mesh frustumCulled={false} renderOrder={-100}><planeGeometry args={[2,2]}/><shaderMaterial ref={ref} premultipliedAlpha uniforms={uniforms} depthWrite={false} transparent blending={T.AdditiveBlending} vertexShader={`varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,.99,1.);}`} fragmentShader={`varying vec2 p;uniform float t,strength;uniform vec3 col;
float hash(float n){return fract(sin(n)*4375.54);}
float noise(float x){float a=floor(x);return mix(hash(a),hash(a+1.),smoothstep(0.,1.,fract(x)));}
void main(){
 float x=p.x+.062*(p.y-.5)+.025*sin(t*.29+p.x*5.);
 float veil=.38+.62*smoothstep(.08,.56,p.x);
 vec3 light=vec3(.04,.06,.23)*exp(-abs(p.y-.48)*6.);
 for(int i=0;i<3;i++){
  float a=float(i);
  float fold=x+.044*sin(x*12.+a*1.6+t*.27)+.013*sin(x*26.-t*.38+a*.5);
  float y=p.y-(.60+.078*a+.145*sin(fold*6.6+.55*a+t*.17)+.054*sin(fold*14.+1.45*a-t*.24));
  float rays=(.26+.5*noise(fold*78.+a*43.+t*.36)+.24*noise(fold*477.));
  float band=exp(-abs(y)*(y<0.?38.:7.4))*(.7+.3*sin(fold*21.+t*.4+a));
  vec3 hue=mix(vec3(.05,1.,.72),col,.22+.48*a*.5);
  hue=mix(hue,vec3(.54,.21,1.),smoothstep(.015,.23,y+.048*a));
  light+=hue*rays*band*(i==0?.87:.53);
 }
 gl_FragColor=vec4(light*strength*veil*smoothstep(.32,.55,p.y),0.);}`}/></mesh>
}
