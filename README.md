# Rolemaster tables

*[Versión en español](README.es.md)*

The combat tables for **Rolemaster (2nd edition, Spanish edition by JOC Internacional)** as clean, machine-readable **JSON**, with a one-command generator for readable **Markdown** views in English and Spanish.

> ⚠️ **Unofficial, non-commercial fan project.** It is not affiliated with Iron Crown Enterprises (ICE) or JOC Internacional. The game material belongs to its rights holders, and is shared for owners of the out-of-print books. **Read the [DISCLAIMER](DISCLAIMER.md) before using it.**

## Contents

- [What's included](#whats-included)
- [Folder layout](#folder-layout)
- [Naming scheme](#naming-scheme)
- [Data format](#data-format)
- [Using the data](#using-the-data)
- [Source and edition](#source-and-edition)
- [Contributing](#contributing)
- [Licence](#licence)

## What's included

| Kind | Tables | Folder |
|---|---|---|
| Weapon attack tables | 2.1 – 2.29 (29 tables) | `data/attack-tables/weapons/` |
| Unarmed and creature attack tables | 3.1 – 3.13 (13) | `data/attack-tables/unarmed-and-creature/` |
| Elemental spell attack tables (bolts and balls) | 15.4.1 – 15.4.7 (7) | `data/attack-tables/spells/` |
| Physical criticals (crush, slash, puncture, grapple…) | 4.1 – 4.10 (10) | `data/criticals/physical/` |
| Large and super-large creature criticals | 4.11, 4.12, 15.8.1 (3) | `data/criticals/large-creatures/` |
| Spell criticals (heat, electricity, cold, impact) | 15.8.2 – 15.8.5 (4) | `data/criticals/spells/` |
| Fumbles (weapon, unarmed, spell) | 4.13, 4.14, 15.7 (3) | `data/fumbles/` |
| Resistance-roll modifiers (basic spell attack) | 15.1 (1) | `data/resistance-rolls/` |
| Maneuvers (moving, static) | 15.3.1, 15.7.4 (2) | `data/maneuvers/` |
| Catalogs: armour types, critical types, severities, reload rules | 4 | `data/catalogs/` |

Maneuver results carry a `status` (`failure`, `no-action`, `partial`, `success`, `extraordinary`) and, for moving maneuvers, a `percentComplete`.

Every critical and fumble result has its text in **English and Spanish**, its **effects as structured fields** (hits, stun, bleeding, parry restrictions, penalties, death…), and an optional, more graphic **"gore" text variant**.

Readable Markdown views (English and Spanish) are not stored in the repo, to keep it light. Generate them with `npm run render` (see [Using the data](#using-the-data)).

See [KNOWN-ISSUES.md](KNOWN-ISSUES.md) for OCR fixes and open questions.

## Folder layout

```
rolemaster-tables/
├── data/                         ← source of truth (JSON). Edit only here.
│   ├── sources.json              ← books referenced by every table's source.book
│   ├── attack-tables/
│   │   ├── weapons/
│   │   ├── unarmed-and-creature/
│   │   └── spells/
│   ├── criticals/
│   │   ├── physical/
│   │   ├── large-creatures/
│   │   └── spells/
│   ├── fumbles/
│   ├── resistance-rolls/
│   ├── maneuvers/
│   └── catalogs/
├── markdown/                     ← generated locally by `npm run render` (git-ignored, not in the repo)
│   ├── en/   (same tree as data/, plus README.md index)
│   └── es/
├── schema/                       ← JSON Schema (draft 2020-12) for each kind of file
├── templates/                    ← empty starting points for new tables
└── tools/                        ← validator, Markdown renderer, lookup helpers (Node, no dependencies)
```

## Naming scheme

```
data/<kind>/<subkind>/<table-number>-<slug>.json
                      02-12-broadsword.json
                      15-04-02-fire-ball.json
```

- **Table number**: as printed in the book, with each part zero-padded to 2 digits and joined by `-`, so files sort in book order.
- **Slug**: lower-case English name, joined with `-`.
- Inside the file, `id` keeps the printed form (`"2.12"`), and `slug` repeats the slug.
- The generated Markdown view goes to the same path under `markdown/<lang>/`, with `.md`.

The validator enforces all of this.

## Data format

Every table file has a common header:

```jsonc
{
  "$schema": "../../../schema/attack-table.schema.json",
  "id": "2.12",                       // printed table number
  "slug": "broadsword",
  "kind": "attack-table",             // attack-table | critical-table | fumble-table | maneuver-table | lookup-table | catalog
  "category": "weapon",
  "source": { "book": "manual-de-combate", "table": "2.12" },
  "name": { "en": "Broadsword", "es": "Espada Ancha" }
}
```

All human-readable text is an object keyed by language (`{"en": …, "es": …}`). Roll ranges are always `{ "min": 76, "max": 80 }`, inclusive. `"max": null` means open-ended, and `"unmodified": true` marks rows that apply only to the natural (unmodified) roll.

### Attack tables — [`schema/attack-table.schema.json`](schema/attack-table.schema.json)

Roll × armour type → damage.

```jsonc
{
  …header,
  "criticalTypes": ["S", "K"],
  "fumbleRange": { "min": 1, "max": 3 },
  "weapon": { "lengthM": [0.75, 1.25], "weightKg": [1.5, 2.5], "breakNumbers": [1,2,3,4,5,6,7], "gripRange": {…} },
  "rangeModifiers": [{ "fromM": 0.3, "toM": 3, "modifier": 20 }],   // missile weapons and spells
  "sizeLimits": { "small": 105, "medium": 120, "large": 135, "huge": 150 }, // creature tables
  "armorTypes": [20, 19, …, 1],                                       // column order
  "rows": [
    { "min": 150, "max": 150, "results": ["8EK", "10EK", …] },        // one cell per armour type
    …
  ]
}
```

Cell grammar: `null` means no effect. `"F"` means fumble. Otherwise `<hits>[<severity A–J>[<critical type>]]`:

| Cell | Meaning |
|---|---|
| `"8"` | 8 hits, no critical |
| `"5A"` | 5 hits + an A critical of the table's own critical type |
| `"14EK"` | 14 hits + an E critical, type K (Krush) |

Rows are sorted from highest to lowest. A roll below the lowest row is a miss, and a roll above the top row uses the top row.

### Criticals, fumbles and maneuvers — [`schema/result-table.schema.json`](schema/result-table.schema.json)

Roll × column (severity A–E, weapon class, creature/weapon type…) → a result.

```jsonc
{
  …header,
  "columns": [{ "id": "A", "label": { "en": "A", "es": "A" } }, …],
  "rows": [
    {
      "min": 67, "max": 70,
      "results": {
        "A": {
          "text":     { "en": "The blow strikes near the neck…", "es": "El golpe impacta cerca del cuello…" },
          "textGore": { "en": "…", "es": "…" },
          "effects":  { "hits": 6, "stunnedRounds": 3, "noParryRounds": 3 },
          "notation": "+6PV 3O ✗"
        }
      }
    }
  ]
}
```

The `effects` fields (all optional) are `hits`, `stunnedRounds`, `mustParryRounds`, `noParryRounds`, `bleedPerRound`, `initiativeLossRounds`, `attackerBonus`, `penalty {value, rounds}`, `outcome` (`death` | `incapacitation`), and `ifArmored` (replacement effects if the location is armoured). Spell fumbles also use `spellLost`, `powerPointsLost`, `spellDeviated` and `spellCapacityLost`. `notation` keeps the compact notation of the Spanish edition.

### Lookup tables — [`schema/lookup-table.schema.json`](schema/lookup-table.schema.json)

Roll (or level) × column → a number. Used for resistance-roll modifiers. Rows have `values` (one per column) instead of `results`.

### Catalogs — [`schema/catalog.schema.json`](schema/catalog.schema.json)

`{ "kind": "catalog", "id": "armor-types", "items": [{ "id": 1, "label": {…} }, …] }`

## Using the data

**Just reading?** Open any file under [`data/`](data/) on GitHub. For tidy tables, download the repo (Code → Download ZIP), run `npm run render` (Node 18+), and open `markdown/en/README.md` or `markdown/es/README.md`.

**In your own code**, fetch the raw JSON (any language works):

```
https://raw.githubusercontent.com/RM-Tables/rolemaster-tables/main/data/attack-tables/weapons/02-12-broadsword.json
```

**With the included helpers** (Node 18+, no install needed):

```js
import { readJson, lookupAttack, lookupResult, openEndedD100 } from './tools/lib.mjs'

const sword = readJson('data/attack-tables/weapons/02-12-broadsword.json')
const slash = readJson('data/criticals/physical/04-04-slash.json')

const hit = lookupAttack(sword, 112, 11)    // → { hits: 11, severity: 'B', critical: 'P' }
const crit = lookupResult(slash, 68, 'A')   // → { text: {...}, effects: {...} }
const roll = openEndedD100()                // → { unmodified: 97, total: 143 }
```

Try `npm run example` for a full attack → critical resolution.

**Commands**

| Command | What it does |
|---|---|
| `npm run validate` | Checks every file in `data/` against the schema and the naming rules |
| `npm run render` | Generates the Markdown views in `markdown/` from `data/` (local only, not committed) |
| `npm run check` | Validates `data/` (this is what CI runs) |

The JSON Schemas also work with any standard validator, for example `npx ajv-cli validate --spec=draft2020 -s schema/attack-table.schema.json -r schema/common.schema.json -d "data/attack-tables/**/*.json"`.

## Source and edition

- **Game:** Rolemaster, 2nd edition rules (Arms Law / Claw Law combat system, plus spell attack tables).
- **Edition transcribed:** the Spanish edition, *Rolemaster: Manual de Combate*, published by **JOC Internacional** under licence from **Iron Crown Enterprises (ICE)**. It is out of print.
- **Table numbers** follow the Spanish edition and may differ from the English books.
- **Spanish texts** are transcribed from that edition. **English texts** are a translation of it, and do not reproduce ICE's original English wording.
- **`textGore`** variants are original writing for this project.
- The transcription was made partly with OCR and then checked. Errors are possible: see [KNOWN-ISSUES.md](KNOWN-ISSUES.md).

## Contributing

Corrections and new tables are welcome. Read **[CONTRIBUTING.md](CONTRIBUTING.md)** first. In short:

- ⏳ **This is a spare-time project, not a full-time one. Reviews can take weeks or months.** Please be patient.
- Nobody pushes directly. Everything goes through a reviewed pull request from a fork.
- Edit `data/` only, and run `npm run check` before you push. Don't commit `markdown/`.
- Cite book, table and page for every correction.
- Only out-of-print editions. Never material from a product that is currently sold. No scans or PDFs.
- One table, or one kind of fix, per pull request.

Found an error but don't use Git? Open a **"Table correction"** issue.

## Licence

| What | Licence |
|---|---|
| Game material (table values, layouts, rules texts and their translations) | **Not licensed by this project.** © ICE / JOC Internacional. See [DISCLAIMER.md](DISCLAIMER.md). |
| Original contributions (data model, `textGore` texts, docs) | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). See [LICENSE-DATA.md](LICENSE-DATA.md). |
| Code (`tools/`, `schema/`, `templates/`) | [MIT](LICENSE) |

**Rights holders:** if you want anything changed or removed, open a "Rights-holder request" issue and it will be handled promptly.
