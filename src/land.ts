import { windPrint, sandLighting } from './sandlight'
import { names, wallSide } from './run'
import { poolCenter } from './water'
import { guardian } from './guardians'
import * as T from 'three'
import { bend, height, random, span, region, clamp } from './run'
import { palettes, time } from './sky'
type P = [number, number, number]
type C = T.Color
const shade = (c: C, k: number) => c.clone().multiplyScalar(k)
const stone = new T.Color('#392638'),
  gold = new T.Color('#ffcb66'),
  red = new T.Color('#ba2636')
const mat = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
const windMap = { value: windPrint() }
mat.onBeforeCompile = (s) => {
  s.uniforms.clock = time
  s.uniforms.windMap = windMap
  s.fragmentShader =
    'uniform sampler2D windMap; varying vec3 vFloor;\n' +
    s.fragmentShader.replace('#include <color_fragment>', sandLighting)
  s.vertexShader =
    'varying vec3 vFloor; uniform float clock;attribute float wind;\n' +
    s.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
 vFloor=vec3(position.xz,float(wind==-100.));
 if(wind==-100.){}else if(wind<0.) transformed.y+=.64*sin(clock*.66+wind);else{
 transformed.x+=wind*(.42*sin(position.x*.73+position.z*.4+clock*2.)+.25*sin(position.z+clock*3.));
 transformed.y+=abs(wind)*.14*cos(clock*3.+position.x);}`,
    )
}
export class Land extends T.Mesh<T.BufferGeometry, T.MeshBasicMaterial> {
  index = -100
  seed = 0
  solidCount = 0
  fullCount = 0
  constructor() {
    super(new T.BufferGeometry(), mat)
  }
  fill(i: number, seed: number, detail: number) {
    this.index = i
    this.seed = seed
    const base = i * span,
      r = random(seed + Math.imul(373837, i)),
      biome = Math.max(0, Math.floor(base / region)) % names.length
    const c = palettes[biome],
      forest = biome === 1,
      desert = biome === 2,
      ice = biome === 3,
      cosmos = biome === 4,
      ocean = biome === 5
    const pos: number[] = [],
      col: number[] = [],
      winds: number[] = []
    let levitate = 0
    function point(a: P, color: C, w = levitate) {
      pos.push(...a)
      col.push(color.r, color.g, color.b)
      winds.push(w)
    }
    function tri(a: P, b: P, d: P, color: C) {
      point(a, color)
      point(b, color)
      point(d, color)
    }
    function quad(a: P, b: P, d: P, e: P, color: C) {
      tri(a, b, d, color)
      tri(a, d, e, color)
    }
    function tower(
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      top: number,
      color: C,
      n = 4,
      lean = 0,
    ) {
      const p = (j: number, k: number): P => [
        x + lean * k + Math.sin(((j + 0.5) * Math.PI * 2) / n) * (k ? top : w),
        y + h * k,
        z + Math.cos(((j + 0.5) * Math.PI * 2) / n) * (k ? top : w),
      ]
      for (let j = 0; j < n; j++) {
        quad(
          p(j, 0),
          p(j + 1, 0),
          p(j + 1, 1),
          p(j, 1),
          shade(color, 0.62 + 0.52 * Math.sin((j * 6.28) / n) + r() * 0.16),
        )
        tri(p(j, 1), p(j + 1, 1), [x + lean, y + h, z], shade(color, 1.35))
      }
    }
    const pool = poolCenter(i)
    function ground(a: number, s: number): P {
      const d = base + s,
        x = bend(d) + a,
        f = Math.max(0, Math.abs(a) - 4)
      let y =
        height(d) +
        f *
          (0.19 + 0.165 * Math.sin(0.23 * x + 0.082 * d) + 0.132 * Math.cos(0.16 * x - 0.12 * d)) +
        0.09 * Math.sin(x * 2 + d) * clamp(f)
      if (forest && f > 0) {
        const dist = Math.max(Math.abs(x - pool.x) / 6, Math.abs(s - 24) / 16)
        const blend = clamp((1.3 - dist) * 3) * clamp(f)
        y += (pool.y + (dist - 0.65) * 2.5 - y) * blend
      }
      if (ocean && f > 0) y = height(d) - clamp(f) * 2.3
      if (cosmos && f > 0)
        y -=
          clamp(f / 6) *
          clamp(
            Math.min(
              base + s - Math.floor(base / region) * region,
              (Math.floor(base / region) + 1) * region - base - s,
            ) / 60,
          ) *
          36
      return [x, y, -s]
    }
    function tint(s: number, j: number) {
      const f = clamp(((Math.max(0, base + s) % region) - region + 130) / 130)
      const b = Math.floor(Math.max(0, base + s) / region) % names.length
      return palettes[b][j].clone().lerp(palettes[(b + 1) % names.length][j], f * f * (3 - 2 * f))
    }
    const cols = [
      -85, -54, -38, -27, -20, -14, -10, -8, -6, -5, -4, -2, 0, 2, 4, 5, 6, 8, 10, 14, 20, 27, 38,
      54, 85,
    ]
    // Reserve a wind attribute value for the stationary ground surface.
    levitate = -100
    for (let s = 0; s < span; s += 2)
      for (let j = 1; j < cols.length; j++) {
        const a = cols[j - 1],
          b = cols[j],
          trail = Math.abs((a + b) / 2) < 4
        const color = trail
          ? tint(s, 4)
          : tint(s, 5).lerp(tint(s, 6), 0.35 + 0.3 * Math.sin(a * 0.6 + s * 0.19))
        const light = trail
          ? 0.83 + 0.045 * Math.cos(s * 0.25 + a * 0.73)
          : 0.84 + 0.24 * Math.cos(a * 0.45 - s * 0.31)
        const p = ground(a, s),
          q = ground(b, s),
          u = ground(b, s + 2),
          v = ground(a, s + 2)
        tri(p, q, u, shade(color, light + r() * 0.05))
        tri(p, u, v, shade(color, light + r() * 0.05))
      }
    levitate = 0
    for (let j = 0; j < 90; j++) {
      const a = (r() < 0.5 ? -1 : 1) * (4.6 + 32 * r() ** 2),
        [x, y, z] = ground(a, r() * 48),
        w = 0.13 + r() ** 3 * Math.abs(a) * 0.22
      tower(
        x,
        y - w * 0.65,
        z,
        w,
        w * (0.86 + r() * 0.7),
        w * (0.13 + r() * 0.56),
        c[6],
        5,
        w * (r() - 0.5),
      )
      if (ice && j % 3 === 0) {
        const size = 0.48 + 2 * r()
        tower(
          x,
          y - 0.7,
          z,
          0.55 * size,
          size * 2.5,
          0.035,
          r() < 0.5 ? c[8] : c[5],
          5,
          size * (r() - 0.5),
        )
      }
      if (forest && j % 2) {
        const f = 0.42 + r() * 1.5
        tower(x, y, z, 0.12 * f, f, 0.07 * f, c[8], 5)
        tower(x, y + 0.78 * f, z, 0.6 * f, 0.43 * f, 0.19 * f, shade(c[8], 1.6), 7)
        tower(x, y + 0.75 * f, z, 0.6 * f, 0.055 * f, 0.6 * f, shade(c[8], 3), 7)
      }
    }
    function monument(x: number, y: number, z: number, h: number, w: number) {
      tower(x, y - 9, z, w * 1.42, 10, w * 1.32, stone)
      tower(x, y, z, w, h, w * 0.69, c[7])
      for (const k of [0.12, 0.74, 0.79, 0.92])
        tower(
          x,
          y + h * k,
          z,
          w * (1.1 - 0.31 * k),
          h * 0.026,
          w * (1.1 - 0.31 * k),
          k === 0.79 ? gold : stone,
        )
      tower(x, y + h, z, w * 0.86, h * 0.11, 0.04, c[7])
      const front = z + w * 0.74
      quad(
        [x - 0.045, y + h * 0.35, front],
        [x + 0.045, y + h * 0.35, front],
        [x + 0.045, y + h * 0.7, front],
        [x - 0.045, y + h * 0.7, front],
        gold,
      )
      quad(
        [x, y + h * 0.68, front],
        [x + w * 0.21, y + h * 0.59, front],
        [x, y + h * 0.5, front],
        [x - w * 0.21, y + h * 0.59, front],
        gold,
      )
      if (biome === 0) {
        for (let j = 0; j < 12; j++) {
          const p = (k: number, b: number): P => [
            x + k * w * 0.25,
            y + h * 0.75 - w * (0.55 * b + 0.04 * k + 0.21 * Math.sin(k * 0.58) + k * k * 0.004),
            front + 0.04,
          ]
          const v = (k: number, b: number) => point(p(k, b), red, k * 0.07)
          v(j, 0)
          v(j, 1)
          v(j + 1, 1)
          v(j, 0)
          v(j + 1, 1)
          v(j + 1, 0)
        }
      }
    }
    const economical = detail < 2000
    for (let j = 0; j < (forest ? 29 : ice ? 14 : cosmos ? 9 : 5); j++) {
      const [x, y, z] = ground((j % 2 ? 1 : -1) * (13 + r() * 41), r() * 48),
        h = 10 + 24 * r(),
        w = 1 + 3 * r()
      if (ocean) {
        const high = 5 + 15 * r()
        tower(x, y - 6, z, w * 2, high, w, c[7], 7)
        tower(x, y + high - 6, z, w * 1.26, 0.53, w * 1.26, c[4], 7)
        tower(x, y + high - 5.5, z, w * 1.36, 1, w * 0.35, c[5], 8)
        const front = z + w * 1.11
        for (let k = 0; k < 6; k++) {
          const u = x + w * (k / 6 - 0.5)
          const top = y + high - 5.92
          const tint = shade(c[8], 0.62 + r() * 0.61)
          quad(
            [u, top, front],
            [u + w / 6, top, front],
            [u + w * 0.24, y, front + 1.2],
            [u, y, front + 1.2],
            tint,
          )
        }
      } else if (ice) {
        const w1 = w * (2 + r()),
          tilt = w * (r() - 0.5) * 2.5
        tower(x, y - 9, z, w1, h + 7, w, c[6], 6, tilt)
        tower(x + tilt, y + h - 2, z, w, h * (0.2 + r() * 0.31), 0.01, c[4], 6, -w * 0.35)
        tower(x + tilt * 0.6, y + h * 0.51, z, w * 0.51, h * 0.51, 0.01, c[5], 5, w * 1.63)
      } else if (cosmos) {
        const lev = 22 * r() - 7
        levitate = -1 - j * 0.9
        tower(x, lev - 10, z, 0.08, 10, w * 1.82, c[7], 6)
        tower(x, lev, z, w * 1.87, 0.36, w * 1.87, c[8], 6)
        if (j % 3 === 1) {
          for (const sign of [-1, 1]) {
            tower(x + sign * w, lev, z, w * 0.35, h * 0.3, w * 0.27, c[7], 5)
            tower(x + sign * w, lev + h * 0.21, z, w * 0.36, 0.34, w * 0.36, c[8], 5)
          }
          for (let k = -3; k <= 3; k++)
            tower(
              x + (w * k) / 3,
              lev + h * 0.29 + 0.7 - 0.09 * k * k,
              z,
              w * 0.31,
              1.13,
              w * 0.31,
              c[6],
              4,
            )
        } else if (j % 3 === 2) {
          tower(x, lev, z, w * 1.65, h * 0.28, w * 0.76, c[7], 5)
          tower(x, lev + h * 0.28, z, w * 0.81, 1, 0.05, c[8], 5)
        } else {
          tower(x, lev, z, w * 1.1, 0.22, w * 1.1, c[5], 6)
          tower(x, lev + 0.7, z, 0.04, w, w * 0.66, c[8], 5)
          tower(x, lev + w + 0.7, z, w * 0.66, w, 0.04, c[8], 5)
        }
        for (let k = 0; k < 5; k++) {
          const u = x + r() * 7,
            v = lev + 7 * r(),
            w1 = 0.16 + r() * 0.66
          tower(u, v, z, 0.01, w1, w1 * 0.62, c[8], 4)
          tower(u, v + w1, z, w1 * 0.62, w1, 0.01, c[8], 4)
        }
        levitate = 0
      } else if (forest) {
        if (economical && j >= 17) continue
        tower(x, y - 10, z, w, h + 8, w * 0.41, c[7], 7, 2)
        for (const side of [-1, 1]) {
          tower(x + side * w * 1.6, y - 3, z, w * 0.57, 6, w * 0.25, c[7], 5, -side * w * 1.36)
          tower(x + 2, y + h - 9, z, w * 0.48, 6, w * 0.2, c[7], 5, side * w * 2)
        }
        for (let k = 0; k < 4; k += economical ? 2 : 1)
          tower(
            x + 2 + r() * 5,
            y + h - 7 + k * 2,
            z,
            6 + r() * 5,
            5,
            3,
            (economical ? k === 2 : k % 2) ? c[6] : c[5],
            economical ? 5 : 8,
          )
      } else if (desert && j === 0 && i % 3 !== 0) {
        guardian(bend(base + 20) - (i % 2 ? 19 : -19), height(base + 20), -23, 5.8, quad)
      } else if (desert) {
        tower(x, y - 9, z, w * 2, h + 5, w, c[7], 6)
        tower(x, y + h - 5, z, w, h * 0.28, w * 1.2, c[7], 6)
        tower(x, y + h - 3, z, w * 1.25, 0.31, w * 1.25, gold, 6)
      } else if (j % 3 === 0) {
        tower(x, y - 8, z, w * 2, h, w * 1.22, c[6], 5, w * 0.7)
        tower(x + w * 0.7, y + h - 9, z, w, 3, w * 0.8, c[7], 5)
      } else monument(x, y, z, h, w)
    }
    const s = i === 0 ? 14 : 9 + r() * 26
    const gate = i % 4 === 2 || i % 12 === 11
    for (const side of [-1, 1]) {
      const [x, y, z] = ground(side * (gate ? 6.9 : 8 + r() * 6), s)
      if (gate || i === 0 || (!desert && r() < 0.55))
        monument(
          x,
          gate || cosmos ? height(base + s) : y,
          z,
          gate ? 11 : 7 + r() * 12,
          gate ? 2 : 1.7,
        )
    }
    if (gate) {
      const x = bend(base + s),
        y = height(base + s)
      for (let j = -9; j <= 9; j++) tower(x + j, y + 8 - 0.036 * j * j, -s, 0.82, 1.75, 0.82, c[7])
      tower(x, y + 6.45, -s, 0.08, 1.45, 1, gold)
    }
    if (cosmos || ocean) {
      for (let j = 0; j < 48; j += 2)
        for (const side of [-1, 1]) {
          const [x, y, z] = ground(side * 4, j)
          tower(x, y - 0.4, z, 0.33, 0.58, 0.33, c[8])
          if (j % 8 === 0) tower(x, y, z, 0.19, 1.2, 0.06, c[8])
        }
    }
    const side = wallSide(i)
    if (side) {
      // Follow the same curve as the player, with a continuous bright contact rail.
      const edge = (s: number, h: number, w = 0): P => [
        bend(base + s) + (4.22 + w) * side,
        height(base + s) + h,
        -s,
      ]
      for (let s = 4; s < 44; s += 2) {
        const band = (low: number, high: number, offset: number, color: C) =>
          quad(
            edge(s, low, offset),
            edge(s, high, offset),
            edge(s + 2, high, offset),
            edge(s + 2, low, offset),
            color,
          )
        band(-1, 3.25, 0, s % 4 ? c[7] : shade(c[7], 1.28))
        band(1.25, 1.34, -0.024, gold)
        band(2.94, 3.14, -0.036, c[8])
        quad(edge(s, 3.25), edge(s, 3.25, 1), edge(s + 2, 3.25, 1), edge(s + 2, 3.25), c[6])
        if (s % 4 === 0)
          quad(
            edge(s + 0.5, 2, -0.047),
            edge(s + 1, 2.52, -0.047),
            edge(s + 1.5, 2, -0.047),
            edge(s + 1, 1.48, -0.047),
            gold,
          )
      }
      for (const s of [4, 44]) {
        quad(edge(s, -1), edge(s, 3.25), edge(s, 3.25, 1), edge(s, -1, 1), c[6])
      }
    }
    this.solidCount = winds.length
    const grit = random(i + 723)
    for (let j = 0; j < 340; j++) {
      const s = grit() * span,
        a = (grit() - 0.5) * 9,
        [x, y, z] = ground(a, s),
        w = 0.018 + grit() ** 4 * 0.38
      tri(
        [x - w, y + 0.045, z],
        [x + w, y + 0.045, z],
        [x, y + 0.045, z - w * 0.6],
        shade(tint(s, 5), 0.65 + grit()),
      )
    }

    const grass = random(i + 643)
    for (let j = 0; j < detail * (ice || cosmos || ocean ? 0 : desert ? 0.16 : 1); j++) {
      const s = grass() * span,
        a = (3.75 + 16 * grass() ** 2) * (grass() < 0.5 ? -1 : 1)
      const [x, y, z] = ground(a, s),
        h = 0.1 + grass() * 0.66,
        w = 0.045 + 0.12 * grass()
      const color = shade(grass() < 0.22 ? tint(s, 8) : tint(s, 5), 0.5 + grass() * 1.1)
      point([x - w, y - 0.16, z], c[6])
      point([x + w, y - 0.16, z], color)
      point([x + h * 0.48, y + h, z], color, h * 0.67)
    }
    this.fullCount = winds.length
    for (const [key, data, size] of [
      ['position', pos, 3],
      ['color', col, 3],
      ['wind', winds, 1],
    ] as const) {
      let attr = this.geometry.getAttribute(key) as T.BufferAttribute
      if (!attr || attr.array.length < data.length) {
        if (attr) this.geometry.dispose()
        attr = new T.BufferAttribute(
          new Float32Array(Math.ceil((data.length / size) * 1.25) * size),
          size,
        )
        attr.setUsage(T.DynamicDrawUsage)
        this.geometry.setAttribute(key, attr)
      }
      attr.array.set(data)
      // A reused bank may be much larger than the visible chunk.
      attr.clearUpdateRanges()
      attr.addUpdateRange(0, data.length)
      attr.needsUpdate = true
    }
    this.geometry.setDrawRange(0, winds.length)
    this.geometry.boundingSphere = new T.Sphere(new T.Vector3(0, 10, -24), 108)
  }
}
