import { chromium } from 'playwright'
import assert from 'node:assert/strict'

const b = await chromium.launch()
try {
  const p = await b.newPage({
    viewport: { width: 800, height: 600 },
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
  })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await p.goto('http://localhost:4173/')
  const click = (id) => p.locator('[data-id=' + id + ']').click()
  const option = (key) => p.locator('[data-key=' + key + ']')
  await click('settings')
  assert.equal(await option('motion').inputValue(), '0')
  for (const [q, width] of [560, 800, 1200, 1600].entries()) {
    await option('quality').selectOption(String(q))
    await p.waitForFunction((w) => document.querySelector('canvas').width === w, width)
  }
  await option('landing').fill('0')
  await option('fov').fill('71')
  await option('mute').check()
  await click('back')
  await p.reload()
  await click('settings')
  assert.equal(await option('fov').inputValue(), '71')
  assert.equal(await option('landing').inputValue(), '0')
  assert.equal(await option('quality').inputValue(), '3')
  assert.equal(await option('mute').isChecked(), true)
  await click('back')
  await click('journey')
  await p.waitForFunction(() => document.querySelector('.hud')?.innerText.includes('×'))
  await p.keyboard.press('Escape')
  await click('settings')
  await option('quality').selectOption('0')
  await click('back')
  await click('resume')
  await p.waitForFunction(() => document.querySelector('canvas').width === 560)
  assert.deepEqual(errors, [])
  console.log(
    'Quality tiers, motion preference, mute, camera settings and paused quality changes passed.',
  )
} finally {
  await b.close()
}
