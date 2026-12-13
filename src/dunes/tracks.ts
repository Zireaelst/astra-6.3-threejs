import { Trail } from '../trail'
import * as T from 'three'
import { Board, drop, sand } from './board'
// Cache the last contact points in route space. A transparent break marks each jump.
export class Tracks extends T.Mesh<T.BufferGeometry, T.MeshBasicMaterial> {
  private trail = new Trail(40, 0.2)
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
    this.trail.update(r.d, r.x, r.y > 0.05 ? 0 : 0.22 + r.drift * 0.16)
    const p = this.geometry.attributes.position
    for (let i = 0; i < this.trail.count; i++) {
      const { x, d, value: width } = this.trail.points[i]
      for (let j = 0; j < 2; j++) {
        const u = x + (j ? 1 : -1) * width * (1 - i / 40)
        p.setXYZ(i * 2 + j, u, sand(u, d) + drop * (r.d - d) + 0.048, r.d - d)
      }
    }
    p.needsUpdate = true
    this.geometry.setDrawRange(0, 6 * (this.trail.count - 1))
  }
}
