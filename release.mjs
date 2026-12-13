import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, renameSync, rmdirSync } from 'node:fs'
import { resolve } from 'node:path'

mkdirSync('release', { recursive: true })
const temp = mkdtempSync('release/.staging-')
const file = resolve(temp, 'afterlight.zip')
// Always start a new archive so obsolete hashed bundles cannot slip into a release.
execFileSync('zip', ['-q', '-X', '-r', file, 'index.html', 'assets', 'three-LICENSE.txt'], {
  cwd: 'dist',
})
execFileSync('unzip', ['-t', file], { stdio: 'inherit' })
renameSync(file, 'release/afterlight.zip')
rmdirSync(temp)
console.log('Created release/afterlight.zip')
