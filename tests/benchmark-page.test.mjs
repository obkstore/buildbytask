import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {availableChoices, filterDisplayRows, gameChoices, sanitizeFilters} from '../lib/benchmarkDisplay.mjs'

const display = JSON.parse(fs.readFileSync('src/generated/gaming-benchmark-display.json', 'utf8'))
const initial = {q: '', game: '', gpu: '', resolution: '', preset: '', upscaling: '', frameGeneration: '', kind: 'measured', testBench: '', sort: 'fps'}

test('every game dropdown choice returns results and includes modeled rows when present', () => {
  const choices = gameChoices(display.records)
  assert.equal(choices.length, 8)
  for (const game of choices) {
    const filters = sanitizeFilters(display.records, {...initial, game}, true)
    const rows = filterDisplayRows(display.records, filters)
    assert.ok(rows.length > 0, `${game} returned zero results`)
    assert.ok(rows.every(row => row.type === 'game'), `${game} exposed a non-game row`)
    assert.equal(filters.kind, 'all', `${game} did not switch to all available evidence`)
    const expectedGpus = [...new Set(rows.map(row => row.gpu))].sort()
    assert.deepEqual(availableChoices(display.records, filters).gpu, expectedGpus, `${game} offered a GPU without a result`)
  }
})

test('synthetic workloads stay out of the Games choices and remain classified', () => {
  assert.equal(display.report.sourceRows, display.report.displayRows)
  assert.deepEqual(display.report.unknownNames, [])
  assert.equal(display.records.filter(row => row.type === 'synthetic').length, 60)
  assert.ok(!gameChoices(display.records).includes('OpenBenchmarker Neon Flythrough'))
})
