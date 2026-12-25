import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {createBrowserTestRun, projectBrowserProfileFolders} from '../scripts/browser-test-profile.mjs'

test('no browser profile folder exists inside the project', () => {
  assert.deepEqual(projectBrowserProfileFolders(), [])
})

test('browser test profiles are owned by one run and cleaned from OS temp', () => {
  const run = createBrowserTestRun('policy-test')
  try {
    const projectRoot = path.resolve(process.cwd())
    const tempRoot = path.resolve(os.tmpdir())
    const relativeProject = path.relative(projectRoot, run.profileDir)
    const relativeTemp = path.relative(tempRoot, run.profileDir)
    assert.ok(relativeProject.startsWith('..') || path.isAbsolute(relativeProject))
    assert.ok(relativeTemp !== '' && !relativeTemp.startsWith('..') && !path.isAbsolute(relativeTemp))
    assert.ok(fs.existsSync(path.join(run.profileDir, '.benchsprout-browser-test.json')))
  } finally {
    run.cleanup()
  }
  assert.equal(fs.existsSync(run.profileDir), false)
})
