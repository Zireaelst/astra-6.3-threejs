import * as T from 'three'
import { clamp, region } from '../run'
import { palettes } from '../sky'
import { deserts } from './board'

type P = [number, number, number]
type Quad = (a: P, b: P, c: P, d: P, tint: T.Color) => void
const colors = (...hex: string[]) => hex.map((v) => new T.Color(v))
export const skies = [
  palettes[0],
  palettes[2],
  colors('#341e55', '#bb5072', '#ffba64', '#e48976', '#ffda8e'),
  colors('#080927', '#251e60', '#557bde', '#6756ab', '#efdfaa'),
  colors('#09275a', '#20a6bf', '#91fffa', '#63c9e2', '#eafffa'),
  colors('#1b102b', '#52274c', '#fc722f', '#c3574d', '#ffd789'),
]
const slopes = [
  colors('#a24640', '#f39841', '#ffdb89'),
  colors('#651938', '#e56d30', '#ffaf54'),
  colors('#5f233c', '#c76646', '#ffcf72'),
  colors('#251451', '#473499', '#7aa8ee'),
  colors('#114071', '#137d9f', '#6ffaf0'),
  colors('#572038', '#af4233', '#ff9337'),
]
export const sector = (d: number) => Math.floor(Math.max(0, d) / region) % deserts.length
export function gradient(base: number) {
  const current = sector(base),
    next = (current + 1) % deserts.length
  return Array.from({ length: 48 }, (_, s) => {
    const a = clamp(((Math.max(0, base + s) % region) - region + 130) / 130)
    return slopes[current].map((c, j) => c.clone().lerp(slopes[next][j], a * a * (3 - 2 * a)))
  })
}
const [wall, shadow, brass, shine, obsidian, blue] = colors(
  '#692f44',
  '#36213e',
  '#ffb754',
  '#7cfff6',
  '#231342',
  '#27438c',
)
export function landmark(b: number, idx: number, r: () => number, quad: Quad) {
  const disk = (
    x: number,
    y: number,
    z: number,
    radius: number,
    top: number,
    h: number,
    color: T.Color,
    tilt = 0,
  ) => {
    const point = (j: number, k: number): P => [
      x + Math.sin((j * Math.PI) / 5) * (k ? top : radius) + k * tilt,
      y + h * k,
      z + Math.cos((j * Math.PI) / 5) * (k ? top : radius),
    ]
    for (let j = 0; j < 10; j++)
      quad(
        point(j, 0),
        point(j + 1, 0),
        point(j + 1, 1),
        point(j, 1),
        color.clone().multiplyScalar(0.82 + 0.41 * Math.sin(j * 0.628)),
      )
  }
  for (const side of [-1, 1]) {
    if (b === 2) {
      // A submerged avenue of stepped, gilded observatories.
      for (let j = 0; j < 6; j++) {
        const x = side * (20 + 32 * r()),
          z = -r() * 48,
          h = 3 + r() * 20,
          w = 3 + r() * 4
        disk(x, -14, z, w, w, h + 14, wall)
        disk(x, h, z, w * 1.11, w * 1.11, 1, shadow)
        disk(x, h + 1, z, w, w, 0.35, brass)
        disk(x, h + 1.35, z, w * 0.92, w * 0.61, w * 0.64, shadow)
        disk(x, h + 1.35 + w * 0.64, z, w * 0.61, 0.04, w * 0.52, brass)
        for (let k = -2; k < 3; k++) {
          const u = x + k * w * 0.32
          quad(
            [u - 0.31, h - 4, z + w],
            [u + 0.31, h - 4, z + w],
            [u + 0.31, h - 1, z + w],
            [u - 0.31, h - 1, z + w],
            shadow,
          )
        }
      }
      if (idx % 3 === 0) {
        disk(side * 16, -15, -23, 4, 3, 26, shadow)
        for (let j = 0; j < 9; j++) {
          const u = j * 2 * side
          disk(u, 16 - j * j * 0.09, -23, 1.35, 1.35, 2.3, wall)
          disk(u, 18.3 - j * j * 0.09, -23, 1.35, 1.35, 0.2, brass)
        }
      }
    } else if (b === 3) {
      const x = side * (24 + 21 * r()),
        z = -19 - r() * 18
      for (let j = 0; j < 7; j++) {
        const w = 1.4 + r() * 2,
          h = 2 + 8 * r()
        disk(x + side * j * 4, -10, z, w, 1, h + 9, obsidian)
        disk(x + side * j * 4, h - 1, z, 1.1, 0.1, 4, blue)
      }
      const tip = (j: number, w: number): P => [
        x + side * Math.cos(j * 0.16) * w,
        9 + Math.sin(j * 0.16) * w,
        z + 4,
      ]
      for (let j = -13; j < 13; j++) {
        const w = 9 + 2.6 * Math.cos(j * 0.12)
        quad(
          tip(j, 9),
          tip(j, w),
          tip(j + 1, 9 + 2.6 * Math.cos((j + 1) * 0.12)),
          tip(j + 1, 9),
          blue,
        )
        quad(tip(j, 8.85), tip(j, 9), tip(j + 1, 9), tip(j + 1, 8.85), shine)
      }
    } else if (b === 4) {
      for (let j = 0; j < 14; j++) {
        const x = side * (18 + 41 * r()),
          z = -r() * 48,
          h = 4 + r() ** 2 * 26,
          w = 1 + 3 * r()
        disk(x, -10, z, w, w * 0.74, h + 8, blue, side * h * 0.12)
        disk(x + side * h * 0.12, h - 2, z, w * 0.74, 0, h * 0.48, shine, side * h * 0.12)
        disk(x + side * h * 0.12, h - 3, z, w * 0.86, w * 0.86, 0.28, shine)
      }
    } else if (b === 5) {
      // Fractured walls and spiral dust columns.
      const x = side * (27 + 22 * r()),
        z = -r() * 48
      for (let j = 0; j < 8; j++) {
        const w = 2 + 3 * r()
        disk(x + side * j * 6, -11, z, w, w * 0.41, 15 + 18 * r(), shadow, side * 8)
      }
      if (side === (idx % 2 ? 1 : -1)) continue
      const ribbon = (j: number, k: number): P => [
        x + Math.sin(j * 0.59) * (3 + 0.34 * j) + 0.37 * j,
        -8 + j * 1.06 + k,
        z + Math.cos(j * 0.59) * (3 + 0.34 * j),
      ]
      for (let j = 0; j < 62; j++)
        quad(
          ribbon(j, 0),
          ribbon(j, 1.7),
          ribbon(j + 1, 1.7),
          ribbon(j + 1, 0),
          j % 11 < 2 ? brass : wall,
        )
    }
  }
}
