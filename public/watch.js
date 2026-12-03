// Live change notifications: one EventSource carries "file changed" events from the server, and the set of open
// paths is pushed to the server whenever it changes (the server keeps one watcher per distinct path).
const client = (crypto.randomUUID?.() ?? String(Math.random()).slice(2)) + '';
let getPaths = () => [];
let timer = 0;
let opened = false;

async function push() {
  try {
    await fetch('/api/watch', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ client, paths: [...new Set(getPaths())] }),
    });
  } catch {
    // the stream's reconnect resends the set
  }
}

// Call whenever windows are opened or closed.
export function syncWatch() {
  clearTimeout(timer);
  timer = setTimeout(push, 50);
}

// `paths()` lists open file paths; `onChange(path)` fires for a changed file; `onReconnect()` after the stream
// drops and comes back (changes may have been missed).
export function initWatch({ paths, onChange, onReconnect }) {
  getPaths = paths;
  if (typeof EventSource === 'undefined') return;
  const es = new EventSource('/api/watch?client=' + encodeURIComponent(client));
  es.addEventListener('open', () => {
    clearTimeout(timer);
    push();
    if (opened) onReconnect();
    opened = true;
  });
  es.addEventListener('change', (e) => {
    try {
      onChange(JSON.parse(e.data));
    } catch {
      // ignore malformed events
    }
  });
}
