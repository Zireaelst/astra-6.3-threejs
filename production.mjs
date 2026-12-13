import { chromium, firefox, webkit } from 'playwright'
import assert from 'node:assert/strict'
const engine = process.env.ENGINE || 'chromium'
const b = await { chromium, firefox, webkit }[engine].launch()
console.log(engine, b.version())
try {
  const p = await b.newPage()
  const errors = []
  p.on('pageerror', (e) => {
    console.error(e.message)
    errors.push(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') {
      console.error(m.text().slice(0, 300))
      errors.push(m.text())
    }
  })
  await p.goto('http://localhost:4173/?qa')
  await p.locator('[data-id=journey], section button').first().waitFor({ timeout: 12000 })
  assert.equal(await p.evaluate(() => typeof window.inspectRun), 'undefined')
  for (const [width, height] of [
    [800, 600],
    [1500, 640],
    [1280, 720],
  ]) {
    await p.setViewportSize({ width, height })
    await p.locator('[data-id=journey]').click()
    await p.waitForFunction(() => document.querySelector('.hud')?.textContent.includes('×'))
    await p.keyboard.down('Shift')
    await p.keyboard.press('Space')
    await p.waitForTimeout(850)
    await p.keyboard.up('Shift')
    await p.keyboard.press('Escape')
    await p.locator('[data-id=finish]').click()
    await p.locator('[data-id=title]').click()
  }
  await p.locator('[data-id=dunes]').click()
  await p.locator('[data-id=surf]').click()
  await p.waitForFunction(() => document.querySelector('.hud')?.textContent.includes('BOOST'))
  await p.keyboard.press('Escape')
  await p.locator('[data-id=finish]').click()
  assert.deepEqual(errors, [])
  console.log('Production Journey passed at three aspect ratios and Dunes launched')
} finally {
  await b.close()
}
