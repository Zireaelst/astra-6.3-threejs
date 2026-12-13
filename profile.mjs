import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.addInitScript(
    (q) => localStorage.setItem('afterlight.settings', JSON.stringify({ quality: Number(q) })),
    process.env.QUALITY || 0,
  )
  for (const [mode, start] of [
    ['journey', 674],
    ['surf', 674],
    ['journey', 132],
  ]) {
    await page.goto('http://localhost:5173/?qa&seed=432')
    if (mode === 'surf') await page.locator('[data-id=dunes]').click()
    await page.locator('[data-id=' + mode + ']').click()
    const result = await page.evaluate(async (start) => {
      const values = [],
        calls = []
      // Sweep the same camera positions on every run, including chunk boundaries.
      for (let j = -15; j < 240; j++) {
        window.seek(start + j * 0.45)
        const t = await new Promise(requestAnimationFrame)
        if (j >= 0) {
          values.push(t)
          calls.push(window.inspectRun().calls)
        }
      }
      const frames = values
        .slice(1)
        .map((v, i) => v - values[i])
        .sort((a, b) => a - b)
      return {
        fps: 239000 / (values.at(-1) - values[0]),
        p95: frames[227],
        calls: calls.reduce((a, b) => a + b) / calls.length,
      }
    }, start)
    console.log(mode, start, result)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
