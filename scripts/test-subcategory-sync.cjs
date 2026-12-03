const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const realRequire = require;
const seed = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/food.json'))).items;
const id = seed[0].id;
const deleted = seed[1].id;
const saved = { ...seed[0], image: '/editor-photo.webp', description: 'Editor description', category: 'Editor category', latitude: 51.51, longitude: -0.13, tags: ['editor-tag', 'browse:Tea & Chai'] };
const custom = { id: 'editor-only-card', name: 'Editor-only place', category: 'Restaurants', tags: ['browse:Tea & Chai'] };
const writes = new Map();
const document = key => ({ id: key, set: async value => writes.set(key, value) });
const db = {
 collection: name => ({
  get: async () => ({ docs: [{ id, data: () => saved }, { id: custom.id, data: () => custom }] }),
  where: () => ({ get: async () => ({ docs: [{ data: () => ({ itemId: deleted }) }] }) }),
  doc: document,
 }),
 batch: () => ({ set: (ref, value) => writes.set(ref.id, value), commit: async () => {} }),
};
const context = vm.createContext({
 require: name => name === 'firebase-admin' ? { initializeApp() {}, credential: { cert() {} }, firestore: () => db } : name.startsWith('.') ? realRequire(path.resolve(__dirname, name)) : realRequire(name),
 __dirname, Buffer, process: { env: { FIREBASE_SERVICE_ACCOUNT_KEY: '{}' } }, console,
});
const source = fs.readFileSync(path.join(__dirname, 'sync-firestore.js'), 'utf8').replace(/main\(\)\.catch[\s\S]*$/, 'globalThis.runSection = syncSection;');
vm.runInContext(source, context);
(async () => {
 await context.runSection('food');
 const patch = writes.get(id);
 assert(!('image' in patch) && !('description' in patch), 'Editor photo/text overwritten');
 assert(!('latitude' in patch) && !('longitude' in patch), 'Editor coordinates overwritten');
 assert(!patch.category || patch.category === saved.category, 'Editor category overwritten');
 assert(!patch.tags || patch.tags.includes('editor-tag'), 'Editor tags dropped');
 assert(!writes.has(deleted), 'Deleted seed was restored');
 assert(writes.get(custom.id).directoryKeys.includes('c:tea chai'), 'Admin-created card was not indexed');
 assert(!('name' in writes.get(custom.id)), 'Admin-created text was rewritten');
 await context.runSection('muslim');
 assert([...writes.values()].filter(value => value.catalogueBatch === 'london-subcategories-2026-12' && value.category === 'Mosques').length >= 90, 'Original duplicate seeds blocked the Muslim supplement');
 console.log('Sync preserves editor fields, deletion tombstones and overlapping categories; admin-created cards are indexed.');
})().catch(error => { console.error(error); process.exitCode = 1; });
