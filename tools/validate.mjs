// Structural validator (no dependencies). Checks what the JSON Schemas in
// schema/ describe, plus cross-file rules a schema cannot express:
// file naming, unique ids, row overlaps, column counts.
// Usage: node tools/validate.mjs
import { basename, dirname, join } from 'node:path'
import { DATA, listDataFiles, readJson } from './lib.mjs'

const errors = []
const err = (file, msg) => errors.push(`${file}: ${msg}`)
const CELL = /^(F|\d+([A-J][A-Z]?)?)$/
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/
const KIND_BY_FOLDER = {
  'attack-tables': ['attack-table'],
  criticals: ['critical-table'],
  fumbles: ['fumble-table'],
  maneuvers: ['maneuver-table', 'lookup-table'],
  'resistance-rolls': ['lookup-table'],
  catalogs: ['catalog'],
}
const sources = readJson(join(DATA, 'sources.json'))
const seen = new Map()

const isI18n = (v) =>
  v && typeof v === 'object' && Object.keys(v).length > 0 && Object.values(v).every((s) => typeof s === 'string')

function checkRows(file, rows, width, cellCheck) {
  if (!Array.isArray(rows) || rows.length === 0) return err(file, 'rows must be a non-empty array')
  const ranges = []
  rows.forEach((r, i) => {
    if (r.min !== null && !Number.isInteger(r.min)) err(file, `row ${i}: min must be an integer or null`)
    if (r.max !== null && !Number.isInteger(r.max)) err(file, `row ${i}: max must be an integer or null`)
    if (r.max != null && r.min != null && r.max < r.min) err(file, `row ${i}: max < min`)
    if (!r.unmodified) ranges.push([r.min ?? -Infinity, r.max ?? Infinity, i])
    cellCheck(r, i)
  })
  ranges.sort((a, b) => a[0] - b[0])
  for (let i = 1; i < ranges.length; i++)
    if (ranges[i][0] <= ranges[i - 1][1]) err(file, `rows ${ranges[i - 1][2]} and ${ranges[i][2]} overlap`)
  if (width != null) rows.forEach((r, i) => {
    const n = (r.results ?? r.values)?.length
    if (n != null && n !== width) err(file, `row ${i}: ${n} cells, expected ${width}`)
  })
}

for (const rel of listDataFiles()) {
  let t
  try { t = readJson(join(DATA, rel)) } catch (e) { err(rel, `invalid JSON: ${e.message}`); continue }
  const top = rel.split('/')[0]
  const allowed = KIND_BY_FOLDER[top]
  if (!allowed) { err(rel, `unknown top folder "${top}"`); continue }
  if (!allowed.includes(t.kind)) err(rel, `kind "${t.kind}" not allowed in ${top}/`)

  if (t.kind === 'catalog') {
    if (basename(rel, '.json') !== t.id) err(rel, `file name must be ${t.id}.json`)
    if (!Array.isArray(t.items)) err(rel, 'items must be an array')
    else t.items.forEach((it, i) => { if (it.id == null || !isI18n(it.label)) err(rel, `item ${i}: needs id and label`) })
    continue
  }

  for (const k of ['id', 'slug', 'kind', 'category', 'source', 'name']) if (t[k] == null) err(rel, `missing "${k}"`)
  if (!/^\d+(\.\d+){0,3}$/.test(t.id ?? '')) err(rel, `bad id "${t.id}"`)
  if (!SLUG.test(t.slug ?? '')) err(rel, `bad slug "${t.slug}"`)
  if (!isI18n(t.name)) err(rel, 'name must be {lang: text}')
  if (!t.source || !sources[t.source.book]) err(rel, `source.book "${t.source?.book}" not in data/sources.json`)
  if (t.source?.table !== t.id) err(rel, 'source.table must equal id')
  const expected = `${(t.id ?? '').split('.').map((n) => n.padStart(2, '0')).join('-')}-${t.slug}.json`
  if (basename(rel) !== expected) err(rel, `file name should be ${expected}`)
  const key = `${t.source?.book}/${t.id}`
  if (seen.has(key)) err(rel, `duplicate table ${key} (also ${seen.get(key)})`)
  seen.set(key, rel)

  if (t.kind === 'attack-table') {
    if (!Array.isArray(t.armorTypes) || !t.armorTypes.length) err(rel, 'armorTypes must be a non-empty array')
    checkRows(rel, t.rows, t.armorTypes?.length, (r, i) => {
      if (!Array.isArray(r.results)) return err(rel, `row ${i}: results must be an array`)
      r.results.forEach((c, j) => { if (c !== null && !CELL.test(c)) err(rel, `row ${i} col ${j}: bad cell "${c}"`) })
    })
  } else if (t.kind === 'lookup-table') {
    checkRows(rel, t.rows, t.columns?.length, (r, i) => {
      if (!Array.isArray(r.values)) err(rel, `row ${i}: values must be an array`)
    })
  } else {
    const ids = new Set((t.columns ?? []).map((c) => c.id))
    if (!ids.size) err(rel, 'columns must be a non-empty array')
    checkRows(rel, t.rows, null, (r, i) => {
      if (!r.results || typeof r.results !== 'object' || Array.isArray(r.results))
        return err(rel, `row ${i}: results must be an object`)
      for (const [col, res] of Object.entries(r.results)) {
        if (!ids.has(col)) err(rel, `row ${i}: unknown column "${col}"`)
        if (res.text && !isI18n(res.text)) err(rel, `row ${i} ${col}: text must be {lang: text}`)
        if (res.textGore && !isI18n(res.textGore)) err(rel, `row ${i} ${col}: textGore must be {lang: text}`)
      }
    })
  }
}

if (errors.length) {
  console.error(errors.join('\n'))
  console.error(`\n${errors.length} problem(s).`)
  process.exit(1)
}
console.log(`OK: ${listDataFiles().length} files valid.`)
