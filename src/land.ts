import {poolCenter} from './water'
import {guardian} from './guardians'
import * as T from 'three'
import {bend,height,random,span,region,clamp} from './run'
import {palettes,time} from './sky'
type P=[number,number,number]
type C=T.Color
const shade=(c:C,k:number)=>c.clone().multiplyScalar(k)
const stone=new T.Color('#392638'),gold=new T.Color('#ffcb66'),red=new T.Color('#ba2636')
const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
mat.onBeforeCompile=s=>{
 s.uniforms.clock=time
 s.vertexShader='uniform float clock;attribute float wind;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vec3 wp=(modelMatrix*vec4(position,1.)).xyz;
 transformed.x+=wind*(.42*sin(position.x*.73+position.z*.4+clock*2.)+.25*sin(position.z+clock*3.));
 transformed.y+=abs(wind)*.14*cos(clock*3.+position.x);`)
}
export class Land extends T.Mesh<T.BufferGeometry,T.MeshBasicMaterial>{
 index=-100;seed=0;solidCount=0;fullCount=0
 constructor(){super(new T.BufferGeometry(),mat)}
 fill(i:number,seed:number,detail:number){
 this.index=i;this.seed=seed
 const base=i*span,r=random(seed+Math.imul(373837,i)),biome=Math.max(0,Math.floor(base/region))%3
 const c=palettes[biome],forest=biome===1,desert=biome===2
 const pos:number[]=[],col:number[]=[],winds:number[]=[]
 function point(a:P,color:C,w=0){pos.push(...a);col.push(color.r,color.g,color.b);winds.push(w)}
 function tri(a:P,b:P,d:P,color:C){point(a,color);point(b,color);point(d,color)}
 function quad(a:P,b:P,d:P,e:P,color:C){tri(a,b,d,color);tri(a,d,e,color)}
 function tower(x:number,y:number,z:number,w:number,h:number,top:number,color:C,n=4,lean=0){
 const p=(j:number,k:number):P=>[x+lean*k+Math.sin((j+.5)*Math.PI*2/n)*(k?top:w),y+h*k,z+Math.cos((j+.5)*Math.PI*2/n)*(k?top:w)]
 for(let j=0;j<n;j++){
 quad(p(j,0),p(j+1,0),p(j+1,1),p(j,1),shade(color,.62+.52*Math.sin(j*6.28/n)+r()*.16))
 tri(p(j,1),p(j+1,1),[x+lean,y+h,z],shade(color,1.35))
 }}
 const pool=poolCenter(i)
 function ground(a:number,s:number):P{
 const d=base+s,x=bend(d)+a,f=Math.max(0,Math.abs(a)-4)
 let y=height(d)+f*(.19+.165*Math.sin(.23*x+.082*d)+.132*Math.cos(.16*x-.12*d))+.09*Math.sin(x*2+d)*clamp(f)
 if(forest&&f>0){
 const dist=Math.max(Math.abs(x-pool.x)/6,Math.abs(s-24)/16)
 const blend=clamp((1.3-dist)*3)*clamp(f)
 y+=(pool.y+(dist-.65)*2.5-y)*blend
 }
 return [x,y,-s]
 }
 function tint(s:number,j:number){
 const f=clamp(((Math.max(0,base+s)%region)-region+130)/130)
 const b=Math.floor(Math.max(0,base+s)/region)%3
 return palettes[b][j].clone().lerp(palettes[(b+1)%3][j],f*f*(3-2*f))
 }
 const cols=[-85,-54,-38,-27,-20,-14,-10,-8,-6,-5,-4,-2,0,2,4,5,6,8,10,14,20,27,38,54,85]
 for(let s=0;s<span;s+=2)for(let j=1;j<cols.length;j++){
 const a=cols[j-1],b=cols[j],trail=Math.abs((a+b)/2)<4
 const color=trail?tint(s,4):tint(s,5).lerp(tint(s,6),.35+.3*Math.sin(a*.6+s*.19))
 const light=trail?.84+.09*Math.cos(s*.25+a*.73):.84+.24*Math.cos(a*.45-s*.31)
 const p=ground(a,s),q=ground(b,s),u=ground(b,s+2),v=ground(a,s+2)
 tri(p,q,u,shade(color,light+r()*.09));tri(p,u,v,shade(color,light+r()*.09))
 }
 for(let j=0;j<90;j++){
 const a=(r()<.5?-1:1)*(4.6+32*r()**2),[x,y,z]=ground(a,r()*48),w=.13+r()**3*Math.abs(a)*.22
 tower(x,y-w*.65,z,w,w*(.86+r()*.7),w*(.13+r()*.56),c[6],5,w*(r()-.5))
 if(forest&&j%2){
 const f=.42+r()*1.5
 tower(x,y,z,.12*f,f,.07*f,c[8],5)
 tower(x,y+.78*f,z,.6*f,.43*f,.19*f,shade(c[8],1.6),7)
 tower(x,y+.75*f,z,.6*f,.055*f,.6*f,shade(c[8],3),7)
 }}
 function monument(x:number,y:number,z:number,h:number,w:number){
 tower(x,y-9,z,w*1.42,10,w*1.32,stone)
 tower(x,y,z,w,h,w*.69,c[7])
 for(const k of [.12,.74,.79,.92])tower(x,y+h*k,z,w*(1.1-.31*k),h*.026,w*(1.1-.31*k),k===.79?gold:stone)
 tower(x,y+h,z,w*.86,h*.11,.04,c[7])
 const front=z+w*.74
 quad([x-.045,y+h*.35,front],[x+.045,y+h*.35,front],[x+.045,y+h*.7,front],[x-.045,y+h*.7,front],gold)
 quad([x,y+h*.68,front],[x+w*.21,y+h*.59,front],[x,y+h*.5,front],[x-w*.21,y+h*.59,front],gold)
 if(!forest&&!desert){
 for(let j=0;j<12;j++){
 const p=(k:number,b:number):P=>[x+k*w*.25,y+h*.75-w*(.55*b+.04*k+.21*Math.sin(k*.58)+k*k*.004),front+.04]
 const v=(k:number,b:number)=>point(p(k,b),red,k*.07)
 v(j,0);v(j,1);v(j+1,1);v(j,0);v(j+1,1);v(j+1,0)
 }}
 }
 const economical=detail<2000
 for(let j=0;j<(forest?29:5);j++){
 const [x,y,z]=ground((j%2?1:-1)*(13+r()*41),r()*48),h=10+24*r(),w=1+3*r()
 if(forest){
 if(economical&&j>=17)continue
 tower(x,y-10,z,w,h+8,w*.41,c[7],7,2)
 for(const side of [-1,1]){
 tower(x+side*w*1.6,y-3,z,w*.57,6,w*.25,c[7],5,-side*w*1.36)
 tower(x+2,y+h-9,z,w*.48,6,w*.2,c[7],5,side*w*2)
 }
 for(let k=0;k<4;k+=economical?2:1)tower(x+2+r()*5,y+h-7+k*2,z,6+r()*5,5,3,(economical?k===2:k%2)?c[6]:c[5],economical?5:8)
 }else if(desert&&j===0&&i%3!==0){
 guardian(bend(base+20)-(i%2?19:-19),height(base+20),-23,5.8,quad)
 }else if(desert){
 tower(x,y-9,z,w*2,h+5,w,c[7],6)
 tower(x,y+h-5,z,w,h*.28,w*1.2,c[7],6)
 tower(x,y+h-3,z,w*1.25,.31,w*1.25,gold,6)
 }else if(j%3===0){
 tower(x,y-8,z,w*2,h,w*1.22,c[6],5,w*.7)
 tower(x+w*.7,y+h-9,z,w,3,w*.8,c[7],5)
 }else monument(x,y,z,h,w)
 }
 const s=i===0?14:9+r()*26
 const gate=i%4===2||i%12===11
 for(const side of [-1,1]){
 const [x,y,z]=ground(side*(gate?6.9:8+r()*6),s)
 if(gate||i===0||(!desert&&r()<.55))monument(x,gate?height(base+s):y,z,gate?11:7+r()*12,gate?2:1.7)
 }
 if(gate){
 const x=bend(base+s),y=height(base+s)
 for(let j=-9;j<=9;j++)tower(x+j,y+8-.036*j*j,-s,.82,1.75,.82,c[7])
 tower(x,y+6.45,-s,.08,1.45,1,gold)
 }
 this.solidCount=winds.length
 const grit=random(i+723)
 for(let j=0;j<340;j++){
 const s=grit()*span,a=(grit()-.5)*9,[x,y,z]=ground(a,s),w=.018+grit()**4*.38
 tri([x-w,y+.045,z],[x+w,y+.045,z],[x,y+.045,z-w*.6],shade(tint(s,5),.65+grit()))
 }

 const grass=random(i+643)
 for(let j=0;j<detail*(desert?.16:1);j++){
 const s=grass()*span,a=(3.75+16*grass()**2)*(grass()<.5?-1:1)
 const [x,y,z]=ground(a,s),h=.1+grass()*.66,w=.045+.12*grass()
 const color=shade(grass()<.22?tint(s,8):tint(s,5),.5+grass()*1.1)
 point([x-w,y-.16,z],c[6]);point([x+w,y-.16,z],color);point([x+h*.48,y+h,z],color,h*.67)
 }
 this.fullCount=winds.length
 for(const [key,data,size] of [['position',pos,3],['color',col,3],['wind',winds,1]] as const){
 let attr=this.geometry.getAttribute(key) as T.BufferAttribute
 if(!attr||attr.array.length<data.length){
 if(attr)this.geometry.dispose()
 attr=new T.BufferAttribute(new Float32Array(Math.ceil(data.length/size*1.25)*size),size)
 this.geometry.setAttribute(key,attr)
 }
 attr.array.set(data);attr.needsUpdate=true
 }
 this.geometry.setDrawRange(0,winds.length)
 this.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,10,-24),108)
 }
}
