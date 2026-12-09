# Tablas de Rolemaster

*[English version](README.md)*

Las tablas de combate de **Rolemaster (2.ª edición, edición española de JOC Internacional)** en **JSON** limpio y legible por máquinas, y un generador de vistas en **Markdown** en español e inglés.

> ⚠️ **Proyecto de aficionados, no oficial y sin ánimo de lucro.** No está afiliado a Iron Crown Enterprises (ICE) ni a JOC Internacional. El material del juego pertenece a sus titulares y se comparte para quienes tienen los libros, que están descatalogados. **Lee el [aviso legal](DISCLAIMER.es.md) antes de usarlo.**

La documentación completa (formato, esquemas, herramientas) está en el [README en inglés](README.md). Aquí tienes un resumen.

## Qué incluye

| Tipo | Tablas | Carpeta |
|---|---|---|
| Ataques con armas | 2.1 – 2.29 | `data/attack-tables/weapons/` |
| Ataques sin armas y de criaturas | 3.1 – 3.13 | `data/attack-tables/unarmed-and-creature/` |
| Ataques de hechizos elementales | 15.4.1 – 15.4.7 | `data/attack-tables/spells/` |
| Críticos físicos | 4.1 – 4.10 | `data/criticals/physical/` |
| Críticos de criaturas grandes y supergrandes | 4.11, 4.12, 15.8.1 | `data/criticals/large-creatures/` |
| Críticos de hechizos | 15.8.2 – 15.8.5 | `data/criticals/spells/` |
| Pifias (armas, sin armas, hechizos) | 4.13, 4.14, 15.7 | `data/fumbles/` |
| Modificadores a la TR (ataque básico de hechizos) | 15.1 | `data/resistance-rolls/` |
| Maniobras (de movimiento y estáticas) | 15.3.1, 15.7.4 | `data/maneuvers/` |
| Catálogos (tipos de armadura, de crítico, severidades, recarga) | 4 | `data/catalogs/` |

Las vistas en Markdown no se guardan en el repositorio, para que pese poco. Para generarlas, descarga el repositorio (Code → Download ZIP) y ejecuta `npm run render` (Node 18+). Luego abre `markdown/es/README.md`. Erratas conocidas: [KNOWN-ISSUES.md](KNOWN-ISSUES.md).

## Nombres de archivo

`data/<tipo>/<subtipo>/<número-de-tabla>-<slug>.json`, por ejemplo `02-12-broadsword.json` (tabla 2.12, Espada Ancha). Los números van con dos cifras para que se ordenen como en el libro. El slug es el nombre en inglés.

## Formato en dos líneas

- **Tablas de ataque:** `armorTypes` (TA 20 a 1) y `rows[]` con `min`, `max` y `results[]`. Cada celda es `null` (sin efecto), `"F"` (pifia) o `PV[severidad[tipo]]`, por ejemplo `"14EK"`.
- **Críticos, pifias y maniobras:** `columns[]` y `rows[]` con `results{columna: {text, textGore, effects, notation}}`. Los efectos van estructurados (`hits`, `stunnedRounds`, `noParryRounds`, `bleedPerRound`, `outcome`…).

## Fuente y edición

Edición española *Rolemaster: Manual de Combate*, de **JOC Internacional**, bajo licencia de **Iron Crown Enterprises**. Está descatalogada. Los números de tabla siguen esa edición. Los textos en inglés son una traducción del español, no el texto original de ICE. Los textos `textGore` son originales de este proyecto.

## Cómo contribuir

Lee [CONTRIBUTING.md](CONTRIBUTING.md) (en inglés). En resumen:

- ⏳ **Es un proyecto de tiempo libre, no a tiempo completo. Las revisiones pueden tardar semanas o meses.** Gracias por tu paciencia.
- Nadie hace push directamente. Todo entra mediante un pull request revisado, desde un fork.
- Edita solo `data/` y ejecuta `npm run check` antes de subir los cambios. No subas `markdown/`.
- Cita libro, tabla y página en cada corrección.
- Solo ediciones descatalogadas. Nunca material de productos que estén a la venta. Nada de escaneos ni PDFs.
- Una tabla, o un tipo de corrección, por pull request.
- ¿No usas Git? Abre una incidencia con la plantilla **"Table correction"**.

## Licencia

- **Material del juego** (valores, estructura de las tablas, textos y sus traducciones): **no lo licencia este proyecto**. © ICE / JOC Internacional. Ver [DISCLAIMER.es.md](DISCLAIMER.es.md).
- **Aportaciones originales** (modelo de datos, textos `textGore`, documentación): [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es). Ver [LICENSE-DATA.md](LICENSE-DATA.md).
- **Código** (`tools/`, `schema/`, `templates/`): [MIT](LICENSE).
