const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { categoriesFor } = require('../public/directory-categories');
const { directoryKeys } = require('./directory-keys');
const freeMuseum = { name: 'Test Museum', category: 'Museums & Galleries', entryFee: 'Free admission', tags: ['browse:Photo Spots'] };
assert.deepEqual(categoriesFor(freeMuseum, 'places'), ['Museums & Galleries', 'Photo Spots', 'Free Things']);
assert(!categoriesFor({ category: 'Museums & Galleries', entryFee: 'Free trial, tickets from £20' }, 'places').includes('Free Things'));
assert.deepEqual(categoriesFor({ category: 'Parks & Playgrounds' }, 'kids'), ['Parks']);
assert(categoriesFor({ category: 'Restaurants', halal: true }, 'food').includes('Halal Food'));
assert(categoriesFor({ category: '5-Star', tags: ['browse:Boutique'] }, 'hotels').includes('5-star'));
const original = JSON.stringify(freeMuseum);
const keys = directoryKeys(freeMuseum, 'places');
for (const key of ['c:free things', 'cq:free things:test', 'cf:free things:free', 'cfq:free things:free:test']) assert(keys.includes(key), key);
assert.equal(JSON.stringify(freeMuseum), original);
assert.equal(new Set(keys).size, keys.length);
// Saving an existing card in admin must retain all overlapping browse indexes.
const adminPath = path.join(__dirname, '../../shopping-admin/index.html');
if (fs.existsSync(adminPath)) {
const admin = fs.readFileSync(adminPath, 'utf8');
const indexCode = admin.slice(admin.indexOf('function normalize(value)'), admin.indexOf('\n\nasync function saveItem()'));
const context = vm.createContext({ categoriesFor });
vm.runInContext(indexCode, context);
assert.equal(JSON.stringify(context.directoryKeys(freeMuseum, 'places')), JSON.stringify(keys));
assert(admin.includes('directoryKeys({ ...existing, ...data }, currentSection)'));
assert(admin.includes('!configured.includes(value)'));
}
// Supplemental cards must have stable IDs, usable local photos, credit, source,
// and real coordinates when provided. The batch cannot replace original IDs.
let additions = 0;
for (const file of fs.readdirSync(path.join(__dirname, '../data/supplements'))) {
 const section = file.replace(/-2026-12.json$/, '');
 const seed = JSON.parse(fs.readFileSync(path.join(__dirname, '../data', `${section}.json`)));
 const base = seed.items || seed.venues || (Array.isArray(seed) ? seed : []);
 const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
 const ids = new Set(base.map((x, i) => x.id || slug(x.name || `item-${i}`)));
 const batch = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/supplements', file))).items;
 for (const row of batch) {
  assert(!ids.has(row.id), `${section}: duplicate ${row.id}`); ids.add(row.id);
  assert(row.name && row.category && /^https:\/\//.test(row.sourceUrl), row.id);
  assert(row.imageCredit && row.imageLicense && row.imageLicenseUrl && row.imageSourceUrl && row.imageRightsConfirmed, `photo licence ${row.id}`);
  assert(row.image.startsWith('/') && fs.existsSync(path.join(__dirname, '../public', row.image)), `photo missing ${row.id}`);
  if (row.latitude != null) assert(row.latitude > 51.28 && row.latitude < 51.70 && row.longitude > -0.55 && row.longitude < 0.35, `London coordinates ${row.id}`);
  assert(row.verifiedHalal !== true && row.partnerConfirmed !== true, `unverified claim ${row.id}`);
  if (row.productionEndDate) assert(row.productionEndDate >= '2026-12-03', `expired production ${row.id}`);
  additions++;
 }
}
console.log(`Directory category, search/filter index, admin compatibility and ${additions} sourced cards passed.`);
