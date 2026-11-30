const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const compiled = ts.transpileModule(fs.readFileSync('lib/welcome.ts', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const moduleScope = { exports: {} };
vm.runInNewContext(compiled, moduleScope);
const { welcomeBootstrap, WELCOME_TIMEOUT_MS } = moduleScope.exports;
function boot({ seen = false, path = '/', blocked = false } = {}) {
  const attrs = new Map();
  const storage = new Map(seen ? [['tap-welcome-seen', '1']] : []);
  const events = new Map();
  const timers = [];
  const inert = { attrs: new Set(['inert', 'data-tap-welcome-inert']), removeAttribute(name) { this.attrs.delete(name); } };
  const window = {
    addEventListener(name, handler) { events.set(name, handler); },
    dispatchEvent(event) { events.get(event.type)?.(); },
    setTimeout(handler, delay) { timers.push({ handler, delay }); },
  };
  vm.runInNewContext(welcomeBootstrap, {
    location: { pathname: path }, window,
    Event: class { constructor(type) { this.type = type; } },
    sessionStorage: { getItem(key) { if (blocked) throw Error('Storage blocked'); return storage.get(key); }, setItem(key, value) { storage.set(key, value); } },
    document: { documentElement: { setAttribute: (k,v) => attrs.set(k,v), removeAttribute: k => attrs.delete(k) }, querySelectorAll: () => [inert] },
  });
  return { attrs, storage, timers, inert, fire: name => events.get(name)?.() };
}
const first = boot();
assert.equal(first.attrs.get('data-tap-welcome'), 'loading');
assert.equal(first.storage.get('tap-welcome-seen'), '1');
assert.equal(first.timers[0].delay, WELCOME_TIMEOUT_MS);
assert(WELCOME_TIMEOUT_MS <= 2200);
first.timers[0].handler();
assert.equal(first.attrs.has('data-tap-welcome'), false, 'Deadline must release even if React never hydrates');
assert.equal(first.inert.attrs.size, 0, 'Deadline must unlock page content');
const skip = boot(); skip.fire('tap-welcome-dismiss'); assert.equal(skip.attrs.size, 0);
const back = boot(); back.fire('pagehide'); assert.equal(back.attrs.size, 0, 'Back/forward cache must not retain the loader');
assert.equal(boot({ seen: true }).timers.length, 0, 'Repeat visits do not wait');
assert.equal(boot({ path: '/admin' }).timers.length, 0, 'Admin bypasses the welcome');
assert.equal(boot({ blocked: true }).attrs.size, 0, 'Unavailable storage must not block access');
console.log('7 welcome lifecycle checks passed');
