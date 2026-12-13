import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createServer } from 'node:http'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, extname } from 'node:path'

const root = mkdtempSync(join(tmpdir(), 'afterlight-verify-'))
const types = {
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.html': 'text/html',
  '.txt': 'text/plain',
}
const prefix = '/games/afterlight/'
const server = createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost')
  if (!url.pathname.startsWith(prefix)) {
    res.writeHead(404).end()
    return
  }
  const path = url.pathname.slice(prefix.length) || 'index.html'
  try {
    const file = readFileSync(join(root, path))
    res.setHeader('Content-Type', types[extname(path)] || 'application/octet-stream')
    res.end(file)
  } catch {
    res.writeHead(404).end()
  }
})
const browser = await chromium.launch()
try {
  execFileSync('unzip', ['-q', 'release/afterlight.zip', '-d', root])
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const origin = 'http://127.0.0.1:' + server.address().port
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('request', (req) => {
    if (!req.url().startsWith(origin + '/') && !req.url().startsWith('data:'))
      errors.push(req.url())
  })
  page.on('response', (res) => {
    if (!res.ok()) errors.push(res.url())
  })
  await page.goto(origin + prefix)
  const click = (id) => page.locator('[data-id=' + id + ']').click()
  for (const id of ['journey', 'zen', 'daily', 'surf', 'surfZen']) {
    if (id.startsWith('surf')) await click('dunes')
    await click(id)
    if (id === 'daily') await click('race')
    await page.locator('.play').waitFor({ state: 'attached' })
    await page.waitForTimeout(850)
    await page.keyboard.press('Escape')
    const result = await page.locator('section label').first().innerText()
    assert.match(result, /[1-9]/)
    await click('finish')
    await click('title')
  }
  assert.deepEqual(errors, [])
  console.log(
    'Packaged game passed all five mode launches in a nested static directory with no external requests.',
  )
} finally {
  await browser.close()
  server.close()
  rmSync(root, { recursive: true, force: true })
}
