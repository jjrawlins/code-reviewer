## 1. Workspace format

- [x] 1.1 Extend `validateWorkspace` in `src/workspace.js`: optional finite `id` on windows; optional `links` array of `{ src, srcOffset, dst, dstOffset }` with finite numbers
- [x] 1.2 Add server tests for old files, valid links, and malformed links (400)

## 2. Saving links

- [x] 2.1 Store `srcOffset`/`dstOffset` on links in `addLink` (`public/connections.js`) and export `serializeLinks()` mapping elements to window ids
- [x] 2.2 Include window `id` in `serializeWindows` and send `{ windows, links }` from `public/workspace.js` (change-detection covers both)
- [x] 2.3 Trigger a save when a link is added and when a window is closed

## 3. Restoring links

- [x] 3.1 Keep `savedId → element` while restoring in `restoreWindows`
- [x] 3.2 Add a helper to find a `.sym` by `data-start` in a window
- [x] 3.3 After all windows are restored, recreate valid links via `addLink` with `animate: false`; skip invalid ones silently
- [x] 3.4 Ensure `loadWorkspace` exposes `links` and unknown keys are still carried through

## 4. Verify

- [ ] 4.1 Manually: click symbols, refresh, confirm lines return and follow drag/scroll; close a window, refresh, confirm its lines are gone
- [ ] 4.2 Manually: load an old `workspace.json` without ids/links and confirm no errors
