import { gradient, sector, skies, landmark } from './art'
import { Tracks } from './tracks'
import { soft } from '../effects'
import * as T from 'three'
import { damp, span, random, clamp } from '../run'
import { colors, forest, storm } from '../sky'
import { guardian } from '../guardians'
import { Board, drop, sand, slope } from './board'
import type { Traveler } from '../traveler'
type P = [number, number, number]
const sandMat = new T.MeshBasicMaterial({ side: T.DoubleSide, vertexColors: true })
const gold = new T.Color('#ffdb89'),
  hot = new T.Color('#f39841'),
  cool = new T.Color('#a24640'),
  stone = new T.Color('#42203b')
const sample = (x: number, d: number, s: number): P => [x, sand(x, d) - s * drop, -s]
class Bank extends T.Mesh<T.BufferGeometry, T.MeshBasicMaterial> {
  index = -99
  seed = 0
  constructor() {
    super(new T.BufferGeometry(), sandMat)
  }
  fill(index: number, seed: number) {
    this.index = index
    this.seed = seed
    const base = index * span,
      sectorId = sector(base),
      canyon = sectorId === 1,
      ramp = gradient(base),
      r = random(seed ^ Math.imul(index, 378377))
    const points: number[] = [],
      rgb: number[] = []
    const tri = (a: P, b: P, c: P, color: T.Color) => {
      points.push(...a, ...b, ...c)
      for (let i = 0; i < 3; i++) rgb.push(color.r, color.g, color.b)
    }
    function quad(a: P, b: P, c: P, e: P, color: T.Color) {
      tri(a, b, c, color)
      tri(a, c, e, color)
    }
    const cols = [
      -115,
      -72,
      -49,
      -36,
      -27,
      -22,
      -18,
      -15,
      ...Array.from({ length: 27 }, (_, i) => i - 13),
      15,
      18,
      22,
      27,
      36,
      49,
      72,
      115,
    ]
    for (let j = 1; j < cols.length; j++)
      for (let s = 0; s < span; s++) {
        const x = cols[j - 1],
          z = cols[j]
        const a = sample(x, base + s, s),
          b = sample(z, base + s, s),
          c = sample(z, base + s + 1, s + 1),
          e = sample(x, base + s + 1, s + 1)
        const light = ((a[1] - b[1]) / (z - x)) * 0.82 + (e[1] - a[1]) * 0.75 + 0.36
        const [dark, mid, sun] = ramp[s]
        const tint = mid
          .clone()
          .lerp(sun, clamp(light * 1.5))
          .lerp(dark, clamp(0.28 - light) * 0.88)
        const ripple = Math.sin(0.092 * (base + s) + x * 0.21)
        tint.multiplyScalar(0.95 + 0.012 * r() + 0.035 * ripple)
        if (Math.sin(0.083 * (base + s) + 0.41 * x) > 0.974) tint.lerp(sun, 0.11)
        if (sectorId === 4) tint.lerp(sun, 0.1 * Math.sin(0.3 * x + base + s) ** 16)
        quad(a, b, c, e, tint)
      }
    const cliff = (x: number, y: number, s: number, w: number, h: number, color: T.Color) => {
      const p = (j: number, k: number): P => [
        x + Math.sin((j * Math.PI) / 4) * w * (1 - 0.26 * k) + k * w * 0.28,
        y + h * k,
        -s + Math.cos((j * Math.PI) / 4) * w * (1 - 0.26 * k),
      ]
      for (let j = 0; j < 8; j++) {
        const c = color.clone().multiplyScalar(0.62 + 0.4 * Math.sin(j * 0.79) + r() * 0.15)
        quad(p(j, 0), p(j + 1, 0), p(j + 1, 1), p(j, 1), c)
        tri(p(j, 1), p(j + 1, 1), [x + w * 0.28, y + h, -s], hot)
      }
    }
    if (sectorId < 2)
      for (const side of [-1, 1]) {
        for (let j = 0; j < (canyon ? 12 : 4); j++) {
          const w = canyon ? 5 + r() * 10 : 1 + r() * 2
          const x = side * (15 + w + r() * (canyon ? 20 : 54)),
            s = r() * span
          const y = sand(x, base + s) - drop * s - 7,
            h = canyon ? 22 + r() * 39 : 8 + r() * 18
          cliff(x, y, s, w, h, stone)
          cliff(x + w * 0.28, y + h - 1.1, s, w * 0.78, 0.62, canyon ? cool : gold)
        }
      }
    if (sectorId >= 2) landmark(sectorId, index, r, quad)
    else if (canyon) {
      const x = (index % 2 ? 1 : -1) * 24
      guardian(x, -3, -25, 6.2, quad)
    } else {
      const x = (index % 2 ? 1 : -1) * (24 + r() * 9),
        y = sand(x, base + 29) - drop * 29 + 4
      const size = 0.76 + r() * 0.58,
        rotation = r() - 0.5
      const ring = (j: number, w: number): P => [
        x + Math.cos((j * Math.PI) / 18 + rotation) * w * size,
        y + Math.sin((j * Math.PI) / 18 + rotation) * w * size,
        -29 + Math.sin((j * Math.PI) / 18) * 3,
      ]
      for (let j = 0; j < 36; j++) {
        if (j % 9 === 4 || index % 3 === 2 || (index % 4 === 3 && j < 11)) continue
        quad(ring(j, 9), ring(j, 11), ring(j + 1, 11), ring(j + 1, 9), stone)
        quad(ring(j, 8.6), ring(j, 8.9), ring(j + 1, 8.9), ring(j + 1, 8.6), gold)
      }
    }
    for (const [key, data] of [
      ['position', points],
      ['color', rgb],
    ] as const) {
      let attr = this.geometry.getAttribute(key) as T.BufferAttribute
      if (!attr) {
        attr = new T.BufferAttribute(new Float32Array(90000), 3)
        attr.setUsage(T.DynamicDrawUsage)
        this.geometry.setAttribute(key, attr)
      }
      attr.array.set(data)
      // A reused bank may be much larger than the visible chunk.
      attr.clearUpdateRanges()
      attr.addUpdateRange(0, data.length)
      attr.needsUpdate = true
    }
    this.geometry.setDrawRange(0, points.length / 3)
    this.geometry.boundingSphere = new T.Sphere(new T.Vector3(0, 8, -24), 142)
  }
}
function deck() {
  const g = new T.Group()
  for (const [w, h, color] of [
    [0.39, 0.04, 0x351634],
    [0.37, 0.08, 0xf8982b],
    [0.33, 0.105, 0x542340],
    [0.038, 0.12, 0xffdb69],
  ]) {
    const geo = new T.PlaneGeometry(1, 1, 2, 20),
      p = geo.attributes.position
    for (let j = 0; j <= 20; j++)
      for (let i = 0; i <= 2; i++) {
        const a = j / 10 - 1
        p.setXYZ(3 * j + i, (i - 1) * w * (1 - 0.74 * a ** 8), h + 0.22 * a ** 8, 1.48 * a)
      }
    g.add(new T.Mesh(geo, new T.MeshBasicMaterial({ color, side: T.DoubleSide })))
  }
  return g
}
export class Sea extends T.Group {
  banks = Array.from({ length: 6 }, () => new Bank())
  board = deck()
  spray = new T.BufferGeometry()
  tracks = new Tracks()
  pitch = 0
  constructor() {
    super()
    this.spray.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(270 * 3), 3))
    const cloud = new T.Points(
      this.spray,
      new T.PointsMaterial({
        color: 0xffdb85,
        size: 0.115,
        map: soft,
        transparent: true,
        opacity: 0.74,
      }),
    )
    cloud.frustumCulled = false
    this.add(...this.banks, cloud, this.tracks)
  }
  update(r: Board, hero: Traveler, t: number, dt: number, blend: number) {
    const d = r.d,
      i = Math.floor(d / span)
    const zone = sector(d),
      next = (zone + 1) % skies.length
    colors.forEach((c, k) => {
      if (k < 5) c.copy(skies[zone][k]).lerp(skies[next][k], blend)
    })
    forest.value = zone === 3 ? 1 - blend : next === 3 ? blend : 0
    storm.value = zone === 5 ? 1 - blend : next === 5 ? blend : 0
    for (let j = i - 1; j <= i + 4; j++) {
      const m = this.banks[(j + 6) % 6]
      if (m.index !== j || m.seed !== r.seed) m.fill(j, r.seed)
      m.position.set(0, (d - j * span) * drop, d - j * span)
      m.renderOrder = j - i + 1
      m.visible = m.position.z < 65
    }
    this.tracks.material.color.copy(colors[3]).multiplyScalar(0.28)
    this.tracks.update(r)
    this.pitch = damp(this.pitch, r.y ? -0.06 : Math.atan(slope(r.x, d)), 10, dt)
    // Apply bank and slope in world space even when the opposite foot leads.
    hero.rotation.set(this.pitch, r.heading - r.vx * 0.039, r.roll, 'ZXY')
    hero.torso.rotation.y = damp(
      hero.torso.rotation.y,
      r.switched ? -Math.PI + 0.39 : -0.39,
      11,
      dt,
    )
    const compress = 0.14 * Math.sin((r.land / 0.23) * Math.PI)
    hero.torso.position.y = 0.8 - 0.13 * r.drift - compress
    for (let j = 0; j < 2; j++) {
      const side = j === 0 ? -1 : 1,
        l = hero.legs[j]
      l.position.set(0.09 * side, 0.78 - compress, 0.29 * side)
      l.rotation.x = 0.59 + compress * 1.9
      l.children[1].rotation.x = -1.15 - compress * 3.8
      hero.arms[j].rotation.z = side * (0.99 + r.drift * 0.44)
    }
    this.board.position.copy(hero.position)
    this.board.rotation.copy(hero.rotation)
    const p = this.spray.attributes.position
    for (let j = 0; j < p.count; j++) {
      const a = (j * 0.618 + t * 1.82) % 1,
        side = j % 2 ? 1 : -1
      const x = r.x + side * (0.33 + a * (0.37 + 1.2 * r.drift)) - 0.9 * r.vx * a * 0.13
      const z = a * 3.7 + 0.45
      p.setXYZ(j, x, sand(x, d - z) + z * drop + a * (0.28 + r.drift) * Math.sin(j * 92) + 0.09, z)
    }
    this.spray.setDrawRange(0, r.y > 0.12 ? 0 : 100 + Math.floor(170 * r.drift))
    p.needsUpdate = true
  }
}
