## Why

A window shows a snapshot of a file taken when it was opened. When the file changes on disk (an editor save, a branch checkout, a code generator), the window silently goes stale, so the user reviews outdated code and must close and reopen the window to see current content.

## What Changes

- The server watches every file that has an open window and notifies the browser when its content changes, is deleted, or reappears.
- The browser keeps one server-push stream open and tells the server which paths it currently has open; the server shares one watcher per path across windows.
- On a change, the affected windows reload their content, re-highlight, and re-wrap symbols, keeping scroll position and window geometry.
- Connection lines whose symbol or declaration offset no longer exists after a reload are removed; the rest are re-anchored.
- A window whose file was deleted (or became unreadable, too large, or binary) shows the existing error body instead of being closed, and recovers if the file returns.
- Watchers are released when the last window for a path closes or the browser disconnects.

## Capabilities

### New Capabilities
- `file-watching`: Live updates of open file windows when the underlying file changes on disk, including watcher lifecycle, reload behavior, and connection-line handling.

### Modified Capabilities
<!-- No existing specs under openspec/specs/; nothing to modify. -->

## Impact

- `src/server.js`: new `GET /api/watch` (server-sent events) and `PUT /api/watch` (set watched paths) endpoints, using `fs.watch` with path confinement identical to `/api/file`.
- New `src/watcher.js` module for ref-counted, debounced watchers.
- `public/windows.js`: reload path extracted from `fill`, re-anchoring/pruning of links, subscription sync on open/close/restore.
- New `public/watch.js` client module (EventSource and subscription sync).
- `public/connections.js`: ability to drop or re-anchor links for a window.
- Tests in `test/`. No new dependencies.
