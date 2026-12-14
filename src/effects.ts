import { Trail } from './trail'
import * as T from 'three'
import type { Run } from './run'
export function falloff() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')!,
    g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'white')
  g.addColorStop(0.35, 'rgba(255,255,255,.54)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  return new T.CanvasTexture(canvas)
}
export const soft = falloff()
// Store samples in world coordinates so a lane change leaves a curved ribbon.
export class Wake extends T.Group {
  private trail = new Trail(25, 0.135)
  private lines = [-1, 1].map((side) => {
    const geometry = new T.PlaneGeometry(1, 1, 1, 24)
    const m = new T.Mesh(
      geometry,
      new T.MeshBasicMaterial({
        side: T.DoubleSide,
        color: 0xffd077,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    )
    m.frustumCulled = false
    this.add(m)
    return { m, side }
  })
  update(r: Run, x: number, y: number) {
    this.visible = r.flow > 0.34
    if (!this.visible) {
      this.trail.count = 0
      return
    }
    this.trail.update(r.d, x, y)
    for (const { side, m } of this.lines) {
      const p = m.geometry.attributes.position
      m.material.opacity = (r.flow - 0.34) * 0.9
      m.geometry.setDrawRange(0, 6 * (this.trail.count - 1))
      for (let i = 0; i < this.trail.count; i++) {
        const a = this.trail.points[i],
          z = r.d - a.d,
          f = i / 24
        for (let j = 0; j < 2; j++)
          p.setXYZ(
            i * 2 + j,
            a.x + side * (0.48 + 0.27 * f) + 0.15 * j * (1 - f),
            a.value + 0.84 + 0.17 * Math.sin(z * 2) - f * 0.36,
            z + 0.55,
          )
      }
      p.needsUpdate = true
    }
  }
}

// One draw call for a pickup burst and ground contact dust.
export class Sparks extends T.Points<T.BufferGeometry, T.PointsMaterial> {
  constructor() {
    super(
      new T.BufferGeometry(),
      new T.PointsMaterial({
        map: soft,
        size: 0.14,
        color: 0xffda87,
        depthWrite: false,
        transparent: true,
        blending: T.AdditiveBlending,
      }),
    )
    this.geometry.setAttribute(
      'position',
      new T.Float32BufferAttribute(new Float32Array(64 * 3), 3),
    )
    this.frustumCulled = false
  }
  update(r: Run, x: number, y: number, t: number) {
    const p = this.geometry.attributes.position
    const collecting = r.pickup > 0
    const count = collecting ? 64 : r.land > 0 ? 34 : r.slide ? 28 : 10
    this.visible = collecting || !r.y
    const phase = 1 - r.pickup / 0.36
    for (let j = 0; j < count; j++) {
      const a = j * 2.4,
        u = collecting ? phase : (j * 0.731 + t * 2.1) % 1
      const radius = collecting
        ? 0.36 + u * (1.1 + 0.24 * Math.cos(j))
        : 0.15 + u * (r.slide || r.land ? 0.97 : 0.37)
      p.setXYZ(
        j,
        x + Math.sin(a) * radius,
        y + (collecting ? r.y + 0.76 + u * (1 + 0.91 * Math.cos(j * 4)) : u * 0.28),
        0.35 + (collecting ? Math.cos(a) * radius * 0.61 : u * 1.43),
      )
    }
    this.material.opacity = collecting ? 0.95 * (1 - phase) : r.land ? 0.66 : 0.37
    this.geometry.setDrawRange(0, count)
    p.needsUpdate = true
  }
}

// Leave a small plume at each footfall. Each particle stays in world space as
// the runner turns or jumps, then fades before the camera catches up.
export class FootDust extends T.Points<T.BufferGeometry, T.PointsMaterial> {
  private previous = -1
  private cursor = 0
  private motes = Array.from({ length: 36 }, () => ({ d: -100, x: 0, y: 0, born: -100 }))
  constructor() {
    super(
      new T.BufferGeometry(),
      new T.PointsMaterial({
        map: soft,
        transparent: true,
        depthWrite: false,
        opacity: 0.25,
        size: 0.52,
        vertexColors: true,
        blending: T.AdditiveBlending,
      }),
    )
    this.frustumCulled = false
    for (const k of ['position', 'color'])
      this.geometry.setAttribute(
        k,
        new T.BufferAttribute(new Float32Array(this.motes.length * 3), 3),
      )
  }
  update(r: Run, x: number, y: number, t: number, snap: boolean) {
    const step = Math.floor(r.stride / Math.PI)
    if (snap) {
      this.previous = step
      for (const m of this.motes) m.born = -100
    }
    if (!r.y && step !== this.previous) {
      const side = step % 2 ? 1 : -1
      for (let j = 0; j < 12; j++) {
        const m = this.motes[this.cursor++ % this.motes.length]
        m.d = r.d
        m.x = x + side * 0.15
        m.y = y
        m.born = t
      }
    }
    this.previous = step
    const { position, color } = this.geometry.attributes
    let count = 0
    this.motes.forEach((m, i) => {
      const age = t - m.born,
        z = r.d - m.d
      if (age < 0 || age > 0.38 || z < 0 || z > 5.2) return
      const fade = (1 - age / 0.38) * (1 - z / 5.2)
      position.setXYZ(
        count,
        m.x + Math.sin(i * 19) * (0.06 + age * 2.5),
        m.y + 0.04 + age * (1.3 + Math.sin(7 * i)),
        z + 0.11 + age * Math.cos(i * 3),
      )
      color.setXYZ(count, fade, fade * 0.64, fade * 0.31)
      count++
    })
    this.geometry.setDrawRange(0, count)
    this.visible = count > 0
    position.needsUpdate = color.needsUpdate = true
  }
}
