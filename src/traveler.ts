import * as T from 'three'
import { Run, damp } from './run'
const dark = 0x211833,
  trim = 0xffcb61
const body = new T.CylinderGeometry(0.7, 1, 1, 9)
const orb = new T.SphereGeometry(1, 10, 8)
const gem = new T.OctahedronGeometry()
function part(
  root: T.Object3D,
  color: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  shape: T.BufferGeometry = body,
) {
  const m = new T.Mesh(
    shape,
    new T.MeshStandardMaterial({ color, flatShading: true, roughness: 1 }),
  )
  m.position.set(x, y, z)
  m.scale.set(w, h, d)
  root.add(m)
  return m
}
export class Traveler extends T.Group {
  torso = new T.Group()
  legs = [new T.Group(), new T.Group()]
  arms = [new T.Group(), new T.Group()]
  cloth = new T.PlaneGeometry(1, 1, 10, 20)
  fabric = new T.MeshBasicMaterial({ color: 0xff342d, side: T.DoubleSide, vertexColors: true })
  spread = 0
  constructor() {
    super()
    this.add(this.torso)
    const t = this.torso
    part(t, dark, 0, 0.13, 0, 0.32, 0.72, 0.2)
    part(t, trim, 0, 0.01, 0, 0.33, 0.08, 0.21)
    part(t, 0x991432, 0, 0.61, 0, 0.38, 0.36, 0.33, orb)
    part(t, 0xe42232, 0, 0.78, 0, 0.32, 0.38, 0.32, orb)
    part(t, 0xe42232, 0, 0.94, 0.14, 0.25, 0.26, 0.235, gem).rotation.x = 0.52
    part(t, dark, 0, 0.77, -0.2, 0.235, 0.276, 0.16, orb)
    part(t, trim, 0, 0.51, 0, 0.42, 0.1, 0.37)
    part(t, 0xc01428, 0, 0.436, 0, 0.49, 0.12, 0.4)
    for (let i = 0; i < 2; i++) {
      const sign = i ? 1 : -1,
        l = this.legs[i],
        a = this.arms[i]
      this.add(l)
      t.add(a)
      l.position.x = sign * 0.14
      a.position.set(sign * 0.31, 0.36, 0)
      part(l, dark, 0, -0.21, 0, 0.12, 0.44, 0.13)
      const shin = new T.Group()
      shin.position.y = -0.4
      l.add(shin)
      part(shin, dark, 0, -0.21, 0, 0.084, 0.44, 0.095)
      part(shin, trim, 0, -0.25, 0, 0.091, 0.057, 0.1)
      part(shin, dark, 0, -0.42, -0.06, 0.096, 0.08, 0.18, orb)
      part(a, dark, 0, -0.28, 0, 0.105, 0.65, 0.11)
      part(a, trim, 0, -0.51, 0, 0.116, 0.062, 0.12)
    }
    const cape = new T.Mesh(this.cloth, this.fabric)
    const colors = []
    for (let j = 0; j <= 20; j++)
      for (let i = 0; i <= 10; i++) {
        const f = 0.64 + 0.34 * Math.cos(i * 2 + j * 0.12)
        colors.push(f, f, f)
      }
    this.fabric.onBeforeCompile = (shader) => {
      shader.vertexShader =
        'varying vec2 clothUV;\n' +
        shader.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nclothUV=uv;')
      shader.fragmentShader =
        'varying vec2 clothUV;\n' +
        shader.fragmentShader.replace(
          '#include <color_fragment>',
          `
 #include <color_fragment>
 vec2 q=abs(clothUV-vec2(.5,.66));
 float diamond=q.x+q.y*1.12;
 float edge=min(.5-q.x,clothUV.y);
 float gold=max(1.-smoothstep(.009,.018,abs(diamond-.165)),1.-smoothstep(.02,.028,edge));
 gold=max(gold,1.-smoothstep(.004,.01,abs(edge-.054)));
 gold=max(gold,1.-smoothstep(.07,.085,q.x*1.8+q.y));
 gold=max(gold,step(.18,clothUV.y)*step(clothUV.y,.54)*(1.-smoothstep(.005,.012,q.x)));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.56,.116),gold);
 `,
        )
    }
    this.cloth.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    cape.frustumCulled = false
    t.add(cape)
    const scarf = new T.Mesh(
      new T.PlaneGeometry(1, 1, 1, 28),
      new T.MeshBasicMaterial({ color: 0xffac31, side: T.DoubleSide }),
    )
    scarf.name = 'silk'
    scarf.frustumCulled = false
    t.add(scarf)
  }
  animate(r: Run, t: number, dt: number, idle: boolean, color: string) {
    const stride = idle ? 0 : Math.sin(r.stride),
      speed = idle ? 0 : Math.min(1.35, r.speed / 16)
    this.fabric.color.set(color)
    this.spread = damp(this.spread, +r.glide, 7, dt)
    const vault = Math.sin((r.vault / 0.38) * Math.PI)
    const crouch = r.slide ? 0.5 : r.stun ? 0.29 : r.land * 0.65 + vault * 0.24
    const y = 0.89 + Math.abs(stride) * 0.085 + 0.023 * Math.sin(t * 3) - crouch
    this.torso.position.y = y
    this.torso.rotation.x = damp(
      this.torso.rotation.x,
      -0.1 * speed - 0.7 * this.spread - crouch,
      14,
      dt,
    )
    this.rotation.z = damp(this.rotation.z, -r.vx * 0.023 + r.wall * 0.64, 10, dt)
    for (let i = 0; i < 2; i++) {
      const a = this.arms[i],
        l = this.legs[i],
        sign = i ? 1 : -1
      l.position.y = y
      l.rotation.x = damp(
        l.rotation.x,
        r.slide ? 1.28 : r.y && !r.wall ? 0.55 + sign * 0.51 : stride * sign * 0.94 + 0.22 * speed,
        28,
        dt,
      )
      l.children[1].rotation.x = -0.15 - speed * Math.max(0, Math.cos(r.stride) * sign) * 1.1
      a.rotation.x = -l.rotation.x * 0.67 + vault * 0.94
      a.rotation.z = sign * (0.18 + this.spread * 1.32)
    }
    const p = this.cloth.attributes.position
    for (let j = 0; j <= 20; j++)
      for (let i = 0; i <= 10; i++) {
        const u = i / 5 - 1,
          v = j / 20
        p.setXYZ(
          j * 11 + i,
          u * (0.34 + v * 0.47 + 1.35 * this.spread * v) + v * 0.16 * Math.sin(4 * v - 3 * t),
          0.47 -
            v * (1.07 - 0.53 * speed - crouch - 0.3 * this.spread) +
            0.045 * v * Math.cos(i * 1.6 - t * 5),
          0.31 - 0.22 * u * u + v * (0.33 + speed * 0.96 + 0.1 * Math.sin(i * 2 + t * 6 - v * 7)),
        )
      }
    p.needsUpdate = true
    const q = (this.torso.getObjectByName('silk') as T.Mesh).geometry.attributes.position
    for (let j = 0; j <= 28; j++)
      for (let i = 0; i < 2; i++) {
        const v = j / 28
        q.setXYZ(
          j * 2 + i,
          0.12 + v * (1.08 + 0.31 * Math.sin(v * 5 - t * 2) - r.vx * 0.07),
          0.5 + i * (0.11 - 0.055 * v) + v * (0.26 * Math.cos(v * 8 - t * 4) - 0.14),
          0.32 + v * (0.63 + speed * 0.98 + r.flow * 0.36),
        )
      }
    q.needsUpdate = true
  }
}
