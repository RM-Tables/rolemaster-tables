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
| 15.3.1 / 15.7.4 Maneuvers | Imported from the RPG Manager app, where they were typed in by hand. The table numbers come from code comments and are unconfirmed. | **Please verify** numbers and values. |
| 15.7.4 Static maneuvers | The app had three different sets of roll ranges. Kept the one the texts themselves confirm ("see 05 to 75"): ≤ -26 / -25 to 04 / 05 to 75 / 76 to 90 / 91 to 110 / 111 to 175 / 176+. | **Please verify.** |
| Missing tables | The main resistance-roll table (level vs level) is not transcribed yet. | Help wanted: see `templates/`. |
