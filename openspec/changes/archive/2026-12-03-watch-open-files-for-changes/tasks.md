## 1. Server watcher

- [x] 1.1 Add `src/watcher.js`: ref-counted, debounced watcher per confined real path (watch parent directory filtered by basename so rename-saves, deletes and re-creations are detected); unit-test with temp files
- [x] 1.2 Export a reusable path-confinement helper from `src/server.js` and use it to reject outside-root subscriptions
- [x] 1.3 Add `GET /api/watch?client=<id>` SSE endpoint (keep-alive comments, cleanup on socket close) with loopback Host check
- [x] 1.4 Add `PUT /api/watch` replacing a client's path set (Origin and content-type checks as for `/api/workspace`); release watchers no longer needed
- [x] 1.5 Server tests: change/rename-save/delete events delivered, shared watcher counted once, release on disconnect, 403 for outside root

## 2. Client reload

- [x] 2.1 Split `fill()` in `public/windows.js` into a reusable load/render step with scroll preservation, identical-content skip, and a per-window sequence guard
- [x] 2.2 Show the existing error body for deleted/unreadable files and recover when the file is readable again
- [x] 2.3 Add link re-anchor/prune for a window in `public/connections.js` and call it after reload; save the workspace afterwards
- [x] 2.4 Show a warning banner on the window when symbol analysis fails; clear it on recovery

## 3. Client subscription

- [x] 3.1 Add `public/watch.js`: generate client id, open `EventSource`, send the open-path set via `PUT /api/watch` whenever windows open/close/restore, dispatch change events to matching windows
- [x] 3.2 On stream (re)open, resend subscription and reload all open windows once
- [x] 3.3 Wire open, close, and restore paths in `public/windows.js` to update the subscription

## 4. Verification

- [x] 4.1 Run `npm test` and fix regressions
- [x] 4.2 Manually verify: edit, atomic save, delete/recreate, two windows on one file, linked symbols, scroll retention
