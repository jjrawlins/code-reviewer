import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { listDirectory, startServer } from '../src/server.js';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cr-'));
const root = path.join(tmp, 'root');
fs.mkdirSync(path.join(root, 'src'), { recursive: true });
fs.mkdirSync(path.join(root, 'Beta'));
fs.writeFileSync(path.join(root, 'a.txt'), '');
fs.writeFileSync(path.join(root, 'src', 'x.js'), '');
fs.mkdirSync(path.join(tmp, 'outside'));
fs.symlinkSync(path.join(tmp, 'outside'), path.join(root, 'link'));

test('lists root with directories first, case-insensitive', async () => {
  const list = await listDirectory(root, '');
  assert.deepEqual(list.map((e) => e.name), ['Beta', 'src', 'a.txt']);
});

test('lists subdirectory with root-relative paths', async () => {
  assert.deepEqual(await listDirectory(root, 'src'), [{ name: 'x.js', path: 'src/x.js', type: 'file' }]);
});

test('rejects traversal and symlink escape', async () => {
  await assert.rejects(listDirectory(root, '../..'), { status: 403 });
  await assert.rejects(listDirectory(root, 'link'), { status: 403 });
});

test('http: api, host check, port fallback', async () => {
  const a = await startServer({ root, port: 0 });
  const r = await fetch(`${a.url}/api/tree`);
  assert.equal(r.status, 200);
  assert.equal((await fetch(`${a.url}/api/tree?path=..%2F..`)).status, 403);
  assert.equal((await fetch(`${a.url}/`)).status, 200);
  const b = await startServer({ root, port: a.port });
  assert.notEqual(b.port, a.port);
  await assert.rejects(startServer({ root, port: a.port, explicitPort: true }), { code: 'EADDRINUSE' });
  a.server.close(); b.server.close();
});
