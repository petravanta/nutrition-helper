# Adding to what Nutrition Helper knows

The app's built-in knowledge lives in four JSON files under `data/`. You can add or fix an entry right on GitHub, no coding needed.

1. Open the file on GitHub and click the pencil (*Edit this file*).
2. Copy an existing entry (from `{` to `},`) and paste it where you want the new one. The order in the file is the order the app shows.
3. Change the values. Keep the quotes and commas as they are.
4. Give it a new `id`: lowercase letters, digits and hyphens, like `vitamin-k2-mk7`. Never rename or reuse an id that's already there; saved data can point at it.
5. Click *Propose changes*. The *Check data* check tells you if anything is off.

## The files

- **`data/nutrients.json`**: one entry per nutrient. `key` must be one of the app's nutrient keys (like `vitB12`, `magnesium`; see `NUTRIENTS` in `index.html`). `ul` is the adult tolerable upper limit per day in that nutrient's unit (mg, µg or g as the app uses it), or `null`. `ulScope` is `total`, `supplements` (only supplements count, as for magnesium or niacin) or `preformed` (vitamin A as retinol).
- **`data/med-interactions.json`**: general medication–nutrient notes. `match` lists lowercase generic and brand names; `nutrients` lists the nutrient keys it affects; `effect` is `lowers`, `raises`, `timing`, `steady`, `avoid` or `note`. Stick to well-established interactions and plain wording, and keep it general: this is education, not advice.
- **`data/supplements.json`**: presets for *Start from a common one*. `nut` lists what one dose gives, each `{"k": key, "v": amount, "u": "mg" | "µg" | "g" | "IU"}` (IU only for vitamins D, A and E).

- **`data/stack-rules.json`**: timing and combination checks run against the Stack's morning, lunch, evening and bed slots. `a` and `b` say which items a rule is about: `nut` (nutrient key to the least one dose must give, in the app's unit), `names` (lowercase words in the item's name or brand), `meds` (ids from `med-interactions.json`), `kind` (`supp` or `med`) or `any`. `kind` is `apart` (keep `a` and `b` at least `hours` apart), `food` (`a` is best `with` or `without` food), `slot` (`a` is best not in the `avoid` slots), `split` (more than `over` of `nut` in one slot), `total` (more than `over` of `nut` a day from the stack, `unless` something else is there) or `plan` (`a` and `b` both in the plan). `level` is `caution` (shown) or `info` (folded under Tips).

Please cite where a number comes from in the pull request description (NIH Office of Dietary Supplements fact sheets are a good source).

Never put anyone's own supplements, medications or doses in these files.
