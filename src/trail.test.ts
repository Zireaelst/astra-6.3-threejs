import { expect, it } from 'vitest'
import { Trail } from './trail'

it('keeps a fixed wake through sparse and dense frames with no per-point allocations', () => {
  for (const stride of [1, 4, 16, 64]) {
    const trail = new Trail(25, 0.125)
    const pool = new Set(trail.points)
    for (let i = 0; i <= 512; i += stride) {
      const d = i / 32
      trail.update(d, d * 2, d * 3)
    }
    expect(trail.count).toBe(25)
    expect(trail.points[24].d).toBe(13.125)
    for (const { x, d, value } of trail.points) {
      expect(x).toBeCloseTo(d * 2)
      expect(value).toBeCloseTo(d * 3)
    }
    expect(new Set(trail.points)).toEqual(pool)
  }
})
it('freezes at rest and clears old tracks at restarts and distant seeks', () => {
  const trail = new Trail(40, 0.2)
  trail.update(0, 1, 2)
  trail.update(3, 2, 4)
  const n = trail.count
  trail.update(3, 2, 4)
  expect(trail.count).toBe(n)
  trail.update(0, 0, 0)
  expect(trail.count).toBe(1)
  trail.update(1, 1, 1)
  trail.update(800, 1, 1)
  expect(trail.count).toBe(1)
})
