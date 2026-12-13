import { expect, it } from 'vitest'
import { palettes } from './sky'
import { names, region, span } from './run'
import { Land } from './land'
import { deserts } from './dunes/board'
import { sector, skies, gradient } from './dunes/art'

it('has complete palettes and finite geometry for every landscape and rollover', () => {
  expect(palettes).toHaveLength(names.length)
  const land = new Land()
  for (let i = -1; i <= names.length; i++) {
    land.fill((i * region) / span, 432, 1200)
    const g = land.geometry
    expect(g.drawRange.count).toBeGreaterThan(0)
    for (const attr of Object.values(g.attributes)) {
      expect(attr.count).toBeGreaterThanOrEqual(g.drawRange.count)
      expect(attr.array.every(Number.isFinite)).toBe(true)
      if ('updateRanges' in attr)
        expect(attr.updateRanges).toEqual([{ start: 0, count: g.drawRange.count * attr.itemSize }])
    }
  }
  land.geometry.dispose()
})
it('blends dunes without steps at region boundaries and wraps the cycle', () => {
  expect(skies).toHaveLength(deserts.length)
  for (let i = 1; i <= deserts.length; i++) {
    const before = gradient(i * region - span).at(-1)!
    const after = gradient(i * region)[0]
    expect(sector(i * region)).toBe(i % deserts.length)
    for (let j = 0; j < before.length; j++)
      expect(Math.abs(before[j].r - after[j].r)).toBeLessThan(0.001)
  }
})
