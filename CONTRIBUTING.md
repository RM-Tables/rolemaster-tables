# Contributing

*[Resumen en español en README.es.md](README.es.md#cómo-contribuir)*

Thanks for helping! Please read this first.

## ⏳ This is a spare-time project

This repository is maintained by one person in their free time. It is **not a full-time project**.

- Pull requests and issues **may wait weeks or months** before anyone reviews them. Silence does not mean rejection.
- Please don't ping repeatedly. One polite reminder after a month is fine.
- Small, focused pull requests get reviewed much sooner than large ones.

## How changes get in

- **Nobody can push directly.** Every change, including the maintainer's, goes through a pull request and is reviewed before merge.
- Fork the repository, create a branch, make your change, and open a pull request against `main`.
- CI runs `npm run check` on every pull request. A pull request with failing checks won't be reviewed until it passes.
- The maintainer may edit, squash, partially accept or decline any contribution, without having to give a reason.

## Rules

1. **Only material from the source editions listed in [`data/sources.json`](data/sources.json).** To add a new book, propose it in an issue first.
2. **Never add material from a product that is currently sold** (any in-print ICE product). This project only covers out-of-print editions.
3. **No scans, PDFs or images of book pages.** Only structured data.
4. **Edit `data/` only.** `markdown/` is generated: run `npm run render` and commit the result together with your data change.
5. **Follow the schema and naming scheme** (see [README.md](README.md#data-format)). Run `npm run check` before you push. It has to pass.
6. **One table, or one kind of fix, per pull request.**
7. **Corrections must cite the source:** book, table number and, if possible, the page. Explain what was wrong. ("Row 76-80, column C: book says +6 hits, file had +9.")
8. **Keep both languages in step.** If you change `text.es`, check `text.en`, and the other way round. If you can't translate, say so in the pull request and someone else will.
9. **Be kind.** Disagreements about rules interpretations belong in issues, not in pull requests.
10. **Licensing:** by contributing, you agree to the terms in [LICENSE-DATA.md](LICENSE-DATA.md#contributions).

## Reporting errors without code

Open an issue with the **"Table correction"** template. You don't need to know JSON or Git.

## Adding a new table

1. Copy the matching file from [`templates/`](templates/) into the correct `data/` folder.
2. Name it `<table number, zero-padded, dashes>-<english-slug>.json`, for example `02-12-broadsword.json`.
3. Fill it in, run `npm run check`, and commit both `data/` and `markdown/`.
