import { it, expect } from 'vitest'
import { bend, span, wallSide } from './run'
import { railOrbit } from './photo'

it('keeps the orbit lens inside curved rails in both directions and allows a free return', () => {
  for (let i = 3; i < 72; i += 5) {
    const side = wallSide(i)
    for (let step = 4; step <= 51; step++) {
      const d = i * span + step
      for (const radius of [5.45, 6.18]) {
        const x = bend(d - 5.7) + side * 3.45
        const angle = railOrbit(d, x, radius, side * 0.62)
        const center = bend(d - radius * Math.cos(angle))
        expect(side * (x + radius * Math.sin(angle) - center)).toBeLessThan(3.9)
        expect(railOrbit(d, x, radius, -side * 0.62)).toBe(-side * 0.62)
      }
    }
  }
  expect(railOrbit(90, 3, 6, 0.62)).toBe(0.62)
})
