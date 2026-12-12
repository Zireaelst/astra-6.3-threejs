import * as T from 'three'
import {time} from './sky'
import {bend,height,region,span} from './run'
const material=new T.ShaderMaterial({
 uniforms:{clock:time},side:T.DoubleSide,
 vertexShader:`
 varying vec2 at;
 void main(){at=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 uniform float clock;
 varying vec2 at;
 void main(){
 vec2 p=at*vec2(21.,40.);
 float wave=sin(p.y*5.+p.x*.7+clock*2.)*.13+sin(p.x*3.+p.y*7.+clock)*.07;
 float tree=smoothstep(.1,.5,sin(p.x*1.3+wave)+cos(p.x*.83+wave));
 float light=pow(max(0.,sin(p.y*4.+wave*3.+p.x+clock)),24.);
 vec3 c=mix(vec3(.013,.048,.129),vec3(.018,.38,.54),tree*.64+.21+wave);
 c+=vec3(.12,.7,.81)*light*max(0.,sin(p.x*1.5+p.y*.2+wave));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`
})
export class Pools extends T.Group{
 private water=[-1,1].map(side=>{
 const m=new T.Mesh(new T.PlaneGeometry(18,40),material)
 m.rotation.x=-Math.PI/2;this.add(m);return {m,side}
 })
 update(d:number){
 const n=Math.floor(d/span)
 for(const [i,{m,side}] of this.water.entries()){
 const center=(n+i)*span+24
 m.visible=Math.floor(center/region)%3===1
 if(m.visible)m.position.set(bend(center)+side*14.3,height(center)+1.21,d-center)
 }
 }
}
