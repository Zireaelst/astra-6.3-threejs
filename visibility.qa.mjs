import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('http://localhost:5173/?qa')
  const result = await page.evaluate(async () => {
    const { View, Run, region, route, span, Board, slope, Photo } =
      await import('/visibility.fixture.mjs')
    const v = new View()
    v.resize(0)
    const scratch = document.createElement('canvas')
    scratch.width = 160
    scratch.height = 90
    const ctx = scratch.getContext('2d', { willReadFrequently: true })
    const empty = new Set()
    const sample = (photo, visible) => {
      v.hero.visible = visible
      photo.draw(empty, 0)
      ctx.drawImage(v.renderer.domElement, 0, 0, 160, 90)
      return ctx.getImageData(0, 0, 160, 90).data
    }
    const scores = []
    for (const surf of [false, true])
      for (const seed of [432, 283])
        for (let i = 0; i < 6; i++) {
          const r = surf ? new Board(seed) : new Run(seed)
          if (surf) {
            r.x = seed === 432 ? -9 : 9
            const options = Array.from({ length: region }, (_, j) => i * region + j)
            r.d = options.reduce((a, b) => (slope(r.x, a) < slope(r.x, b) ? a : b))
          } else {
            const items = Array.from({ length: 12 }, (_, j) =>
              route((i * region) / span + j, seed, false),
            ).flat()
            const pillar =
              items.find((o) => o.kind === 'pillar') ?? items.find((o) => o.kind === 'arch')
            r.d = pillar.d + 0.4
            r.x = pillar.x + (pillar.x > 0 ? -1.4 : 1.4)
            r.stream()
          }
          for (const key of ['KeyA', 'KeyD']) {
            v.hero.visible = true
            v.draw(
              r,
              1,
              false,
              { quality: 0, fov: 82, motion: 1, landing: 1, cloak: '#ff392b' },
              true,
            )
            if (!!v.sea?.visible !== surf) throw Error('Scene and simulation do not match')
            const photo = new Photo(v, surf ? undefined : r.d)
            photo.draw(new Set([key, 'KeyS', 'ArrowDown']), 1)
            const a = sample(photo, true),
              b = sample(photo, false)
            let pixels = 0
            for (let j = 0; j < a.length; j += 4)
              if (
                Math.abs(a[j] - b[j]) +
                  Math.abs(a[j + 1] - b[j + 1]) +
                  Math.abs(a[j + 2] - b[j + 2]) >
                20
              )
                pixels++
            scores.push({ surf, seed, i, d: r.d, x: r.x, key, pixels })
          }
        }
    return scores
  })
  for (const surf of [false, true]) {
    const samples = result.filter((s) => s.surf === surf)
    console.log('Least visible of', samples.length, samples.sort((a, b) => a.pixels - b.pixels)[0])
  }
  assert.deepEqual(errors, [])
  assert.ok(result.every((s) => s.pixels > 40))
} finally {
  await browser.close()
}
