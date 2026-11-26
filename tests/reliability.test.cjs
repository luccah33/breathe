const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { spawnSync } = require('node:child_process');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/);
assert.ok(script, 'inline application script exists');

function buildStorage({ blocked = false } = {}) {
  let warningCount = 0;
  const data = new Map();
  const status = { textContent: '', title: '', setAttribute() {} };
  const sandbox = {
    Map,
    document: { getElementById: () => status },
    localStorage: {
      getItem(key) { if (blocked) throw new Error('blocked'); return data.has(key) ? data.get(key) : null; },
      setItem(key, value) { if (blocked) throw new Error('blocked'); data.set(key, String(value)); },
      removeItem(key) { if (blocked) throw new Error('blocked'); data.delete(key); }
    }
  };
  const start = html.indexOf('  const volatileStorage = new Map();');
  const endToken = '\n\n  let settings = loadSettings();';
  const end = html.indexOf(endToken, start);
  assert.ok(start >= 0 && end > start, 'storage fallback block exists');
  vm.runInNewContext(`${html.slice(start, end)}\nglobalThis.safeStorage = safeStorage; globalThis.warningState = () => storageWarningShown;`, sandbox);
  return { storage: sandbox.safeStorage, status, warningState: sandbox.warningState, data };
}

test('inline application JavaScript parses', () => {
  const result = spawnSync(process.execPath, ['--check', '-'], { input: script[1], encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr || result.stdout);
});

test('storage wrapper persists, reads, and removes values', () => {
  const { storage, data } = buildStorage();
  assert.equal(storage.setItem('k', 'v'), true);
  assert.equal(storage.getItem('k'), 'v');
  assert.equal(storage.removeItem('k'), true);
  assert.equal(storage.getItem('k'), null);
  assert.equal(data.size, 0);
});

test('blocked storage falls back to page memory and warns once', () => {
  const { storage, status, warningState } = buildStorage({ blocked: true });
  assert.equal(storage.setItem('session', '{"ok":true}'), false);
  assert.equal(storage.getItem('session'), '{"ok":true}');
  assert.equal(storage.removeItem('session'), false);
  assert.equal(storage.getItem('session'), null);
  assert.equal(warningState(), true);
  assert.match(status.textContent, /nur temporär/);
  assert.match(status.title, /bis zum Schließen/);
});

test('phase announcements avoid second-by-second live region updates', () => {
  assert.match(html, /id="sessionAnnouncement" class="sr-only" role="status" aria-live="polite" aria-atomic="true"/);
  assert.doesNotMatch(html, /<div class="stage" aria-live="polite">/);
  assert.match(html, /announcement\.textContent = `\$\{label\}\. \$\{detail\}`/);
  assert.match(html, /speechSynthesis\.cancel\(\)/);
});

test('session startup rechecks active state after async audio and wake-lock work', () => {
  const start = html.indexOf('  async function startSession() {');
  const end = html.indexOf('\n  function startBreathCycle()', start);
  const body = html.slice(start, end);
  assert.match(body, /await ensureAudio\(\);\s*if \(!session\.active\) return;/);
  assert.match(body, /await requestWakeLock\(\);\s*if \(!session\.active\) return;/);
});

test('existing user storage keys remain stable', () => {
  for (const key of ['volmer-settings-stable-v1', 'volmer-user-defaults-stable-v1', 'volmer-briefing-session-history-v1']) {
    assert.ok(html.includes(key), `preserves ${key}`);
  }
});
