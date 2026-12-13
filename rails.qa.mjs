import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 720, height: 405 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() => {
    localStorage.setItem('afterlight.settings', JSON.stringify({ quality: 0, pace: 19, fov: 82 }))
  })
  await page.goto('http://localhost:5173/?qa&seed=283')
  await page.locator('[data-id=zen]').click()
  const result = await page.evaluate(async () => {
    const { bend, wallSide, span } = await import('/src/run.ts')
    const frame = () => new Promise(requestAnimationFrame)
    const key = (code, down) =>
      dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }))
    const jump = () => {
      key('Space', true)
      key('Space', false)
    }
    const contacts = []
    let clearance = Infinity
    // Both rail directions, all six regions, maximum Zen pace and field of view.
    for (let i = 3; i < 72; i += 5) {
      const start = i * span
      const side = wallSide(i)
      const steer = side > 0 ? 'KeyD' : 'KeyA'
      window.seek(start - 16)
      key(steer, true)
      let launched = false,
        contact = 0,
        kicked = false,
        released = false
      for (let j = 0; j < 500; j++) {
        await frame()
        const { d, y, wall, camera } = window.inspectRun()
        const [x, , z] = camera
        const behind = d - z - start
        if (behind >= 4 && behind <= 44) {
          const inside = bend(d - z) + 4.173 * side
          clearance = Math.min(clearance, (inside - x) * side)
        }
        if (!launched && d > start + 4) {
          jump()
          launched = true
        }
        if (!contact && wall === side) contact = d
        if (contact && !kicked && d > contact + 6) {
          jump()
          kicked = true
        }
        if (kicked && !released && d > contact + 10) {
          key(steer, false)
          released = true
        }
        if (released && !y && d > start + 44) {
          contacts.push(i)
          break
        }
        if (d > start + 56) throw Error('Missed rail at ' + i)
      }
    }
    return { contacts, clearance }
  })
  assert.equal(result.contacts.length, 14)
  assert.ok(Number.isFinite(result.clearance) && result.clearance > 0.45)
  assert.deepEqual(errors, [])
  console.log('Rail camera center clearance in meters', result)
} finally {
  await browser.close()
}
