import { it, expect } from 'vitest'
import { Board, sand, slope } from './board'
const c = { axis: 0, slide: false, sprint: false, hold: false }
it('accelerates faster downhill than uphill', () => {
  const a = new Board(),
    b = new Board()
  for (let i = 0; i < 100; i++) {
    if (slope(0, i) > 0.09) a.d = i
    if (slope(0, i) < -0.32) b.d = i
  }
  a.step(0.01, c)
  b.step(0.01, c)
  expect(b.speed).toBeGreaterThan(a.speed)
})
it('supports carving, drifting and spending boost', () => {
  const r = new Board()
  for (let i = 0; i < 70; i++) r.step(1 / 120, { ...c, axis: 1, slide: true })
  expect(r.x).toBeGreaterThan(1)
  expect(r.fuel).toBeGreaterThan(0.35)
  const fuel = r.fuel
  for (let i = 0; i < 40; i++) r.step(1 / 120, { ...c, sprint: true })
  expect(r.fuel).toBeLessThan(fuel)
})
it('launches, rotates a half turn and lands in alignment', () => {
  const r = new Board()
  r.jump()
  for (let i = 0; i < 46; i++) r.step(1 / 120, { ...c, slide: true })
  expect(r.y).toBeGreaterThan(0.1)
  for (let i = 0; i < 300 && r.y > 0; i++) r.step(1 / 120, c)
  expect(r.y).toBe(0)
  expect(r.tricks).toBe(1)
  expect(r.hits).toBe(0)
})
it('remains on a bounded, finite surface over multiple regions', () => {
  const r = new Board()
  let launch = false
  for (let i = 0; i < 40000; i++) {
    r.step(1 / 120, { ...c, axis: Math.sin(i * 0.011), sprint: i % 500 < 120 })
    if (r.y > 0.1) launch = true
    if (r.y < 0 || Math.abs(r.x) > 10 || !Number.isFinite(sand(r.x, r.d) + r.y))
      throw Error('invalid board position')
  }
  expect(launch).toBe(true)
  expect(r.chunks.size).toBe(0)
})
it.each([-1, 1])('preserves rider heading into a switch landing in direction %i', (axis) => {
  const r = new Board()
  r.jump()
  for (let i = 0; i < 44; i++) r.step(1 / 120, { ...c, axis, slide: true })
  expect(r.y).toBeGreaterThan(0)
  for (let i = 0; i < 250 && r.y > 0; i++) {
    const before = r.heading
    r.step(1 / 120, c)
    expect(Math.cos(r.heading - before)).toBeGreaterThan(0.999)
  }
  expect(r.switched).toBe(true)
  expect(r.spin).toBe(0)
  expect(r.tricks).toBe(1)
  for (let i = 0; i < 70; i++) r.step(1 / 120, c)
  expect(r.heading).toBeCloseTo(Math.PI, 3)
})
