## 1. Package Setup

- [x] 1.1 Create `package.json` (name `code-reviewer`, ESM, `bin`, `files`, `engines.node >=18`)
- [x] 1.2 Add `.gitignore` (node_modules) and update README with usage (`npx`, `npm i -g`)

## 2. CLI

- [x] 2.1 Create `bin/code-reviewer.js` with shebang; parse `[directory]`, `--port`, `--no-open`
- [x] 2.2 Validate root directory (exists and is a directory) and exit non-zero on error
- [x] 2.3 Implement best-effort browser opening per platform

## 3. Server

- [x] 3.1 Create `src/server.js`: HTTP server bound to 127.0.0.1 with default port 3000 and next-port fallback (error if `--port` is explicit and busy)
- [x] 3.2 Serve static files from `public/` safely
- [x] 3.3 Reject non-loopback `Host` headers
- [x] 3.4 Implement `GET /api/tree` with sorted listing (directories first, case-insensitive)
- [x] 3.5 Enforce root confinement including symlink checks via `realpath`

## 4. Frontend

- [x] 4.1 Create `public/index.html` and `public/styles.css`: fixed full-height left panel plus empty canvas
- [x] 4.2 Create `public/app.js`: render root listing, lazy expand/collapse of directories, error indicator on failure

## 5. Verification

- [x] 5.1 Add tests (`node:test`) for tree listing/sorting and path traversal/symlink rejection
- [x] 5.2 Manually run the CLI against a sample directory and confirm layout and tree behavior
- [x] 5.3 Verify `npm pack` produces an installable package whose bin runs
