import { expect, it } from 'vitest'
import { melody } from './score'

it.each([true, false])('varies four verses with rests and flow responses (surf %s)', (surf) => {
  for (let biome = 0; biome < 6; biome++) {
    const play = (flow: number, start = 0) =>
      Array.from({ length: 128 }, (_, i) => melody(i + start, biome, surf, flow))
    const calm = play(0)
    const fast = play(1)
    expect(calm).toEqual(play(0, 128))
    expect(new Set([0, 32, 64, 96].map((i) => calm.slice(i, i + 32).join()))).toHaveLength(4)
    expect(fast.filter((x) => x !== null).length).toBeGreaterThan(
      calm.filter((x) => x !== null).length,
    )
    expect(fast).toContain(null)
    fast.forEach((pitch, i) => {
      if (calm[i] !== null) expect(pitch).toBe(calm[i])
      if (pitch !== null) expect([0, 2, 4, 7, 9]).toContain((pitch + 12) % 12)
    })
  }
})
