## Context

`restoreWindows` reopens saved windows as plain file windows. Links are created only in `openDefinition`'s `connect`, from live data (the clicked `.sym` element and `def.offset`), and live in `connections.js` maps keyed by `srcId:symStart>dstId:declOffset`. `el.dataset.id` is a per-session counter, so it can't identify windows across reloads. `writeWorkspace` already carries unknown top-level keys, and anchors (`symAnchor`/`declAnchor`) are computed from DOM + offsets only.

## Goals / Non-Goals

**Goals:**
- Lines present after refresh exactly for the links the user created and whose windows still exist.
- Backward compatible with existing `workspace.json` files.

**Non-Goals:**
- Re-resolving definitions via `/api/definition` on load; healing links when files changed on disk.
- Lines for symbols the user did not click.
- Animating restored lines.

## Decisions

- **Store identity, recompute geometry.** Record `{ src: <windowId>, srcOffset, dst: <windowId>, dstOffset }`. `srcOffset` is the `.sym` `data-start`; `dstOffset` is `def.offset`. Anchors are re-measured with the existing `symAnchor`/`declAnchor`, so restored lines look identical to fresh ones and track layout changes (font, viewport) correctly.
  - *Alternative: recalculate everything.* Rejected: no record of which symbols were clicked; scanning would create many false lines and an N×symbols cost on each load.
  - *Alternative: store pixel anchors.* Rejected: stale after any font/wrap/highlight change, bigger file, and still needs window mapping.
- **Stable window ids.** Add `id` to each saved window entry (the in-session `dataset.id` at save time). On restore, build `savedId → element`; new session ids are assigned as usual, so the next save writes fresh ids and links stay consistent. Files without `id` simply have no restorable links.
- **Link registry.** `connections.js` keeps links keyed already; add `export function serializeLinks()` returning records using each end's window id, and store `srcOffset`/`dstOffset` on the link in `addLink`. `scheduleSave` serializes `{ windows, links }`, and `addLink` calls the save hook so a new line is persisted.
- **Restore order.** After `Promise.all` in `restoreWindows` (all windows filled, symbols wrapped, scroll restored), iterate links: find the `.sym` with `data-start === srcOffset` in the source window and check `dstOffset` is within the destination text; if both pass, `addLink` with `animate:false`. Anchors are in scroll-content coordinates so scroll order doesn't matter, but windows must be laid out (hidden is fine, `display:none` is not).
- **Pruning is implicit.** Links are saved from live state, so dropped ones disappear on the next save. Closing a window already calls `removeLinksFor`; it then also triggers `save()`.
- **Schema.** `validateWorkspace` accepts optional `window.id` (finite number) and optional `links` array of the shape above; invalid link entries → 400 like other invalid input. `version` stays 1.
- **Sym lookup.** Add a small helper in `symbols.js` (or inline) to find a `.sym` by start offset; the `.sym` spans already carry `data-start`.

## Risks / Trade-offs

- [File edited externally between sessions → offsets point at the wrong text] → source check requires a `.sym` at exactly that offset and destination offset in range; otherwise dropped. A shifted-but-valid offset could draw a slightly wrong line; acceptable, and the same staleness already affects restored scroll positions.
- [Symbol list loads asynchronously] → restore runs after `mount` resolves, which awaits `fill` (including `wrapSymbols`).
- [Duplicate-path windows] → ids, not paths, identify windows, so several windows of one file link correctly.
- [Older workspace without ids] → no lines restored; no errors.
