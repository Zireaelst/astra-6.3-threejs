import * as T from 'three'
import { bend, height, type Item, type Run } from './run'
import { soft } from './effects'

type Kind = Item['kind']
const cube = new T.BoxGeometry(),
  jewel = new T.OctahedronGeometry()
const pigment = new T.MeshBasicMaterial({ vertexColors: true })

// Bake the contrasting stone facets and inlays once, then reuse the whole silhouette.
function shape(kind: Kind) {
  const positions: number[] = [],
    colors: number[] = []
  function part(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    hex: number,
    angle = 0,
    geo: T.BufferGeometry = cube,
  ) {
    const color = new T.Color(hex),
      a = geo.attributes.position
    const m = new T.Matrix4()
      .makeRotationZ(angle)
      .scale(new T.Vector3(w, h, d))
      .setPosition(x, y, z)
    const p = new T.Vector3()
    for (let j = 0; j < (geo.index?.count ?? a.count); j++) {
      p.fromBufferAttribute(a, geo.index?.getX(j) ?? j).applyMatrix4(m)
      positions.push(p.x, p.y, p.z)
      colors.push(color.r, color.g, color.b)
    }
  }
  if (kind === 'light') {
    part(0, 0, 0, 0.185, 0.39, 0.185, 0xfffce2, 0, jewel)
    part(0, 0, 0, 1, 1, 1, 0xffaf24, 0, new T.TorusGeometry(0.32, 0.02, 5, 24))
  } else {
    const arch = kind === 'arch',
      pillar = kind === 'pillar',
      y = arch ? 1.96 : pillar ? 1.32 : 0.49
    const w = pillar ? 1.85 : 3.82,
      h = pillar ? 3 : 1.23,
      accent = pillar ? 0xff7354 : 0xffcf62
    part(0, y, 0, w, h, 0.74, 0x281932)
    for (const side of [-1, 1]) {
      part(0, y + side * (h / 2 - 0.11), 0, w + 0.05, 0.07, 0.81, accent)
      part(side * (w / 2 - 0.18), y, 0, 0.19, h + 0.06, 0.83, 0x664057)
      if (arch) part(side * 1.82, 0.65, 0, 0.22, 1.6, 0.74, 0x392542)
      if (pillar) {
        part(0, y, 0.403, 0.99, 0.145, 0.045, accent, side * 0.785)
        part(0, y + side * 0.91, 0.4, 0.068, 0.56, 0.04, accent)
      } else {
        // Paired chevrons remain readable when the runner occludes the center.
        for (const lane of [-1, 1]) {
          part(
            lane * 0.85 + side * 0.202,
            y,
            0.405,
            0.61,
            0.125,
            0.05,
            0xffe6a5,
            side * (arch ? 0.69 : -0.69),
          )
        }
      }
    }
    if (pillar) part(0, y + h / 2, 0, 1.27, 0.74, 0.55, 0x66384d, 0, jewel)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  return g
}
const kinds: Kind[] = ['light', 'arch', 'barrier', 'pillar']
function batch(kind: Kind) {
  const mesh = new T.InstancedMesh(shape(kind), pigment, kind === 'light' ? 20 : 8)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.frustumCulled = false
  return mesh
}
export class Markers extends T.Group {
  private batches = {
    light: batch('light'),
    arch: batch('arch'),
    pillar: batch('pillar'),
    barrier: batch('barrier'),
  }
  private transformScratch = new T.Matrix4()
  private halos = new T.Points(
    new T.BufferGeometry(),
    new T.PointsMaterial({
      color: 0xffab33,
      size: 1.6,
      opacity: 0.52,
      map: soft,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  )
  constructor() {
    super()
    this.halos.geometry.setAttribute(
      'position',
      new T.Float32BufferAttribute(new Float32Array(60), 3),
    )
    this.halos.frustumCulled = false
    this.add(...Object.values(this.batches), this.halos)
  }
  update(r: Run, t: number) {
    for (const k of kinds) this.batches[k].count = 0
    const p = this.halos.geometry.attributes.position
    for (const items of r.chunks.values())
      for (const item of items) {
        const { kind, d } = item,
          z = r.d - d
        if (z < -95 || z > 0.6 || (item.done && kind === 'light')) continue
        const light = kind === 'light',
          m = this.batches[kind]
        const x = item.x + bend(d),
          y = height(d) + (light ? 1.19 + 0.15 * Math.sin(t * 3 + d) : 0)
        if (light) p.setXYZ(m.count, x, y, z)
        this.transformScratch.makeRotationY(light ? t * 2 + d : 0).setPosition(x, y, z)
        m.setMatrixAt(m.count++, this.transformScratch)
      }
    for (const k of kinds) {
      const m = this.batches[k]
      m.visible = m.count > 0
      if (m.visible) m.instanceMatrix.needsUpdate = true
    }
    p.needsUpdate = true
    this.halos.geometry.setDrawRange(0, this.batches.light.count)
    this.halos.visible = this.batches.light.visible
  }
}
