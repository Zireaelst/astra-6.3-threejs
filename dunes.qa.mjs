import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const b = await chromium.launch()
try {
  const full = !!process.env.CAPTURE
  const page = await b.newPage({
    viewport: full ? { width: 1920, height: 1080 } : { width: 960, height: 540 },
  })
  const errors = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (e) => {
    console.error(e)
    errors.push(e.message)
  })
  const click = (id) => page.locator('[data-id=' + id + ']').click()
  const press = (k) => page.keyboard.press(k)
  const shot = (id) =>
    page.screenshot({ path: full ? 'docs/screenshots/' + id + '.png' : '.qa/' + id + '.jpg' })
  await page.goto('http://localhost:5173/?qa&seed=432')
  await click('dunes')
  await click('surf')
  await page.waitForFunction(() => window.inspectRun().surf && window.inspectRun().d > 4)
  await shot('dunes-gameplay')
  await page.keyboard.down('c')
  await page.keyboard.down('d')
  await page.waitForFunction(() => window.inspectRun().drift > 0.35)
  await page.keyboard.up('d')
  await page.keyboard.up('c')
  await press('Space')
  await page.waitForFunction(() => window.inspectRun().y > 0.1)
  await press('h')
  for (const [d, id] of [
    [120, 'dunes-sunset'],
    [705, 'dunes-canyon'],
    [1200, 'dunes-kingdom'],
    [1810, 'dunes-moonlit'],
    [2420, 'dunes-glass'],
    [2950, 'dunes-storm'],
  ]) {
    await page.evaluate((d) => window.seek(d), d)
    await page.waitForFunction((d) => window.inspectRun().d > d + 18, d)
    await shot(id)
  }
  await press('Escape')
  await click('restart')
  await page.waitForFunction(() => window.inspectRun().surf && window.inspectRun().d < 40)
  await press('Escape')
  await click('finish')
  await click('title')
  assert.ok(
    await page.evaluate(() => JSON.parse(localStorage.getItem('afterlight.records')).surf > 0),
  )
  await click('dunes')
  await click('surfZen')
  await page.waitForFunction(() => window.inspectRun().surf && window.inspectRun().d > 10)
  await press('Escape')
  await click('finish')
  await click('title')
  await click('journey')
  await page.waitForFunction(() => !window.inspectRun().surf && window.inspectRun().d > 4)
  assert.deepEqual(errors, [])
  console.log('Dunes mode transitions, controls and saved record passed')
} finally {
  await b.close()
}
