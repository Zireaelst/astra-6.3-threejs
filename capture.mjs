import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
const browser = await chromium.launch()
const draft = !!process.env.DRAFT
const path = draft ? '.qa' : 'docs/screenshots'
mkdirSync(path, { recursive: true })
try {
  const page = await browser.newPage({
    viewport: draft ? { width: 960, height: 540 } : { width: 1920, height: 1080 },
  })
  page.on('pageerror', (e) => console.log(e))
  page.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text())
  })
  await page.goto('http://localhost:5173/?qa&seed=432')
  await page.waitForFunction(() => window.inspectRun)
  const shot = async (id) => {
    await page.screenshot({ path: path + '/' + id + (draft ? '.jpg' : '.png') })
    console.log(id, (await page.evaluate(() => window.inspectRun())).d)
  }
  await page.waitForTimeout(1800)
  await shot('main-menu')
  await page.locator('[data-id=journey]').click()
  await page.waitForFunction(() => window.inspectRun().d > 8)
  await shot('gameplay-flow')
  await page.keyboard.press('h')
  for (const [name, d] of [
    ['afterlight-hero', 33],
    ['luminous-forest', 646],
    ['crimson-expanse', 1404],
    ['frostbound-peaks', 1818],
    ['celestial-ruins', 2425],
    ['endless-ocean', 2946],
  ]) {
    await page.evaluate((d) => window.seek(d), d)
    await page.waitForFunction((d) => window.inspectRun().d > d + 1, d)
    await shot(name)
  }
} finally {
  await browser.close()
}
