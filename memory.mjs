// Advance 100 ms per rendered frame to stress catch-up ticks. This is a retention check,
// not a real-time frame-rate benchmark. It runs against the local development game.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } })
  const client = await page.context().newCDPSession(page)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.addInitScript(() => {
    localStorage.setItem('afterlight.settings', JSON.stringify({ quality: 0, mute: false }))
    const pad = {
      mapping: 'standard',
      axes: [0, 0],
      buttons: Array.from({ length: 16 }, () => ({ pressed: false })),
    }
    Object.defineProperty(navigator, 'getGamepads', { value: () => [pad] })
    const frame = requestAnimationFrame.bind(window)
    let virtual = performance.now()
    window.requestAnimationFrame = (callback) =>
      frame((t) => {
        if (callback.name !== 'tick') {
          callback(t)
          return
        }
        virtual += 100
        const s = virtual / 1000
        pad.axes[0] = Math.sin(s * 1.8)
        pad.buttons[0].pressed = s % 2.7 < 0.37
        pad.buttons[1].pressed = s % 4 < 0.52
        pad.buttons[7].pressed = s % 5 < 3
        callback(virtual)
      })
  })
  await page.goto('http://localhost:5173/?qa&seed=283')
  const click = (id) => page.locator('[data-id=' + id + ']').click()
  const heap = async () => {
    await client.send('HeapProfiler.collectGarbage')
    const { usedSize, backingStorageSize } = await client.send('Runtime.getHeapUsage')
    const state = await page.evaluate(() => window.inspectRun())
    return {
      m: Math.floor(state.d),
      heap: usedSize,
      buffers: backingStorageSize,
      geometries: state.geometries,
    }
  }
  for (const mode of ['journey', 'surf']) {
    if (mode === 'surf') await click('dunes')
    await click(mode)
    const samples = []
    for (const m of [3600, 7200, 10800, 14400]) {
      await page.waitForFunction((m) => window.inspectRun().d >= m, m, {
        timeout: 180000,
        polling: 250,
      })
      const value = await heap()
      samples.push(value)
      console.log(mode, value)
    }
    assert.ok(samples.at(-1).heap - samples[0].heap < 8 * 1024 ** 2)
    assert.ok(samples.at(-1).buffers - samples[0].buffers < 8 * 1024 ** 2)
    await page.keyboard.press('Escape')
    await click('finish')
    await click('title')
  }
  assert.deepEqual(errors, [])
  console.log('Retained heap and backing storage stayed inside the regression budget.')
} finally {
  await browser.close()
}
