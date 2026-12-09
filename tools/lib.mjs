// Small, dependency-free helpers for reading the tables. Node >= 18.
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

export const ROOT = new URL('..', import.meta.url).pathname
export const DATA = join(ROOT, 'data')

/** Every *.json file under data/, as paths relative to data/ (sorted). */
export function listDataFiles(dir = DATA) {
  const out = []
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) out.push(...listDataFiles(p))
    else if (name.endsWith('.json') && name !== 'sources.json') out.push(relative(DATA, p))
  }
  return out
}

export const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'))

/**
 * Parse an attack-table cell.
 *   null   -> null (no effect)
 *   'F'    -> { fumble: true }
 *   '8'    -> { hits: 8 }
 *   '5A'   -> { hits: 5, severity: 'A' }          (critical type comes from the table)
 *   '14EK' -> { hits: 14, severity: 'E', critical: 'K' }
 */
export function parseCell(cell) {
  if (cell == null) return null
  if (cell === 'F') return { fumble: true }
  const m = /^(\d+)([A-J])?([A-Z])?$/.exec(cell)
  if (!m) throw new Error(`Invalid cell: ${cell}`)
  const r = { hits: Number(m[1]) }
  if (m[2]) r.severity = m[2]
  if (m[3]) r.critical = m[3]
  return r
}

/** The row whose range contains `roll` (rows may be in any order). */
export function findRow(table, roll, { unmodified = false } = {}) {
  const hits = table.rows.filter((r) => (r.min == null || roll >= r.min) && (r.max == null || roll <= r.max))
  if (unmodified) {
    const u = hits.find((r) => r.unmodified)
    if (u) return u
  }
  return hits.find((r) => !r.unmodified) ?? null
}

/** Attack-table lookup: total roll + armour type -> parsed cell. Rolls above the top row use the top row. */
export function lookupAttack(table, roll, armorType) {
  const col = table.armorTypes.indexOf(armorType)
  if (col < 0) throw new Error(`Armour type ${armorType} not in table ${table.id}`)
  const top = Math.max(...table.rows.map((r) => r.max ?? Infinity))
  const row = findRow(table, Math.min(roll, top))
  return row ? parseCell(row.results[col]) : null
}

/** Critical / fumble lookup: roll + column id -> result object. */
export function lookupResult(table, roll, columnId) {
  return findRow(table, roll)?.results[columnId] ?? null
}

/** Rolemaster open-ended d100: 96-100 rolls again and adds; 01-05 rolls again and subtracts. */
export function openEndedD100(rng = Math.random) {
  const d = () => Math.floor(rng() * 100) + 1
  const first = d()
  let total = first
  if (first >= 96) {
    let r
    do { r = d(); total += r } while (r >= 96)
  } else if (first <= 5) {
    let r
    do { r = d(); total -= r } while (r >= 96)
  }
  return { unmodified: first, total }
}
