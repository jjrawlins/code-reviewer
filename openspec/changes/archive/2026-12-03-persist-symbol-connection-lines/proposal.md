## Why

Connection lines between a clicked symbol and its declaration vanish on page refresh, even though the windows they connect are restored from `.code-reviewer/workspace.json`. The reviewer loses the visual trail that explains why each definition window is open.

## What Changes

- Persist each connection as a small *logical* record in the workspace: source window, source symbol offset, destination window, declaration offset. Pixel geometry is never stored.
- Give each saved window a stable `id` so links can reference windows across reloads.
- On load, after all windows are restored, rebuild each line from its record by re-measuring anchors in the restored DOM (no animation).
- Save links whenever one is added or one of its windows closes (same debounced save as window layout).
- Links whose windows are missing, or whose source symbol no longer exists at the saved offset, are dropped silently and pruned on the next save.

**Decision (stored vs. re-calculated):** store the link *identity*, re-calculate the *geometry*. Pure recalculation is not possible: a restored window is an ordinary file window with no memory of which symbol opened it, and rediscovering links by scanning every symbol in every window would draw lines for symbols the user never clicked. Storing pixel anchors is also wrong: they depend on fonts, wrapping and highlighting, and would go stale. Offsets are tiny and the existing measuring code already turns offsets into anchors.

## Capabilities

### New Capabilities
- `connection-line-persistence`: saving symbol→declaration links in the workspace and restoring them on load.

### Modified Capabilities
<!-- None: no archived/synced specs exist yet for window persistence or connection lines; this is specified as a self-contained delta. -->

## Impact

- `public/windows.js`: window ids in `serializeWindows`, link records tracked when `connect` runs, link restore after `restoreWindows`.
- `public/connections.js`: expose link records (or accept a callback) so they can be serialized and removed with windows.
- `public/workspace.js`: save `links` alongside `windows`.
- `src/workspace.js`: validate optional `links` array and window `id`; older files without them stay valid.
- Workspace file format gains optional `links` and window `id` (backward compatible, `version` stays 1).
