import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import crypto from 'node:crypto'
import {fileURLToPath} from 'node:url'

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const markerName = '.benchsprout-browser-test.json'

function isInside(child, parent) {
  const relative = path.relative(parent, child)
  return relative === '' || (relative && !relative.startsWith('..') && !path.isAbsolute(relative))
}

function assertManagedProfile(run) {
  const profile = path.resolve(run.profileDir)
  const tempRoot = path.resolve(os.tmpdir())
  if (isInside(profile, projectRoot)) throw new Error(`Browser profile is inside the project: ${profile}`)
  if (!isInside(profile, tempRoot)) throw new Error(`Browser profile is outside the OS temp directory: ${profile}`)
  const markerPath = path.join(profile, markerName)
  if (!fs.existsSync(markerPath)) throw new Error(`Browser profile marker is missing: ${markerPath}`)
  const marker = JSON.parse(fs.readFileSync(markerPath, 'utf8'))
  if (marker.runId !== run.runId || marker.createdBy !== 'Build by Task browser test helper') throw new Error('Browser profile marker does not belong to this run')
  return profile
}

export function createBrowserTestRun(label = 'check') {
  const runId = `${label}-${Date.now()}-${crypto.randomUUID()}`
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), `benchsprout-browser-${runId}-`))
  fs.writeFileSync(path.join(profileDir, markerName), `${JSON.stringify({runId, createdBy: 'Build by Task browser test helper'}, null, 2)}\n`)
  const processIds = new Set()
  return {
    runId,
    profileDir,
    registerBrowserProcess(pid) {
      if (!Number.isInteger(pid) || pid <= 0) throw new Error('Only a valid process ID started by this run may be registered')
      processIds.add(pid)
    },
    closeStartedBrowserProcesses() {
      for (const pid of processIds) {
        try { process.kill(pid) } catch (error) { if (error.code !== 'ESRCH') throw error }
      }
      processIds.clear()
    },
    cleanup() {
      const profile = assertManagedProfile(this)
      this.closeStartedBrowserProcesses()
      fs.rmSync(profile, {recursive: true, force: true})
      if (fs.existsSync(profile)) throw new Error(`Browser profile was not removed: ${profile}`)
    }
  }
}

export function projectBrowserProfileFolders() {
  const found = []
  const excluded = new Set(['node_modules', '.git', '.next', 'out', '.backup', 'review'])
  function scan(dir) {
    for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
      if (excluded.has(entry.name)) continue
      const full = path.join(dir, entry.name)
      if (!entry.isDirectory()) continue
      if (/^edge-.*profile/i.test(entry.name)) found.push(full)
      else scan(full)
    }
  }
  scan(projectRoot)
  return found
}

export {projectRoot}
