import * as T from 'three'
import { height, region, names } from './run'
import { time } from './sky'

// The flooded plain follows the causeway profile. This keeps the shore visible on crests.
export class Ocean extends T.Mesh<T.PlaneGeometry, T.ShaderMaterial> {
  constructor() {
    const surface = new T.PlaneGeometry(256, 240, 1, 120)
    surface.rotateX(-Math.PI / 2)
    const material = new T.ShaderMaterial({
      uniforms: { clock: time, offset: { value: 0 }, tide: { value: 0 } },
      vertexShader: `
 varying vec3 wp;
 void main(){wp=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}
 `,
      fragmentShader: `
 varying vec3 wp;
 uniform float clock,offset,tide;
 void main(){
 float dist=max(0.,-wp.z);
 vec2 v=wp.xz;
 v.y-=offset;
 float ridge=sin(v.y*3.17+sin(v.x*2.3+clock*.72)*.8+clock*1.6);
 float ripple=cos(v.y*7.64+sin(v.x*.78-clock)*3.-clock*1.2);
 float sparkle=smoothstep(.86,1.,ridge*.62+ripple*.4);
 float path=abs(wp.x-.31*(dist+5.));
 float reflection=exp(-path/(1.+dist*.18));
 vec3 sea=mix(vec3(.013,.23,.37),vec3(.052,.65,.68),.5+.24*ridge+.21*ripple);
 sea+=vec3(1.,.83,.54)*reflection*(.37+sparkle);
 sea+=vec3(.69,1.,1.)*sparkle*.5;
 sea=mix(sea,vec3(.65,.88,.86),smoothstep(30.,149.,length(wp.xz)));
 gl_FragColor=vec4(sea,tide);
 #include <colorspace_fragment>
 }`,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
    })
    super(surface, material)
    this.frustumCulled = false
  }
  update(d: number, amount: number) {
    this.visible = amount > 0
    if (!this.visible) return
    this.material.uniforms.tide.value = amount
    this.material.uniforms.offset.value = d % 628.31853
    const p = this.geometry.attributes.position
    const oceanStart = Math.floor(d / (region * names.length)) * region * names.length + 5 * region
    for (let i = 0; i < p.count; i++) {
      const z = (i / 2) | 0
      const s = 12 - z * 2
      const h =
        height(d - s) - 0.35 - 0.5 * Math.max(0, oceanStart - d + s, d - s - oceanStart - region)
      p.setXYZ(i, p.getX(i), h, s)
    }
    p.needsUpdate = true
  }
}
