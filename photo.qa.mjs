import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 800, height: 450 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('http://localhost:5173/?qa&seed=432')
  await page.locator('[data-id=zen]').click()
  for (const [start, key] of [
    [150, 'd'],
    [390, 'a'],
  ]) {
    await page.evaluate((d) => window.seek(d), start)
    await page.keyboard.down(key)
    await page.waitForFunction((d) => window.inspectRun().d >= d + 11, start)
    await page.keyboard.press('Escape')
    await page.keyboard.up(key)
    await page.locator('[data-id=photo]').click()
    await page.keyboard.press('h')
    await page.keyboard.down(key)
    await page.keyboard.down('s')
    await page.waitForTimeout(1400)
    // Read the central third immediately after the WebGL frame, before compositing.
    const visible = await page.evaluate(async () => {
      const sample = document.createElement('canvas')
      sample.width = 200
      sample.height = 112
      const ctx = sample.getContext('2d')
      await new Promise(requestAnimationFrame)
      ctx.drawImage(document.querySelector('canvas'), 0, 0, 200, 112)
      const p = ctx.getImageData(67, 34, 66, 70).data
      let red = 0
      for (let i = 0; i < p.length; i += 4) if (p[i] > 140 && p[i + 1] < 80 && p[i + 2] < 85) red++
      return red
    })
    console.log('Ember cloak pixels', start, visible)
    await page.screenshot({ path: '.qa/photo-' + key + '.jpg' })
    assert.ok(visible > 180, 'Ember cloak occluded at rail ' + start)
    await page.keyboard.up(key)
    await page.keyboard.up('s')
    await page.keyboard.press('Escape')
    await page.locator('[data-id=resume]').click()
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
