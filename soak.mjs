import { createServer } from 'vite'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const server = await createServer({ server: { hmr: false, port: 5194 }, logLevel: 'error' })
await server.listen()
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text())
  })
  await page.addInitScript(() => {
    localStorage.setItem('afterlight.settings', JSON.stringify({ quality: 0, pace: 19 }))
    const connect = AudioNode.prototype.connect
    AudioNode.prototype.connect = function (node, ...args) {
      if (node === this.context.destination) {
        const a = (window.probe = this.context.createAnalyser())
        connect.call(this, a)
      }
      return connect.call(this, node, ...args)
    }
  })
  await page.goto(server.resolvedUrls.local[0] + '?qa&seed=432')
  if (process.env.SURF) {
    await page.locator('[data-id=dunes]').click()
    await page.locator('[data-id=surfZen]').click()
  } else await page.locator('[data-id=zen]').click()
  const state = await page.evaluate(async () => {
    const a = window.probe,
      samples = new Float32Array(1024)
    let peak = 0
    const start = performance.now()
    const regions = []
    for (let i = 0; i < 6; i++) {
      const d0 = window.inspectRun().d,
        t0 = performance.now()
      let f = 0,
        ms = t0
      const times = []
      while (window.inspectRun().d < d0 + 576) {
        await new Promise(requestAnimationFrame)
        if (performance.now() - start > 280000) throw Error('Simulation stalled')
        f++
        a.getFloatTimeDomainData(samples)
        for (const n of samples) peak = Math.max(peak, Math.abs(n))
        const t = performance.now()
        times.push(t - ms)
        ms = t
      }
      const state = window.inspectRun()
      regions.push({
        meters: state.d,
        fps: (f * 1000) / (ms - t0),
        p95: times.sort((a, b) => a - b)[Math.floor(0.95 * f)],
        geometries: state.geometries,
        calls: state.calls,
      })
    }
    return { regions, peak }
  })
  console.log(JSON.stringify(state))
  assert.ok(state.peak > 0 && state.peak < 1)
  assert.ok(state.regions.every((x) => x.geometries < 40))
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server.close()
}
