## Why

There is no application yet. We need a baseline: a Node CLI, installable via `npm i -g` or runnable via `npx`, that serves a small local website with access to the local filesystem. The first useful slice is browsing the project's files, so the page starts with a directory tree panel and an empty canvas for future features.

## What Changes

- New npm package with a `bin` entry so it works with `npx <pkg>` and `npm i -g <pkg>`.
- CLI starts a local HTTP server (bound to localhost) serving a single-page web UI and a small JSON API for reading the directory tree under a root directory (defaults to the current working directory, overridable via an argument).
- Web UI: a full-height floating panel fixed to the left edge showing the directory tree (expand/collapse folders); the remainder of the page is an empty canvas.
- Server restricts file access to the chosen root directory (no path traversal).

## Capabilities

### New Capabilities
- `cli-server`: CLI entry point, installation via npx/global npm, argument handling (root dir, port), starting the local server and serving the web UI, and root-confined local file access.
- `directory-tree-panel`: The web UI layout (left floating full-height panel plus canvas) and the directory tree display within it.

### Modified Capabilities
<!-- None: no existing specs. -->

## Impact

- New code: `package.json`, CLI entry script, server module, static frontend (HTML/CSS/JS).
- Dependencies: kept minimal; Node built-ins (`http`, `fs`, `path`) preferred for the server. Frontend is plain HTML/CSS/JS with no build step for the baseline.
- No existing code or APIs affected.
