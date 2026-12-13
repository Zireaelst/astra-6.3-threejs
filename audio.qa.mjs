import { chromium } from 'playwright'
import assert from 'node:assert/strict'

const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 800, height: 450 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() => {
    const connect = AudioNode.prototype.connect
    AudioNode.prototype.connect = function (target, ...args) {
      if (target === this.context.destination) {
        const probe = (window.meter = this.context.createAnalyser())
        connect.call(this, probe)
        const buffer = new Float32Array(probe.fftSize)
        window.level = () => {
          probe.getFloatTimeDomainData(buffer)
          return Math.max(...buffer.map(Math.abs))
        }
      }
      return connect.call(this, target, ...args)
    }
    const buttons = Array.from({ length: 16 }, () => ({ pressed: false }))
    window.enter = buttons[0]
    Object.defineProperty(navigator, 'getGamepads', {
      value: () => [{ mapping: 'standard', axes: [0, 0], buttons }],
    })
  })
  await page.goto('http://localhost:5173/?qa')
  await page.waitForFunction(() => window.inspectRun)
  await page.evaluate(() => {
    window.enter.pressed = true
  })
  await page.waitForFunction(() => window.inspectRun().screen === 'play')
  // Reproduce a suspended graph even in profiles that allow autoplay.
  await page.evaluate(async () => {
    window.enter.pressed = false
    await window.meter.context.suspend()
  })
  await page.waitForFunction(() => window.inspectRun().audio === 'suspended')
  await page.keyboard.press('Space')
  await page.waitForFunction(() => window.inspectRun().audio === 'running' && window.level() > 0.01)
  await page.keyboard.press('Escape')
  await page.locator('[data-id=settings]').click()
  const mute = page.locator('[data-key=mute]')
  await mute.check()
  await page.waitForFunction(() => window.level() < 0.0001)
  await mute.uncheck()
  await page.waitForFunction(() => window.level() > 0.004)
  assert.deepEqual(errors, [])
  console.log('Gamepad launch, suspended graph recovery, mute decay and output restoration passed')
} finally {
  await browser.close()
}
