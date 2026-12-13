import { chromium, webkit, firefox } from 'playwright'
import assert from 'node:assert/strict'
const engine = process.env.ENGINE || 'chromium'
const browser = await { chromium, webkit, firefox }[engine].launch()
try {
  const page = await browser.newPage({ viewport: { width: 880, height: 495 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.goto('http://localhost:4173/')
  const click = (id) => page.locator('[data-id=' + id + ']').click()
  await click('daily')
  await click('race')
  await page.keyboard.down('Shift')
  await page.waitForTimeout(3500)
  await page.keyboard.press('Space')
  await page.getByRole('heading', { name: 'Finish line' }).waitFor({ timeout: 180000 })
  await page.keyboard.up('Shift')
  const result = await page.locator('section').innerText()
  console.log(engine, result)
  assert.match(result, /1,152 m/)
  const score = await page.evaluate(
    () => JSON.parse(localStorage.getItem('afterlight.records')).daily,
  )
  assert.ok(score > 0)
  await page.reload()
  await click('daily')
  const best = await page.locator('section label').nth(1).locator('span').innerText()
  assert.equal(best, score.toLocaleString('en-US'))
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
