import * as T from 'three'
type P = [number, number, number]
type C = T.Color
// Coordinates in units of half a mask. Facets face the arriving runner.
export function guardian(
  x: number,
  y: number,
  z: number,
  w: number,
  quad: (a: P, b: P, c: P, d: P, color: C) => void,
) {
  const point = (a: number, b: number, f: number): P => [x + w * a, y + w * b, z + w * f]
  const stone = new T.Color('#512039'),
    dark = new T.Color('#31172e'),
    lit = new T.Color('#93403c'),
    gold = new T.Color('#ff9939')
  for (const s of [-1, 1]) {
    const p = (a: number, b: number, f: number) => point(a * s, b, f)
    const color = s > 0 ? lit : stone
    quad(p(0, -2, 0.7), p(2.4, -2, 0), p(1.8, 1.62, 0), p(0, 2.1, 0.5), color)
    quad(p(0.45, 1.1, 0.75), p(2.1, 1, 0.5), p(2.36, -1.8, 0.6), p(0.8, -1.8, 1), dark)
    for (let i = 0; i < 3; i++)
      quad(
        p(0.9 + i * 0.28, 1.02, 0.76),
        p(0.98 + i * 0.28, 1.02, 0.76),
        p(1.19 + i * 0.28, -1.8, 0.97),
        p(1.11 + i * 0.28, -1.8, 0.97),
        lit,
      )
    quad(p(0, 1.18, 1.33), p(0.43, 1.26, 1.1), p(0.88, 3, 0.66), p(0, 3, 1.13), color)
    quad(p(0.43, 1.26, 1.1), p(0.94, 1.66, 0.27), p(1.1, 3, 0.16), p(0.88, 3, 0.66), dark)
    quad(p(0.08, 2.46, 1.21), p(0.79, 2.58, 0.83), p(0.74, 2.32, 0.84), p(0.17, 2.25, 1.17), dark)
    quad(p(0.18, 2.34, 1.23), p(0.65, 2.43, 0.98), p(0.56, 2.35, 1.02), p(0.22, 2.29, 1.23), gold)
    quad(
      p(0, 2.54, 1.16),
      p(0.18, 2.4, 1.16),
      p(0.13, 1.89, 1.32),
      p(0, 1.86, 1.52),
      s > 0 ? gold : dark,
    )
    quad(p(0, 1.56, 1.34), p(0.34, 1.59, 1.17), p(0.28, 1.64, 1.21), p(0, 1.63, 1.34), dark)
    quad(p(0, 2.73, 1.28), p(1.22, 2.85, 0.68), p(1.52, 4.35, 0.39), p(0, 3.62, 1), color)
    quad(p(0, 2.73, 1.29), p(1.22, 2.85, 0.69), p(1.25, 2.99, 0.68), p(0, 2.86, 1.29), gold)
    quad(p(0.88, 2.8, 0.76), p(1.25, 2.75, 0.4), p(1.62, 0.62, 0.52), p(1.04, 0.84, 0.68), stone)
    quad(p(0.7, 2.99, 0.91), p(1.19, 3.17, 0.76), p(1.32, 4.72, 0.59), p(1, 4, 0.8), dark)
  }
  quad(
    point(0, 2.67, 1.31),
    point(-0.24, 3.13, 1.24),
    point(0, 3.63, 1.17),
    point(0.24, 3.13, 1.24),
    gold,
  )
}
