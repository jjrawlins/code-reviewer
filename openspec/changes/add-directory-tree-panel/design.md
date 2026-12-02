## Context

Greenfield project. The goal is a CLI (`npx`/global install) that launches a local web server and opens a browser UI with access to local files. This change establishes the package skeleton, server, and the first UI: a directory tree in a left floating panel next to an empty canvas.

## Goals / Non-Goals

**Goals:**
- Installable and runnable via `npx` and `npm i -g` with a single `bin` command.
- Zero-build, minimal-dependency baseline (Node built-ins, plain HTML/CSS/JS).
- Safe local file access: localhost-only, confined to a root directory.
- Lazy-loaded directory tree.

**Non-Goals:**
- File content viewing/editing, search, file watching, theming, authentication, multi-root.
- Any canvas functionality (it is an empty placeholder).
- A frontend framework or bundler.

## Decisions

- **Plain Node `http` server, no framework.** Only two routes are needed (static files, `GET /api/tree`). Avoids dependencies and keeps `npx` startup fast. Alternative: Express/Fastify — unnecessary for now.
- **Plain JS (ESM), no TypeScript build.** The package ships source directly so there is no build step before publishing. Node >= 18. Alternative: TypeScript — can be adopted later.
- **Static UI in `public/`** (`index.html`, `app.js`, `styles.css`), served by the server. No bundler; the tree is rendered with vanilla DOM code.
- **Lazy tree loading:** `GET /api/tree?path=<relative>` returns the immediate children of one directory as `{ name, path, type: "file"|"directory" }[]`, sorted directories first then alphabetical (case-insensitive). The UI fetches children on first expand. This scales to large repos.
- **Root confinement:** the server resolves `path.resolve(root, requested)` and rejects (HTTP 400/403) anything not equal to or inside the root, including via symlinks (check with `fs.realpath`). Alternative: string-prefix checks only — insufficient with symlinks.
- **Localhost binding:** listen on `127.0.0.1` only, default port 3000 with `--port` override; if the port is busy and none was explicitly given, try the next ports. Prints the URL on start. Alternative: bind 0.0.0.0 — exposes local files to the network, rejected.
- **CLI args:** `<cmd> [directory] [--port N] [--no-open]`. Directory defaults to `process.cwd()`. Opening the browser is best-effort; `--no-open` disables it. (Decision: implement open with a tiny `child_process` call per platform rather than a dependency.)
- **Layout:** CSS `position: fixed; top:0; left:0; bottom:0; width: ~280px` for the panel with `overflow:auto`; the canvas is the remaining area (`margin-left` equal to panel width, full height). Hidden entries: dotfiles shown, but `.git` and `node_modules` are listed (lazy loading keeps this cheap).
- **Package name:** `code-reviewer` (matches the repo), bin `code-reviewer`.

## Risks / Trade-offs

- [Local web server exposes files to any local process / malicious webpage via DNS rebinding or CSRF] → Bind to 127.0.0.1, validate the `Host` header against localhost, and send no permissive CORS headers.
- [Symlink escape from root] → Use `realpath` containment check.
- [Huge directories slow to render] → Lazy loading per directory; acceptable for baseline.
- [Default port conflicts] → Auto-fallback to next free port unless `--port` given explicitly.
