// Example: resolve one sword blow end to end.
// Usage: node tools/example.mjs [armourType=11]
import { join } from 'node:path'
import { DATA, lookupAttack, lookupResult, openEndedD100, readJson } from './lib.mjs'

const at = Number(process.argv[2] ?? 11)
const sword = readJson(join(DATA, 'attack-tables/weapons/02-12-broadsword.json'))
const crits = { S: 'criticals/physical/04-04-slash.json', K: 'criticals/physical/04-01-crush.json', P: 'criticals/physical/04-07-puncture.json' }

const attack = openEndedD100()
const ob = 60
const total = attack.total + ob
console.log(`Attack roll ${attack.unmodified} -> ${attack.total} + OB ${ob} = ${total} vs AT ${at}`)

if (attack.unmodified >= sword.fumbleRange.min && attack.unmodified <= sword.fumbleRange.max) {
  console.log('Fumble! See data/fumbles/04-13-weapon-fumble.json')
  process.exit(0)
}
const cell = lookupAttack(sword, total, at)
if (!cell) { console.log('Miss.'); process.exit(0) }
console.log(`Hits: ${cell.hits}`)
if (cell.severity && cell.critical && crits[cell.critical]) {
  const table = readJson(join(DATA, crits[cell.critical]))
  const r = Math.floor(Math.random() * 100) + 1
  const res = lookupResult(table, r, cell.severity)
  console.log(`Critical ${cell.severity}${cell.critical} (${table.name.en}), roll ${r}: ${res?.text?.en}`)
  console.log('Effects:', res?.effects ?? {})
}
