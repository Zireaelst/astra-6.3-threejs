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
export function glow(color: number, size: number) {
  const m = new T.Sprite(
    new T.SpriteMaterial({
      map: soft,
      color,
      blending: T.AdditiveBlending,
      opacity: 0.49,
      depthWrite: false,
    }),
  )
  m.scale.setScalar(size)
  return m
}
// Store samples in world coordinates so a lane change leaves a curved ribbon.
export class Wake extends T.Group {
  private samples: { x: number; y: number; d: number }[] = []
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
      this.samples.length = 0
      return
    }
    if (!this.samples.length || this.samples[0].d > r.d || r.d - this.samples[0].d > 3)
      this.samples = Array(25).fill({ x, y, d: r.d })
    if (r.d - this.samples[0].d > 0.095) {
      this.samples.unshift({ x, y, d: r.d })
      this.samples.pop()
    }
    for (const { side, m } of this.lines) {
      const p = m.geometry.attributes.position
      m.material.opacity = (r.flow - 0.34) * 0.9
      for (let i = 0; i < 25; i++) {
        const a = this.samples[i],
          z = r.d - a.d,
          f = i / 24
        for (let j = 0; j < 2; j++)
          p.setXYZ(
            i * 2 + j,
            a.x + side * (0.48 + 0.27 * f) + 0.15 * j * (1 - f),
            a.y + 0.84 + 0.17 * Math.sin(z * 2) - f * 0.36,
            z + 0.55,
          )
      }
      p.needsUpdate = true
    }
  }
}
