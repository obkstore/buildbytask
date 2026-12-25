import fs from 'node:fs'
import {parseCsv} from '../lib/catalogCsv.mjs'
const register = parseCsv(fs.readFileSync('data/benchmarks/license_register.csv','utf8'), 'data/benchmarks/license_register.csv')
const cleared = register.filter(row => row.status === 'cleared')
const rejected = register.filter(row => row.status === 'rejected')
if (cleared.length < 3 || rejected.length < 1) throw new Error('Benchmark license register is incomplete')
const blender = JSON.parse(fs.readFileSync('src/generated/blender_open_data_4_5_0.json'))
const gaming = JSON.parse(fs.readFileSync('src/generated/gaming-benchmarks.json'))
const sourceRows = JSON.parse(fs.readFileSync('src/generated/pc-game-fps-games.json'))
if (blender.groups.length !== 765) throw new Error(`Expected 765 Blender source groups, found ${blender.groups.length}`)
if (!gaming.records.length || sourceRows.length !== 16811) throw new Error('Gaming benchmark source counts are incomplete')
console.log(`Validated benchmark licenses (${cleared.length} cleared, ${rejected.length} rejected), ${blender.groups.length} Blender groups, ${gaming.records.length} gaming runs and ${sourceRows.length} game source rows.`)
