import { chromium } from 'playwright'
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } })
  if (process.env.LOW)
    await page.addInitScript(() =>
      localStorage.setItem('afterlight.settings', JSON.stringify({ quality: 0 })),
    )
  await page.goto('http://localhost:5173/?qa')
  await page.waitForFunction(() => window.inspectRun)
  console.log(
    browser.version(),
    await page.evaluate(() => {
      const gl = document.querySelector('canvas').getContext('webgl2')
      return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
    }),
  )
  await page.locator('[data-id=zen]').click()
  if (process.env.SEEK) await page.evaluate((d) => window.seek(d), Number(process.env.SEEK))
  console.log(
    await page.evaluate(async () => {
      const stats = []
      let prev = performance.now()
      for (let i = 0; i < 80; i++) {
        await new Promise(requestAnimationFrame)
        const n = performance.now()
        if (i > 4) stats.push(n - prev)
        prev = n
      }
      return {
        fps: (1000 * stats.length) / stats.reduce((a, b) => a + b),
        p95: stats.sort((a, b) => a - b)[71],
        ...window.inspectRun(),
      }
    }),
  )
} finally {
  await browser.close()
}
