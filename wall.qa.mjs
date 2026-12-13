import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('http://localhost:5173/?qa&seed=432')
  await page.locator('[data-id=zen]').click()
  await page.evaluate(() => window.seek(140))
  await page.keyboard.down('d')
  await page.waitForFunction(() => window.inspectRun().d >= 150)
  await page.keyboard.press('Space')
  await page.waitForFunction(() => window.inspectRun().wall === 1)
  await page.waitForTimeout(190)
  await page.screenshot({ path: '.qa/wall.jpg' })
  await page.keyboard.up('d')
  await page.keyboard.press('Space')
  await page.waitForFunction(() => window.inspectRun().x < 3)
  await page.waitForFunction(() => window.inspectRun().y === 0)
  assert.deepEqual(errors, [])
  console.log('Wall contact, kick and landing passed')
} finally {
  await browser.close()
}
