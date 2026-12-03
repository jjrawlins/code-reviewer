import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';

const DEBOUNCE_MS = 50;
const MAX_PATHS = 500;

function isInside(parent, child) {
  const rel = path.relative(parent, child);
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

// Shares one fs watcher per real file path between all subscribed clients. The file's parent directory is watched
// (filtered by name) so replace-by-rename saves, deletions and re-creations are all noticed.
export function createWatchHub(root) {
  const clients = new Map(); // id -> { send(relPath), subs: Map(realPath -> relPath) }
  const watchers = new Map(); // realPath -> { fsw, clients: Set(id), timer }

  async function resolve(rel) {
    if (typeof rel !== 'string' || rel === '') return null;
    const realRoot = await fsp.realpath(root);
    const target = path.resolve(realRoot, rel);
    if (!isInside(realRoot, target)) return null;
    let real;
    try {
      real = await fsp.realpath(target);
    } catch {
      // Missing file: confine through its parent directory so it can be watched until it appears.
      try {
        real = path.join(await fsp.realpath(path.dirname(target)), path.basename(target));
      } catch {
        return null;
      }
    }
    return isInside(realRoot, real) && real !== realRoot ? real : null;
  }

  function open(real) {
    const entry = { fsw: null, clients: new Set(), timer: null };
    const name = path.basename(real);
    try {
      entry.fsw = fs.watch(path.dirname(real), (_type, file) => {
        if (file && file.toString() !== name) return;
        clearTimeout(entry.timer);
        entry.timer = setTimeout(() => {
          for (const id of entry.clients) {
            const c = clients.get(id);
            const rel = c?.subs.get(real);
            if (rel !== undefined) c.send(rel);
          }
        }, DEBOUNCE_MS);
      });
      entry.fsw.on('error', () => {}); // directory removed etc.: the window just stops updating
    } catch {
      // cannot watch (e.g. inotify limit): degrade to a static window
    }
    watchers.set(real, entry);
    return entry;
  }

  function release(real, id) {
    const entry = watchers.get(real);
    if (!entry) return;
    entry.clients.delete(id);
    if (entry.clients.size === 0) {
      clearTimeout(entry.timer);
      entry.fsw?.close();
      watchers.delete(real);
    }
  }

  return {
    connect(id, send) {
      this.disconnect(id);
      clients.set(id, { send, subs: new Map() });
    },
    disconnect(id) {
      const c = clients.get(id);
      if (!c) return;
      clients.delete(id);
      for (const real of c.subs.keys()) release(real, id);
    },
    has: (id) => clients.has(id),
    // Replaces the client's watched set. Paths outside the root are ignored.
    async setPaths(id, rels) {
      if (!clients.has(id)) return false;
      const next = new Map();
      for (const rel of rels.slice(0, MAX_PATHS)) {
        const real = await resolve(rel);
        if (real) next.set(real, rel);
      }
      const c = clients.get(id);
      if (!c) return false; // disconnected while resolving
      for (const real of c.subs.keys()) if (!next.has(real)) release(real, id);
      for (const real of next.keys()) (watchers.get(real) ?? open(real)).clients.add(id);
      c.subs = next;
      return true;
    },
    watcherCount: () => watchers.size,
    closeAll() {
      for (const id of [...clients.keys()]) this.disconnect(id);
    },
  };
}
