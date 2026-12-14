import { Resolution } from './resolution'
import { Markers } from './markers'
import { Ocean } from './ocean'
import { storm } from './sky'
import { ice, cosmos } from './sky'
import { names } from './run'
import { duneSky } from './sky'
import { Board, sand, slope } from './dunes/board'
import { Sea } from './dunes/sea'
import { Pools } from './water'
import { soft, Wake, Sparks, FootDust } from './effects'
import * as T from 'three'
import { Run, bend, height, region, span, clamp, damp } from './run'
import { sky, colors, palettes, forest, time } from './sky'
import { Land } from './land'
import { Traveler } from './traveler'
export type Options = {
  quality: number
  fov: number
  motion: number
  landing: number
  cloak: string
}
export class View {
  scene = new T.Scene()
  cam = new T.PerspectiveCamera(57, 1, 0.055, 530)
  renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  sea?: Sea
  private resolution = new Resolution()
  private detail = -1
  private bank = 0
  railOffset = 0
  hero = new Traveler()
  sky = sky()
  land = Array.from({ length: 6 }, () => new Land())
  fog = new T.FogExp2(0xffcc82, 0.011)
  markers = new Markers()
  particles = new T.BufferGeometry()
  ocean = new Ocean()
  pools = new Pools()
  private footDust = new FootDust()
  sparks = new Sparks()
  wake = new Wake()
  shadow = new T.Mesh(new T.CircleGeometry(1, 24), new T.MeshBasicMaterial({ color: 0x4c1c39 }))
  light = new T.DirectionalLight(0xffdfaa, 2.5)
  constructor() {
    this.scene.fog = this.fog
    this.light.position.set(6, 9, -4)
    this.shadow.rotation.x = -Math.PI / 2
    this.shadow.material.transparent = true
    this.shadow.material.map = soft
    this.scene.add(
      this.ocean,
      this.markers,
      this.pools,
      this.sparks,
      this.footDust,
      this.wake,
      this.sky,
      this.hero,
      this.light,
      ...this.land,
      this.shadow,
      new T.HemisphereLight(0xfff1e2, 0xf98781, 2),
    )
    const points = new T.Points(
      this.particles,
      new T.PointsMaterial({
        size: 0.086,
        map: soft,
        color: 0xfff5aa,
        transparent: true,
        opacity: 0.82,
      }),
    )
    this.particles.setAttribute(
      'position',
      new T.Float32BufferAttribute(new Float32Array(600 * 3), 3),
    )
    points.frustumCulled = false
    this.scene.add(points)
    document.body.prepend(this.renderer.domElement)
  }
  resize(q: number) {
    this.resolution.reset()
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, [0.7, 1, 1.5, 2][q]))
    this.renderer.setSize(innerWidth, innerHeight)
    this.cam.aspect = innerWidth / innerHeight
    this.cam.updateProjectionMatrix()
    if (q !== this.detail) {
      this.detail = q
      this.land.forEach((l) => (l.index = -100))
    }
  }
  draw(r: Run, dt: number, idle: boolean, o: Options, snap = false) {
    if (o.quality === 1) {
      if (idle && this.resolution.scale < 1) this.resize(o.quality)
      else if (!idle && !snap && this.resolution.sample(dt))
        this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1) * this.resolution.scale)
    }
    const d = r.d,
      t = (time.value += dt),
      b = Math.floor(d / region) % names.length,
      f = clamp(((d % region) - region + 130) / 130),
      blend = f * f * (3 - 2 * f)
    colors.forEach((c, i) =>
      c.copy(palettes[b][i]).lerp(palettes[(b + 1) % names.length][i], blend),
    )
    forest.value = b === 0 ? blend : b === 1 ? 1 - blend : 0
    const surf = r instanceof Board
    duneSky.value = +surf
    storm.value = 0
    ice.value = surf ? 0 : b === 3 ? 1 - blend : b === 2 ? blend : 0
    cosmos.value = surf ? 0 : b === 4 ? 1 - blend : b === 3 ? blend : 0
    if (surf && !this.sea) {
      this.sea = new Sea()
      this.scene.add(this.sea, this.sea.board)
    }
    if (this.sea) this.sea.visible = this.sea.board.visible = surf
    this.pools.visible = !surf
    if (surf) {
      this.land.forEach((m) => (m.visible = false))
      forest.value = 0
    } else {
      this.hero.rotation.x = this.hero.rotation.y = this.hero.torso.rotation.y = 0
      this.hero.rotation.order = 'XYZ'
      this.hero.legs.forEach((l, j) => l.position.set(j ? 0.14 : -0.14, l.position.y, 0))
    }
    this.fog.color.copy(colors[3])
    this.fog.density = 0.0105 + 0.006 * forest.value
    this.light.color.copy(colors[2])
    if (!surf)
      for (let i = Math.floor(d / span) - 1; i <= Math.floor(d / span) + 4; i++) {
        const land = this.land[(i + 6) % 6]
        if (land.index !== i || land.seed !== r.seed)
          land.fill(i, r.seed, [1200, 3200, 5200, 8000][o.quality])
        land.position.z = d - i * span
        land.renderOrder = i - Math.floor(d / span) + 1
        land.visible = land.position.z < 61 && land.position.z > -2.12 / this.fog.density
        land.geometry.setDrawRange(0, land.position.z < -85 ? land.solidCount : land.fullCount)
      }
    this.markers.visible = !idle && !surf
    if (this.markers.visible) this.markers.update(r, t)
    const x = surf ? r.x : bend(d) + r.x,
      y = surf ? sand(x, d) : height(d)
    this.railOffset = snap ? r.wall * 0.31 : damp(this.railOffset, r.wall * 0.31, 16, dt)
    this.hero.position.set(x + this.railOffset, y + r.y, 0)
    this.hero.animate(r, t, dt, idle, o.cloak)
    if (surf) {
      this.sea!.update(r, this.hero, t, dt, blend)
      this.fog.color.copy(colors[3])
      this.light.color.copy(colors[2])
      this.fog.density = 0.0089 + 0.009 * storm.value
    }
    this.shadow.position.set(x - 0.15, y + 0.065, 0.43)
    this.shadow.scale.set(0.67, 1.66, 1)
    this.shadow.rotation.z = -0.29
    this.shadow.material.opacity = 0.68 / (1 + r.y)
    this.shadow.rotation.x =
      -Math.PI / 2 + Math.atan(surf ? slope(x, d) : (height(d + 1) - height(d - 1)) * 0.5)
    this.pools.update(d)
    this.ocean.update(d, surf ? 0 : b === 5 ? 1 - blend : b === 4 ? blend : 0)
    if (!surf && !idle) this.sparks.update(r, x, y, t)
    else this.sparks.visible = false
    if (!surf && !idle && o.quality > 0) this.footDust.update(r, x, y, t, snap)
    else this.footDust.visible = false
    this.wake.update(r, x, y + r.y)
    const dust = surf ? 1 : b === 2 ? 1 - blend : b === 1 ? blend : 0
    const p = this.particles.attributes.position
    for (let j = 0; j < p.count; j++)
      p.setXYZ(
        j,
        Math.sin(j * 52.2) * 17 +
          Math.cos(t + j) +
          dust * (3 + storm.value * 7) * Math.sin(t * 2 + j),
        (1 - ice.value) * (0.6 + Math.sin(j * 157 + t * (0.37 + 0.22 * forest.value)) * 5 + 4) +
          ice.value * (((j * 7.36 + 100000 - t * 2.2) % 13) - 2),
        6 - ((j * 7.31 + 1000000 - d - t * (0.6 + r.flow)) % 42),
      )
    p.needsUpdate = true
    const cam = this.cam,
      k = snap ? 1 : 1 - Math.exp(-dt * 7)
    const focusX = idle ? x - 3.5 : surf ? x : bend(d - 5.7) + r.x * 0.76 - this.railOffset * 1.8
    cam.position.x += (focusX - cam.position.x) * k
    if (!idle && !surf) {
      const center = bend(d - 5.7)
      cam.position.x = clamp(cam.position.x, center - 3.49, center + 3.49)
    }
    cam.position.y += (y + (idle ? 2.05 : surf ? 3.65 : 2.65) + r.y * 0.45 - cam.position.y) * k
    cam.position.z = idle ? 6.1 : surf ? 5.2 + 0.046 * r.speed : 5.55 + 0.016 * r.speed
    const rush = surf ? (r.speed - 10) * 0.88 : clamp((r.speed - 12) * 0.91, 0, 12)
    cam.fov = idle ? 53 : damp(cam.fov, o.fov + rush * o.motion, 5, dt)
    cam.updateProjectionMatrix()
    cam.lookAt(
      idle ? cam.position.x + 0.46 : surf ? r.x + r.vx * 0.18 : bend(d + 9) + r.x * 0.74,
      cam.position.y - (idle ? 0.58 : surf ? 3.86 : 1.84) + r.land * o.motion * o.landing,
      -10,
    )
    this.bank = snap ? r.vx : damp(this.bank, r.vx, 12, dt)
    cam.rotateZ(-this.bank * 0.005 * o.motion)
    this.sky.position.copy(cam.position)
    this.renderer.render(this.scene, cam)
  }
}
