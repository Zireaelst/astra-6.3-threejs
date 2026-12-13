import { names } from './run'
import * as T from 'three'
import { time } from './sky'
import { bend, height, region, span } from './run'
export function poolCenter(n: number) {
  const d = n * span + 24
  return { x: bend(d) + (n % 2 ? 11 : -11), y: height(d) + 0.06, d }
}
const material = new T.ShaderMaterial({
  uniforms: { clock: time },
  side: T.DoubleSide,
  vertexShader: `
 varying vec2 at;
 void main(){at=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `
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
 }`,
})
export class Pools extends T.Group {
  private water = Array.from({ length: 4 }, () => {
    const m = new T.Mesh(new T.PlaneGeometry(14, 36), material)
    m.rotation.x = -Math.PI / 2
    this.add(m)
    return m
  })
  update(d: number) {
    const n = Math.floor(d / span)
    this.water.forEach((m, i) => {
      const a = poolCenter(n + i)
      m.visible = Math.floor(a.d / region) % names.length === 1
      if (m.visible) m.position.set(a.x, a.y, d - a.d)
    })
  }
}
