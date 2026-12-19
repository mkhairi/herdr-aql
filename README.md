# herdr-aql

A side panel for [Herdr](https://herdr.dev) that shows what AQL knows
about the project you're working in. Open it at the start of a session to see the handoff the last
session left, and hand it to your agent in one click.

It follows focus. Switch to another agent or space and the panel shows that folder's AQL scope.

## What's in the panel

- **Scope**
  - The folder's open handoffs. The ones agents wrote on purpose come first; the ones the
    session-end hook wrote are folded into "N from session hooks".
  - Pinned rules, counts, and items due for review.
  - **Hand to agent** pastes a handoff into the agent's input without sending it, so you can read
    it first. It does not accept the handoff; the agent does that once it picks it up.
- **Search:** `aql retrieve` in the current scope.
- **Decay:** retention summary and the knowledge closest to being archived, with Pin and Archive.
- **Health:** `aql doctor` and items waiting for approval.

The toggle in the tab bar shows a dot when an agent-written handoff less than a week old is waiting.

The panel never writes memories. Writing stays with agents, through MCP.

## Requirements

- Herdr (tested on 0.1.17, macOS) and a layout you can edit (a clone of a built-in one).
- `aql` at `~/.local/bin/aql` on each machine you use it on, set up so that `aql briefing` works
  from a shell (it reads `~/.config/aql/client.env` itself). Tested with 0.9.28.
- On Windows: `aql.exe` at `%USERPROFILE%\.local\bin\aql.exe`, and Git for Windows in
  `C:\Program Files\Git`. The panel starts `aql.exe` through Git's `env.exe`, because `aql` needs
  `HOME` and Windows doesn't set it. Remote spaces on a Windows machine
  and folders on a network share (`\\server\share`) aren't supported.

## Install

### With an agent

In Herdr, ask your coding agent:

```text
Read ~/.config/herdr-app/AGENTS.md, then add this mod and patch my current layout per its layout-patch.md: https://github.com/mkhairi/herdr-aql/tree/main/mods/aql
```

### By hand

```sh
./install.sh
```

This copies `mods/aql/` to `~/.config/herdr-app/mods/aql/` (or `$HERDR_APP_HOME/mods/aql/`).
Herdr reloads it within a second. The script needs `rsync`. On Windows, copy the `mods/aql` folder
there yourself.

Then add the toggle, the panel column and the keys to your layout. See
[layout-patch.md](layout-patch.md). Once that's done:

- `⌘⇧A` in the patched layout shows or hides the panel.
- `⌘⇧A` in any other layout opens the panel as a pane.
- On Windows the key is `Ctrl+Shift+A`.

## How the scope is chosen

The panel uses the same rule as AQL's capture: the nearest `.aql-scope` file at or above the
focused terminal's folder, whose first non-blank line names the project, otherwise the folder's
name. Every `aql` call passes `--project` explicitly, because the bare CLI ignores `.aql-scope`.

If the folder can't be read (for example, its machine is unreachable), the panel shows an error
instead of guessing a scope.

On a remote space, `aql` runs on that machine, from that machine's `~/.local/bin`.

## Development

```sh
npm test
```

The tests cover the parts that don't depend on Herdr: `scope.js`, `model.js` and `aql.js`.
`main.js` is the Herdr UI and is checked by hand.

- Design: [docs/design.md](docs/design.md)
- Implementation plan: [docs/plans/2026-11-23-aql-panel.md](docs/plans/2026-11-23-aql-panel.md)

## Remove

Restore your layout's `.bak-aql` backup and `keys.json.bak-aql` in `~/.config/herdr-app/`, then
delete `~/.config/herdr-app/mods/aql`.
