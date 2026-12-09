// Generates read-only Markdown views of every table under markdown/<lang>/,
// mirroring the data/ folder layout, plus markdown/<lang>/README.md as an index.
// Usage: node tools/render-markdown.mjs   (never edit markdown/ by hand)
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { DATA, ROOT, listDataFiles, readJson } from './lib.mjs'

const LANGS = ['en', 'es']
const OUT = join(ROOT, 'markdown')
const L = {
  en: { to: 'to', roll: 'Roll', at: 'AT', result: 'Result', effects: 'Effects', source: 'Source', table: 'Table', unmod: 'unmodified',
        generated: 'Generated from', doNotEdit: 'do not edit by hand.', fumble: 'Fumble range', crits: 'Critical types',
        legend: 'Cells: `hits[severity[critical type]]`, `F` = fumble, `·` = no effect. Rolls below the lowest row miss.',
        index: 'Rolemaster tables', size: 'Maximum result by attack size', range: 'Range modifiers', notes: 'Notes',
        hits: 'hits', stun: 'stunned', must: 'must parry', noparry: 'no parry', bleed: 'bleed/rnd', init: 'initiative lost',
        atk: 'attacker', pen: 'penalty', death: 'death', incap: 'incapacitated', ifArm: 'if armoured', spell: 'spell lost',
        pp: 'power points lost', dev: 'spell deviated', cap: 'spell capacity lost', rnds: 'rnds' },
  es: { to: 'a', roll: 'Tirada', at: 'TA', result: 'Resultado', effects: 'Efectos', source: 'Fuente', table: 'Tabla', unmod: 'sin modificar',
        generated: 'Generado a partir de', doNotEdit: 'no editar a mano.', fumble: 'Rango de pifia', crits: 'Tipos de crítico',
        legend: 'Celdas: `PV[severidad[tipo de crítico]]`, `F` = pifia, `·` = sin efecto. Las tiradas por debajo de la fila más baja fallan.',
        index: 'Tablas de Rolemaster', size: 'Resultado máximo por tamaño del ataque', range: 'Modificadores por distancia', notes: 'Notas',
        hits: 'PV', stun: 'aturdido', must: 'debe parar', noparry: 'no puede parar', bleed: 'hemorragia/asalto', init: 'iniciativa perdida',
        atk: 'atacante', pen: 'penalizador', death: 'muerte', incap: 'incapacitado', ifArm: 'si lleva armadura', spell: 'hechizo perdido',
        pp: 'puntos de poder perdidos', dev: 'hechizo desviado', cap: 'capacidad de hechizo perdida', rnds: 'asaltos' },
}

const t = (obj, lang) => (obj ? obj[lang] ?? obj.en ?? Object.values(obj)[0] : '')
const esc = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ')
const pad = (n) => (n < 0 ? String(n) : String(n).padStart(2, '0'))
const roll = (r, s) => {
  const base = r.min == null ? `≤ ${pad(r.max)}` : r.max == null ? `${pad(r.min)}+` : r.min === r.max ? pad(r.min) : `${pad(r.min)} ${s.to} ${pad(r.max)}`
  return r.unmodified ? `${base} (${s.unmod})` : base
}

function effects(e, s) {
  if (!e) return ''
  const p = []
  if (e.hits) p.push(`+${e.hits} ${s.hits}`)
  if (e.stunnedRounds) p.push(`${e.stunnedRounds} ${s.stun}`)
  if (e.mustParryRounds) p.push(`${e.mustParryRounds} ${s.must}`)
  if (e.noParryRounds) p.push(`${e.noParryRounds} ${s.noparry}`)
  if (e.bleedPerRound) p.push(`${e.bleedPerRound} ${s.bleed}`)
  if (e.initiativeLossRounds) p.push(`${e.initiativeLossRounds} ${s.init}`)
  if (e.penalty?.value != null) p.push(`${e.penalty.value} ${s.pen}${typeof e.penalty.rounds === 'number' ? ` (${e.penalty.rounds} ${s.rnds})` : ''}`)
  if (e.penaltyValue != null) p.push(`${e.penaltyValue} ${s.pen}${e.penaltyRounds ? ` (${e.penaltyRounds} ${s.rnds})` : ''}`)
  if (e.attackerBonus) p.push(`${e.attackerBonus > 0 ? '+' : ''}${e.attackerBonus} ${s.atk}`)
  if (e.spellLost) p.push(s.spell)
  if (e.powerPointsLost) p.push(s.pp)
  if (e.spellDeviated) p.push(s.dev)
  if (e.spellCapacityLost) p.push(s.cap)
  if (e.outcome === 'death') p.push(`**${s.death}**`)
  if (e.outcome === 'incapacitation') p.push(`**${s.incap}**`)
  if (e.ifArmored) p.push(`${s.ifArm}: ${effects(e.ifArmored, s)}`)
  return p.join(', ')
}

function header(table, rel, lang, s) {
  const out = [`# ${table.id} ${t(table.name, lang)}`, '']
  out.push(`> ${s.generated} [\`data/${rel}\`](${'../'.repeat(rel.split('/').length + 1)}data/${rel}) — ${s.doNotEdit}`)
  out.push(`> ${s.source}: \`${table.source.book}\`, ${s.table.toLowerCase()} ${table.source.table}.`, '')
  if (table.group) out.push(`*${t(table.group, lang)}*`, '')
  if (table.description) out.push(t(table.description, lang), '')
  return out
}

function renderAttack(table, rel, lang, s) {
  const out = header(table, rel, lang, s)
  const meta = []
  if (table.criticalTypes?.length) meta.push(`**${s.crits}:** ${table.criticalTypes.join(', ')}`)
  if (table.fumbleRange) meta.push(`**${s.fumble}:** ${pad(table.fumbleRange.min)}-${pad(table.fumbleRange.max)}`)
  if (meta.length) out.push(meta.join(' · '), '')
  if (table.rangeModifiers) out.push(`**${s.range}:** ${table.rangeModifiers.map((r) => `${r.fromM}-${r.toM} m: ${r.modifier > 0 ? '+' : ''}${r.modifier}`).join(' · ')}`, '')
  if (table.sizeLimits) out.push(`**${s.size}:** ${Object.entries(table.sizeLimits).map(([k, v]) => `${k} ${v}`).join(' · ')}`, '')
  if (table.notes) out.push(`**${s.notes}:** ${t(table.notes, lang)}`, '')
  out.push(s.legend, '')
  out.push(`| ${s.roll} | ${table.armorTypes.map((a) => `${s.at} ${a}`).join(' | ')} |`)
  out.push(`|---:|${table.armorTypes.map(() => ':-:').join('|')}|`)
  for (const r of table.rows) out.push(`| ${roll(r, s)} | ${r.results.map((c) => c ?? '·').join(' | ')} |`)
  return out
}

function renderResult(table, rel, lang, s) {
  const out = header(table, rel, lang, s)
  for (const col of table.columns) {
    out.push(`## ${t(col.label, lang)}`, '', `| ${s.roll} | ${s.result} | ${s.effects} |`, '|---:|---|---|')
    for (const r of table.rows) {
      const res = r.results[col.id]
      if (!res) continue
      const pct = res.percentComplete != null ? `**${res.percentComplete}%** ` : ''
      out.push(`| ${roll(r, s)} | ${pct}${esc(t(res.text, lang))} | ${esc(effects(res.effects, s))} |`)
    }
    out.push('')
  }
  return out
}

function renderLookup(table, rel, lang, s) {
  const out = header(table, rel, lang, s)
  if (table.valueMeaning) out.push(t(table.valueMeaning, lang), '')
  out.push(`| ${s.roll} | ${table.columns.map((c) => esc(t(c.label, lang))).join(' | ')} |`)
  out.push(`|---:|${table.columns.map(() => ':-:').join('|')}|`)
  for (const r of table.rows) out.push(`| ${roll(r, s)} | ${r.values.map((v) => (v == null ? '·' : typeof v === 'number' && v > 0 ? `+${v}` : v)).join(' | ')} |`)
  return out
}

function renderCatalog(cat, rel, lang, s) {
  const out = [`# ${cat.id}`, '', `> ${s.generated} [\`data/${rel}\`](../../../data/${rel}) — ${s.doNotEdit}`, '']
  if (cat.description) out.push(t(cat.description, lang), '')
  out.push('| id | label |', '|---|---|')
  for (const it of cat.items) out.push(`| ${it.id} | ${esc(t(it.label, lang))}${it.modifier != null ? ` (${it.modifier})` : ''} |`)
  return out
}

rmSync(OUT, { recursive: true, force: true })
const files = listDataFiles()
for (const lang of LANGS) {
  const s = L[lang]
  const index = [`# ${s.index} (${lang})`, '', `> ${s.generated} \`data/\` — ${s.doNotEdit}`, '']
  let section = null
  for (const rel of files) {
    const table = readJson(join(DATA, rel))
    const render = { 'attack-table': renderAttack, 'lookup-table': renderLookup, catalog: renderCatalog }[table.kind] ?? renderResult
    const mdRel = rel.replace(/\.json$/, '.md')
    const target = join(OUT, lang, mdRel)
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, render(table, rel, lang, s).join('\n').trimEnd() + '\n')
    const folder = dirname(rel)
    if (folder !== section) { index.push('', `## ${folder}`, ''); section = folder }
    const title = table.kind === 'catalog' ? table.id : `${table.id} ${t(table.name, lang)}`
    index.push(`- [${title}](${mdRel})`)
  }
  writeFileSync(join(OUT, lang, 'README.md'), index.join('\n').replace(/\n{3,}/g, '\n\n') + '\n')
}
console.log(`Rendered ${files.length} tables x ${LANGS.length} languages into markdown/.`)
