import * as T from 'three'
import { Run, damp, clamp, wallSide, span } from './run'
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
  private elbows = [new T.Group(), new T.Group()]
  private wind = 0
  private drop = 0
  private drive = 0
  constructor() {
    super()
    this.add(this.torso)
    const t = this.torso
    part(t, dark, 0, 0.13, 0, 0.285, 0.74, 0.19)
    part(t, trim, 0, 0.01, 0, 0.33, 0.08, 0.21)
    part(t, 0x991432, 0, 0.61, 0, 0.3, 0.31, 0.29, orb)
    part(t, 0xe42232, 0, 0.78, 0, 0.257, 0.33, 0.28, orb)
    part(t, 0xe42232, 0, 0.934, 0.125, 0.212, 0.23, 0.21, gem).rotation.x = 0.52
    part(t, dark, 0, 0.77, -0.2, 0.235, 0.276, 0.16, orb)
    part(t, trim, 0, 0.51, 0, 0.37, 0.085, 0.31)
    part(t, 0xc01428, 0, 0.436, 0, 0.412, 0.135, 0.32)
    for (let i = 0; i < 2; i++) {
      const sign = i ? 1 : -1,
        l = this.legs[i],
        a = this.arms[i]
      this.add(l)
      t.add(a)
      l.position.x = sign * 0.135
      a.position.set(sign * 0.31, 0.36, 0)
      part(l, dark, 0, -0.21, 0, 0.123, 0.47, 0.146)
      const shin = new T.Group()
      shin.position.y = -0.435
      l.add(shin)
      part(shin, dark, 0, -0.21, 0, 0.09, 0.465, 0.105)
      part(shin, trim, 0, -0.25, 0, 0.091, 0.057, 0.1)
      part(shin, dark, 0, -0.42, -0.06, 0.096, 0.08, 0.18, orb)
      part(a, dark, 0, -0.15, 0, 0.105, 0.335, 0.102)
      const elbow = this.elbows[i]
      a.add(elbow)
      elbow.position.y = -0.3
      part(elbow, dark, 0, -0.143, 0, 0.077, 0.305, 0.085)
      part(elbow, trim, 0, -0.21, 0, 0.082, 0.046, 0.088)
      part(elbow, 0x471f33, 0, -0.32, 0, 0.075, 0.104, 0.085, orb)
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
    const running = !idle && r.stride > 0
    const speed = idle ? 0 : clamp(r.speed / 20, 0, 1.3)
    const phase = r.stride,
      swing = Math.sin(phase)
    this.fabric.color.set(color)
    this.spread = damp(this.spread, +r.glide, 8, dt)
    this.drive = damp(this.drive, running && (!r.y || r.wall) && !r.slide ? 1 : 0, 24, dt)
    this.wind = damp(this.wind, clamp(-r.vx * 0.068, -0.92, 0.92), 6, dt)
    const vault = Math.sin((r.vault / 0.38) * Math.PI)
    this.drop = damp(
      this.drop,
      r.slide ? 0.55 : r.stun ? 0.26 : r.land * 0.75 + vault * 0.2,
      29,
      dt,
    )
    const crouch = this.drop,
      drive = this.drive
    const lift = swing * swing * drive
    const y = 0.92 - drive * 0.047 + lift * 0.099 + 0.016 * Math.sin(t * 3) - crouch
    this.torso.position.y = y
    this.torso.rotation.x = damp(
      this.torso.rotation.x,
      -speed * (0.12 + 0.26 * drive) - 0.68 * this.spread - crouch,
      17,
      dt,
    )
    this.torso.rotation.y = swing * drive * 0.12 - r.vx * 0.025
    this.rotation.z = damp(this.rotation.z, -r.vx * 0.026 + r.wall * 0.64, 11, dt)
    for (let i = 0; i < 2; i++) {
      const a = this.arms[i],
        l = this.legs[i],
        sign = i ? 1 : -1
      // The heel folds on recovery and extends just before foot strike.
      const cycle = phase + i * Math.PI
      const knee = Math.sin(cycle)
      const fold = Math.max(0, Math.sin(cycle - 0.83))
      const airborne = !!r.y && !r.wall
      l.position.y = y
      const reach = idle
        ? 0
        : r.slide
          ? 1.26 + sign * 0.18
          : airborne
            ? 0.41 + sign * 0.76
            : 0.25 - 0.99 * knee - 0.045 * Math.cos(cycle)
      l.rotation.x = damp(l.rotation.x, reach, 48, dt)
      l.children[1].rotation.x = damp(
        l.children[1].rotation.x,
        idle ? -0.08 : r.slide ? -0.32 : airborne ? -0.92 + sign * 0.28 : -0.24 - 1.68 * fold,
        52,
        dt,
      )
      a.rotation.x = damp(
        a.rotation.x,
        drive * (knee * 1.02 - 0.28) + vault * 0.94 - 0.65 * crouch,
        38,
        dt,
      )
      this.elbows[i].rotation.x = damp(this.elbows[i].rotation.x, 0.13 + drive * 1.28, 26, dt)
      a.rotation.z = sign * (0.2 + drive * 0.21 + this.spread * 1.32)
    }
    // The approach to a rail pushes the loose fabric toward the open lane.
    const rail = running ? wallSide(Math.floor((r.d + 5) / span)) : 0
    const near = clamp((r.x * rail - 1.5) / 1.95)
    const pressure = near * near * (3 - 2 * near)
    const p = this.cloth.attributes.position
    for (let j = 0; j <= 20; j++)
      for (let i = 0; i <= 10; i++) {
        const u = i / 5 - 1,
          v = j / 20
        const flare = drive * (1 - this.spread)
        const gust = Math.sin(7 * v - 7 * t + u * 1.3)
        const fold = Math.sin(u * 7 + v * 2 - 4 * t)
        const drift =
          (flare * (0.95 + 0.14 * gust) + this.wind) * (1 - pressure) - rail * pressure * 1.13
        p.setXYZ(
          j * 11 + i,
          u * (0.3 + v * (0.41 + 1.4 * this.spread - 0.11 * flare)) +
            v ** 1.65 * drift +
            0.065 * v * gust,
          0.47 -
            v * (1.04 - 0.34 * speed - crouch - 0.3 * this.spread) +
            v * (0.073 * fold + 0.105 * gust + flare * (0.13 * u - 0.085)),
          0.275 - 0.19 * u * u + v * (0.4 + speed * 0.85 + 0.12 * fold + 0.13 * gust),
        )
      }
    p.needsUpdate = true
    const q = (this.torso.getObjectByName('silk') as T.Mesh).geometry.attributes.position
    for (let j = 0; j <= 28; j++)
      for (let i = 0; i < 2; i++) {
        const v = j / 28
        q.setXYZ(
          j * 2 + i,
          0.12 +
            v *
              ((1.08 - drive * 2.28 + this.wind) * (1 - pressure) -
                rail * pressure * 1.48 +
                0.31 * Math.sin(v * 6 - t * 4)),
          0.5 + i * (0.11 - 0.055 * v) + v * (0.19 * Math.cos(v * 9 - t * 6) - 0.14 - drive * 0.3),
          0.32 + v * (0.63 + speed * 0.98 + r.flow * 0.36),
        )
      }
    q.needsUpdate = true
  }
}
