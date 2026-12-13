import { it, expect } from 'vitest'
import { Run } from './run'
import { standard } from './input'
import { hintFor } from './guide'

it('teaches the hazard actually placed by the seed and respects bindings', () => {
  const seen = new Set()
  for (let seed = 1; seed <= 100; seed++) {
    const r = new Run(seed)
    r.d = 92
    const hazard = r.chunks.get(2)![0]
    seen.add(hazard.kind)
    const keyHint = hintFor(r, { ...standard, slide: 'KeyX', jump: 'KeyG' }, false)
    const padHint = hintFor(r, standard, true)
    if (hazard.kind === 'barrier') {
      expect(keyHint).toContain('G  ·  Jump')
      expect(padHint).toContain('RT')
    } else if (hazard.kind === 'pillar') {
      expect(keyHint).toContain('Steer')
    } else {
      expect(keyHint).toContain('X  ·  Slide')
      expect(padHint).toContain('B  ·  Slide')
    }
    hazard.done = true
    expect(hintFor(r, standard, false)).toBe('')
  }
  expect(seen).toEqual(new Set(['arch', 'barrier', 'pillar']))
})
it('keeps Zen quiet and fades instruction after the opening', () => {
  const r = new Run(432, true)
  r.d = 52
  expect(hintFor(r, standard, true)).toBe('')
  r.zen = false
  r.d = 387
  r.stream()
  expect(hintFor(r, standard, true)).toBe('')
})
