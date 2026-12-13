import { chromium } from 'playwright'
import assert from 'node:assert/strict'

const browser = await chromium.launch()
try {
  const full = !!process.env.CAPTURE
  const page = await browser.newPage({
    viewport: full ? { width: 1920, height: 1080 } : { width: 960, height: 540 },
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('http://localhost:5173/?qa&seed=432')
  await page.locator('[data-id=dunes]').click()
  await page.locator('[data-id=surf]').click()
  await page.waitForFunction(() => window.inspectRun().surf)
  // Release inside the same animation loop that reports the board angle.
  const landing = await page.evaluate(async () => {
    const key = (code, down) =>
      dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }))
    key('Space', true)
    key('Space', false)
    key('KeyC', true)
    for (let i = 0; i < 180; i++) {
      await new Promise(requestAnimationFrame)
      const { spin, y, switched, tricks } = window.inspectRun()
      if (spin >= Math.PI - 0.25) key('KeyC', false)
      if (!y && switched) return tricks
    }
    return 0
  })
  assert.equal(landing, 1)
  await page.keyboard.down('a')
  await page.waitForFunction(() => window.inspectRun().x < -2)
  await page.screenshot({ path: full ? 'docs/screenshots/switch.png' : '.qa/switch.jpg' })
  await page.keyboard.up('a')
  await page.keyboard.press('Escape')
  await page.locator('[data-id=restart]').click()
  await page.waitForFunction(() => window.inspectRun().screen === 'play')
  assert.equal(await page.evaluate(() => window.inspectRun().switched), false)
  assert.deepEqual(errors, [])
  console.log('Half-turn, switch landing, carve and stance reset passed')
} finally {
  await browser.close()
}
