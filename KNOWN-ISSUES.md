# Known issues

The transcription was made partly by OCR. The following was fixed or flagged during import. Please check against your book, and open a correction if anything here is wrong.

| Table | Issue | Status |
|---|---|---|
| 2.26 Flail | Source file was labelled table 2.27, with the English name "Morning Star" (a duplicate of 2.16). | Renumbered to 2.26 and renamed "Flail". **Please verify.** |
| 2.27 War Hammer | Source file was labelled table 2.28 (a duplicate of Mace). | Renumbered to 2.27. **Please verify.** |
| 3.8 Charge/Butt/Blow/Bash | Row 127-129: cell read `16Dk` (OCR). | Fixed to `16DK`. |
| 15.4.6 / 15.4.7 | The original file names (light bolt / electric bolt) disagree with the printed titles ("Proyectil Eléctrico de Luz" / "Proyectil de Luz"). | Kept the printed titles. **Please verify** which table is which. |
| 15.x spell tables | It is not confirmed which Spanish book these tables were printed in. | `source.book` is `manual-de-combate` for now. |
| Critical effects | The meaning of `penalty.value` (sign) and `rounds: "mustParry"` was taken from the source notation as-is. | Check against your book. |
| English texts | They are a translation of the Spanish edition, not ICE's original English wording. | By design. Improvements welcome. |
| Missing tables | No maneuver tables or the main resistance-roll table yet. | Help wanted: see `templates/`. |
