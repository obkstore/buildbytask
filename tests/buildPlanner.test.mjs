import test from 'node:test'
import assert from 'node:assert/strict'
import { compatibilityWarnings, compatibilityNotes } from '../lib/buildPlanner.mjs'

const part = (type, name, specs = {}, shortSpec = '') => ({type, name, specs, shortSpec})

test('socket checks report a single conflict and respect structured values', () => {
  const old=part('CPU','AM4 CPU')
  const board=part('Motherboard','AM5 board')
  assert.equal(compatibilityWarnings([old,board]).length,1)
  assert.deepEqual(compatibilityWarnings([part('CPU','My CPU',{},'AM5'),board]),[])
  assert.equal(compatibilityWarnings([part('CPU','CPU',{Socket:'FM2+'}),board]).length,1)
  assert.match(compatibilityWarnings([part('CPU','Unknown'),board])[0],/unverified/)
})

test('compatibility checker catches socket and memory-generation conflicts', () => {
  const warnings = compatibilityWarnings([
    part('CPU', 'AM4 CPU', {Socket: 'AM4'}),
    part('Motherboard', 'AM5 board', {Socket: 'AM5', 'Memory slots': '4 × DDR5'}),
    part('RAM', 'DDR4 kit', {Generation: 'DDR4'})
  ])
  assert.ok(warnings.some(warning => warning.includes('processor socket')))
  assert.ok(warnings.some(warning => warning.includes('memory generation')))
})

test('compatibility checker catches an undersized case and PSU', () => {
  const warnings = compatibilityWarnings([
    part('CPU', 'CPU', {Socket: 'AM5', 'Default TDP': '120 W'}),
    part('Motherboard', 'ATX board', {Socket: 'AM5', 'Memory slots': '4 × DDR5', 'Board size': 'ATX'}),
    part('RAM', 'DDR5 kit', {Generation: 'DDR5'}),
    part('GPU', 'GPU', {'Graphics power': '300 W', 'Suggested system PSU': '750 W'}),
    part('PSU', 'Small PSU', {Output: '550 W'}),
    part('Case', 'Small case', {'Board size': 'microATX'})
  ])
  assert.ok(warnings.some(warning => warning.includes('Case fit conflict')))
  assert.ok(warnings.some(warning => warning.includes('Power-supply risk')))
})

test('compatible selections do not produce false conflict warnings', () => {
  const parts = [
    part('CPU', 'AM5 CPU', {Socket: 'AM5', 'Default TDP': '65 W'}),
    part('Motherboard', 'ATX board', {Socket: 'AM5', 'Memory slots': '4 × DDR5', 'Board size': 'ATX'}),
    part('RAM', 'DDR5 kit', {Generation: 'DDR5'}),
    part('GPU', 'GPU', {'Graphics power': '200 W', 'Suggested system PSU': '650 W'}),
    part('PSU', '750 W PSU', {Output: '750 W'}),
    part('Case', 'ATX case', {'Board size': 'ATX'})
  ]
  assert.deepEqual(compatibilityWarnings(parts), [])
  assert.equal(compatibilityNotes(parts).length, 1)
})
