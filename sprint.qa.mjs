import { chromium } from 'playwright'
import assert from 'node:assert/strict'

// Real-time run. No seeks or virtual frame clock. Use the center lane to
// clear the first right-hand barrier on seed 432.
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(
    (q) => localStorage.setItem('afterlight.settings', JSON.stringify({ quality: q })),
    Number(process.env.QUALITY ?? 1),
  )
  await page.goto('http://localhost:5173/?qa&seed=432')
  await page.locator('[data-id=journey]').click()
  const results = await page.evaluate(async () => {
    const frame = () => new Promise(requestAnimationFrame)
    const samples = []
    const launch = window.inspectRun().speed
    const t0 = await frame()
    while (window.inspectRun().d < 18) await frame()
    dispatchEvent(new KeyboardEvent('keydown', { code: 'ShiftLeft' }))
    const start = await frame()
    let previous = start,
      steering = false
    while (window.inspectRun().d < 205) {
      const { d } = window.inspectRun()
      const shouldSteer = d > 84 && d < 96
      if (shouldSteer !== steering) {
        steering = shouldSteer
        dispatchEvent(new KeyboardEvent(steering ? 'keydown' : 'keyup', { code: 'KeyD' }))
      }
      const now = await frame()
      samples.push(now - previous)
      previous = now
      if (now - t0 > 15000) throw Error('Run stalled')
    }
    const { speed, lights, d } = window.inspectRun()
    return {
      lateFps: 60000 / samples.slice(-60).reduce((a, b) => a + b, 0),
      width: document.querySelector('canvas').width,
      launch,
      speed,
      lights,
      d,
      elapsed: (previous - t0) / 1000,
      fps: (samples.length * 1000) / (previous - start),
      p95: samples.sort((a, b) => a - b)[Math.floor(samples.length * 0.95)],
    }
  })
  console.log(results)
  assert.ok(results.launch >= 16)
  assert.ok(results.speed >= 21)
  assert.ok(results.lights >= 5)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
