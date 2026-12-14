import { it, expect } from 'vitest'
import { Resolution } from './resolution'

it('ignores occasional long frames, scales down under sustained pressure and resets', () => {
  const adaptive = new Resolution()
  for (let i = 0; i < 600; i++) adaptive.sample(i % 75 === 0 ? 0.08 : 1 / 60)
  expect(adaptive.scale).toBe(1)
  adaptive.reset()
  for (let i = 0; i < 65; i++) adaptive.sample(1 / 40)
  expect(adaptive.scale).toBe(0.76)
  for (let i = 0; i < 200; i++) adaptive.sample(1 / 60)
  expect(adaptive.scale).toBe(0.76)
  for (let i = 0; i < 300; i++) adaptive.sample(1 / 30)
  expect(adaptive.scale).toBe(0.7)
  adaptive.reset()
  expect(adaptive.scale).toBe(1)
})
