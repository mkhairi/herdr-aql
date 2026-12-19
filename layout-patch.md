# Layout and key patch

`<layout>` below is the name of the layout you add the panel to: its file is
`~/.config/herdr-app/layouts/<layout>.json`. Back it up first (e.g. `<layout>.json.bak-aql`), and
re-apply this patch whenever the layout file is replaced.

In `<layout>.json`:

1. Inside the work column, the tab bar block becomes a row:
   ```json
   { "id": "tabs-row", "type": "row", "size": {"px": 42}, "resizable": false, "children": [
     <the tab bar block, with "size": {"weight": 1}>,
     { "id": "aql-toggle", "type": "block", "content": {"mod": "aql", "props": {"role": "toggle"}}, "size": {"px": 88}, "window_drag": true } ] }
   ```
   Keep the tab bar's own height for the row (46 in a clone of `main`). On Windows, put `aql-toggle`
   before the tab bar: the tab bar ends with the window's buttons, and close belongs in the corner.
   To have it right of Files and Changes there, see "Inside the tab bar" below.
2. Appended to the children of the row that holds the terminal (beside any other side panel):
   ```json
   { "id": "aql-panel", "type": "column", "hidden": true, "size": {"px": 380}, "min": 320, "max": 640,
     "children": [ { "id": "aql", "type": "block", "content": {"mod": "aql", "props": {"role": "panel"}} } ] }
   ```

If the layout's Files and Changes panels have `"bare": true` (a clone of `main` does), match them:

- Add `"bare": true` to the `props` of both `aql` blocks. It drops the panel's border, rounded
  corners and background, and the line under the toggle.
- Add `"padding": [1, 0]` to `aql-panel`, as on `panel`.
- In `options.pane_gaps.set`, copy each size's `panel` entry to `aql-panel`.

## Inside the tab bar

On Windows, a button between Changes and the window's buttons has to be drawn by the tab bar itself.
Herdr never updates a clone, so repeat this after a Herdr update changes `sheet-tabs`.

1. `herdr-app do mod.clone '{"name":"sheet-tabs","as":"sheet-tabs-aql"}'`, and set the tab bar
   block's `content.mod` to `sheet-tabs-aql`.
2. In the clone's `main.js`, add a button after Changes that runs
   `layout.toggle {"id":"aql-panel"}`. Show its dot while `shared("aql.dot.v1") === true`, and add
   its width to `panelWidths` (64, or 76 with the dot) and `iconWidths` (32, or 44).
3. Replace the `aql-toggle` block with
   `{ "id": "aql-dot", "type": "block", "content": {"mod": "aql", "props": {"role": "dot"}}, "size": {"px": 1} }`.
   It draws nothing and keeps the dot current. It must stay shown: a hidden block doesn't start.

## Keys

In `~/.config/herdr-app/keys.json` (backup: `keys.json.bak-aql`):

- `global."cmd-shift-a"`: `{"command": "pane.split", "args": {"direction": "right", "mod": "aql"}}`
- `"layout:<layout>"."cmd-shift-a"`: `{"command": "layout.toggle", "args": {"id": "aql-panel"}}`

On Windows, use `ctrl-shift-a` instead of `cmd-shift-a` in both.

To remove: restore both backups and delete `~/.config/herdr-app/mods/aql`
(and `mods/sheet-tabs-aql`, if you made it).
