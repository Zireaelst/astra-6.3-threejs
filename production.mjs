import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const b = await chromium.launch()
try {
  const p = await b.newPage()
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await p.goto('http://localhost:4173/?qa')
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
  assert.deepEqual(errors, [])
  console.log('Production Journey check passed at three aspect ratios')
} finally {
  await b.close()
}
