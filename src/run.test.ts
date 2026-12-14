import { it, expect } from 'vitest'
import { Run, route, span } from './run'
const idle = { axis: 0, hold: false, sprint: false, slide: false }
it('streams repeatable routes with room and time to dodge', () => {
  for (let i = 0; i < 500; i++) {
    const a = route(i, 23, false)
    expect(a).toEqual(route(i, 23, false))
    for (const o of a.filter((o) => o.kind !== 'light')) {
      expect(Math.abs(o.x) + 2.05).toBeLessThan(7.5)
      expect([12, 36]).toContain(o.d - i * span)
    }
  }
})
it('keeps memory bounded beyond 100 km', () => {
  const r = new Run(123, true)
  for (let i = 0; i < 110000; i++) r.step(0.1, idle)
  expect(r.chunks.size).toBe(8)
  expect(r.hits).toBe(0)
  expect(r.d).toBeGreaterThan(100000)
})
it('limits jumps then glides and lands', () => {
  const r = new Run()
  for (let i = 0; i < 3; i++) {
    r.jump()
    r.step(0.01, idle)
  }
  expect(r.jumps).toBe(2)
  for (let i = 0; i < 60; i++) r.step(0.01, { ...idle, hold: true })
  expect(r.glide).toBe(true)
  for (let i = 0; i < 100; i++) r.step(0.01, idle)
  expect(r.y).toBe(0)
})
it('slides, vaults and recovers from a hit', () => {
  for (const kind of ['arch', 'barrier', 'pillar'] as const) {
    const r = new Run()
    r.chunks.set(0, [{ kind, d: 1, x: 0, done: false }])
    r.step(0.06, { ...idle, slide: kind === 'arch', sprint: true })
    expect(r.hits).toBe(kind === 'pillar' ? 1 : 0)
    for (let i = 0; i < 90; i++) r.step(0.01, idle)
    expect(r.stun).toBe(0)
  }
})
import { Input, assign, standard, keys } from './input'
import { Progress, records } from './save'
it('swaps bindings and rejects reserved keys', () => {
  const b = { ...standard }
  expect(assign(b, 'jump', 'KeyC')).toBe(true)
  expect(b.slide).toBe('Space')
  expect(assign(b, 'hide', 'Escape')).toBe(false)
  keys.add('KeyC')
  expect(new Input().poll(b).hold).toBe(true)
  keys.clear()
})
it('reads analog steer and controller button edges', () => {
  const pad = {
    buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: i === 0 || i === 9 })),
    axes: [-0.73],
  }
  const input = new Input()
  expect(input.poll(standard, pad)).toMatchObject({
    axis: -0.73,
    hold: true,
    pressed: true,
    pause: true,
  })
  expect(input.poll(standard, pad)).toMatchObject({ pressed: false, pause: false })
})
it('banks lifetime deltas once and keeps Zen out of score records', () => {
  const p = new Progress(),
    r = new Run(42, true)
  r.d = 1300
  r.score = 1800
  r.lights = 23
  p.bank(r)
  p.bank(r)
  expect(records).toMatchObject({ total: 1300, lights: 23, worlds: 3, best: 0, score: 0 })
})
it('queues a third jump for the next touchdown', () => {
  const r = new Run()
  r.jumps = 2
  r.y = 0.05
  r.vy = -2
  r.jump()
  for (let i = 0; i < 10; i++) r.step(1 / 120, idle)
  expect(r.jumps).toBe(1)
  expect(r.vy).toBeGreaterThan(0)
})
it('permits a complete route without taking damage at maximum sprint', () => {
  const r = new Run(4402)
  for (let i = 0; i < 36000; i++) {
    let next: import('./run').Item | undefined
    for (const items of r.chunks.values())
      for (const o of items)
        if (!o.done && o.kind !== 'light' && o.d > r.d && (!next || o.d < next.d)) next = o
    const target = next && next.x < 0 ? 3 : -3
    r.step(1 / 120, { ...idle, sprint: true, axis: Math.max(-1, Math.min(1, target - r.x)) })
  }
  expect(r.d).toBeGreaterThan(5000)
  expect(r.hits).toBe(0)
})
it('forgives a rising jump and a recently released slide', () => {
  for (const kind of ['barrier', 'arch'] as const) {
    const r = new Run()
    r.chunks.set(0, [{ kind, d: 1.01, x: 0, done: false }])
    for (let i = 0; i < 8; i++) {
      if (i === 5 && kind === 'barrier') r.jump()
      r.step(1 / 120, { ...idle, slide: kind === 'arch' && i === 0 })
    }
    expect(r.chunks.get(0)![0].done).toBe(true)
    expect(r.hits).toBe(0)
  }
})
import { Daily, dayKey, finishLine } from './daily'
it('rotates at midnight UTC and closes the race at a reproducible finish line', () => {
  const a = new Daily('2026-12-13'),
    b = new Daily('2026-12-13')
  expect(dayKey(new Date('2026-12-13T02:59:59+03:00'))).toBe('2026-12-12')
  expect(a.chunks).toEqual(b.chunks)
  expect(a.chunks).not.toEqual(new Daily('2026-12-14').chunks)
  expect(a.chunks.get(1)?.filter((o) => o.kind !== 'light')).toHaveLength(2)
  for (let i = 0; i < 20000; i++) a.step(1 / 120, idle)
  expect(a.d).toBe(finishLine)
  const score = a.result
  a.step(0.1, idle)
  expect(a.result).toBe(score)
  const p = new Progress()
  p.bank(a)
  expect(records.daily).toBe(score)
  expect(records.best).toBe(0)
})
it('rides a rail, grants a short exit window and kicks away once', () => {
  const r = new Run(432, true)
  r.d = 3 * span + 6
  r.x = 3.7
  r.stream()
  r.jump()
  for (let i = 0; i < 65; i++) r.step(1 / 120, { ...idle, axis: 1 })
  expect(r.wall).toBe(1)
  expect(r.y).toBeGreaterThan(1)
  for (let i = 0; i < 5; i++) r.step(1 / 120, idle)
  expect(r.wall).toBe(0)
  r.jump()
  r.step(1 / 120, idle)
  expect(r.vx).toBeLessThan(-10)
  expect(r.vy).toBeGreaterThan(7)
  for (let i = 0; i < 180; i++) r.step(1 / 120, idle)
  expect(r.y).toBe(0)
})

it.each([1, -1])('pushes clear of rail %i before restoring held steering', (axis) => {
  const r = new Run(432, true)
  r.d = (axis === 1 ? 3 : 8) * span + 8
  r.x = axis * 3.75
  const tick = (frames: number) => {
    for (let i = 0; i < frames; i++) r.step(1 / 120, { ...idle, axis })
  }
  r.jump()
  tick(35)
  expect(r.wall).toBe(axis)
  r.jump()
  tick(25)
  expect(r.x * axis).toBeLessThan(1.8)
  expect(r.wall).toBe(0)
  tick(40)
  expect(r.vx * axis).toBeGreaterThan(7)
  expect(r.wall).toBe(0)
})

it('launches at running speed, responds to sprint and recovers quickly', () => {
  const r = new Run()
  for (let i = 0; i < 120; i++) r.step(1 / 120, idle)
  expect(r.d).toBeGreaterThanOrEqual(16)
  expect(r.stride / Math.PI).toBeCloseTo(4.08, 1)
  for (let i = 0; i < 60; i++) r.step(1 / 120, { ...idle, sprint: true })
  expect(r.speed).toBeGreaterThan(20)
  r.stun = 0.39
  for (let i = 0; i < 120; i++) r.step(1 / 120, idle)
  expect(r.speed).toBeGreaterThan(15.5)
})
