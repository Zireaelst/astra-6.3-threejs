import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const capture = !!process.env.CAPTURE
const browser = await chromium.launch()
try {
  const page = await browser.newPage({
    viewport: capture ? { width: 1920, height: 1080 } : { width: 960, height: 540 },
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('http://localhost:5173/?qa&seed=432')
  await page.locator('[data-id=zen]').click()
  await page.keyboard.press('h')
  await page.evaluate(() => window.seek(140))
  await page.keyboard.down('d')
  await page.waitForFunction(() => window.inspectRun().d >= 150)
  await page.keyboard.press('Space')
  await page.waitForFunction(() => window.inspectRun().wall === 1)
  await page.waitForTimeout(190)
  await page.screenshot({ path: capture ? 'docs/screenshots/wall-run.png' : '.qa/wall.jpg' })
  await page.keyboard.press('Space')
  await page.waitForFunction(() => window.inspectRun().x < 1.9)
  await page.keyboard.up('d')
  await page.waitForFunction(() => window.inspectRun().y === 0)
  await page.evaluate(() => window.seek(2410))
  await page.keyboard.press('Space')
  await page.waitForFunction(() => window.inspectRun().y > 1.8)
  await page.keyboard.down('Space')
  await page.waitForFunction(() => window.inspectRun().glide)
  await page.screenshot({ path: capture ? 'docs/screenshots/glide.png' : '.qa/glide.jpg' })
  const [before, after] = await page.evaluate(async () => {
    const a = window.inspectRun().camera
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' }))
    await new Promise(requestAnimationFrame)
    return [a, window.inspectRun().camera]
  })
  assert.deepEqual(before, after)
  assert.equal(await page.evaluate(() => window.inspectRun().screen), 'pause')
  assert.deepEqual(errors, [])
  console.log('Wall contact, held kick, landing, glide and pause framing passed')
} finally {
  await browser.close()
}
