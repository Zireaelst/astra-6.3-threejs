import * as T from 'three'
import { Board, drop, sand } from './board'
// Cache the last contact points in route space. A transparent break marks each jump.
export class Tracks extends T.Mesh<T.BufferGeometry, T.MeshBasicMaterial> {
  private samples: { x: number; d: number; width: number }[] = []
  constructor() {
    super(
      new T.PlaneGeometry(1, 1, 1, 39),
      new T.MeshBasicMaterial({
        color: 0xa84826,
        side: T.DoubleSide,
        transparent: true,
        opacity: 0.38,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      }),
    )
    this.frustumCulled = false
  }
  update(r: Board) {
    const prev = this.samples[0]
    if (prev && (r.d - prev.d > 4 || prev.d > r.d)) this.samples.length = 0
    if (!this.samples.length || r.d - prev.d > 0.16) {
      this.samples.unshift({ x: r.x, d: r.d, width: r.y > 0.05 ? 0 : 0.22 + r.drift * 0.16 })
      if (this.samples.length > 40) this.samples.pop()
    }
    const p = this.geometry.attributes.position
    this.samples.forEach(({ x, d, width }, i) => {
      for (let j = 0; j < 2; j++) {
        const u = x + (j ? 1 : -1) * width * (1 - i / 40)
        p.setXYZ(i * 2 + j, u, sand(u, d) + drop * (r.d - d) + 0.048, r.d - d)
      }
    })
    p.needsUpdate = true
    this.geometry.setDrawRange(0, 6 * (this.samples.length - 1))
  }
}
