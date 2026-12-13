import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text())
  })
  await page.addInitScript(() => {
    localStorage.setItem('afterlight.settings', '{"quality":98,"master":900,"fov":-1}')
    localStorage.setItem('afterlight.keys', '{"jump":"KeyA"}')
    localStorage.setItem('afterlight.records', '{corrupt')
    window.pad = {
      mapping: 'standard',
      axes: [0, 0],
      buttons: Array.from({ length: 16 }, () => ({ pressed: false })),
    }
    Object.defineProperty(navigator, 'getGamepads', { value: () => [null, window.pad] })
  })
  await page.goto('http://localhost:5173/?qa')
  await page.waitForFunction(() => window.inspectRun)
  const button = async (i) =>
    page.evaluate(async (i) => {
      window.pad.buttons[i].pressed = true
      await new Promise(requestAnimationFrame)
      await new Promise(requestAnimationFrame)
      window.pad.buttons[i].pressed = false
      await new Promise(requestAnimationFrame)
    }, i)
  const config = await page.evaluate(() => JSON.parse(localStorage.getItem('afterlight.settings')))
  assert.equal(config.quality, 3)
  assert.equal(config.master, 100)
  assert.equal(config.fov, 57)
  await page.locator('[data-id=controls]').click()
  assert.equal(await page.locator('[data-id=key-jump]').textContent(), 'Space')
  await button(1)
  await button(13)
  assert.equal(await page.locator('nav button.active').textContent(), 'Zen Mode')
  await page.keyboard.press('ArrowDown')
  assert.equal(await page.locator('nav button:focus').textContent(), 'Dunes')
  await page.keyboard.press('Enter')
  await page.keyboard.press('ArrowDown')
  assert.equal(await page.locator('section button:focus').textContent(), 'Sand surf')
  await page.keyboard.press('Escape')
  await button(13)
  await button(0)
  await page.waitForFunction(() => window.inspectRun().d > 1)
  await button(0)
  await page.waitForFunction(() => window.inspectRun().y > 0)
  await button(9)
  assert.equal(await page.evaluate(() => window.inspectRun().screen), 'pause')
  await button(1)
  assert.equal(await page.evaluate(() => window.inspectRun().screen), 'play')
  assert.deepEqual(errors, [])
  console.log('Storage recovery and simulated controller passed')
} finally {
  await browser.close()
}
