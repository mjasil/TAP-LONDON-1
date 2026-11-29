// Validate the OSM-derived batch without changing previously curated records.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.join(__dirname, '..');
const expected = { places: 530, food: 140, nightlife: 295, kids: 819, hotels: 839 };
let count = 0;
for (const section of ['places', 'food', 'shopping', 'nightlife', 'kids', 'hotels']) {
  const items = JSON.parse(fs.readFileSync(path.join(root, 'data', section + '.json'))).items;
  assert(items.length >= 1000, section + ' must have at least 1,000 seed cards');
  assert.equal(new Set(items.map(x => x.id)).size, items.length, section + ' duplicate IDs');
  const added = items.filter(x => x.catalogueBatch === 'osm-london-2026-11');
  assert.equal(added.length, expected[section] || 0);
  for (const x of added) {
    assert.match(x.sourceUrl, /^https:\/\/www\.openstreetmap\.org\/(node|way)\/\d+$/);
    assert.equal(x.sourceName, 'OpenStreetMap');
    assert.equal(x.dataLicense, 'ODbL 1.0');
    assert.equal(x.openingStatusVerified, false);
    assert(x.lat > 51.2 && x.lat < 51.8 && x.lng > -0.6 && x.lng < 0.4);
    assert(x.image.startsWith('/images/london-catalogue/'));
    assert(fs.existsSync(path.join(root, 'public', x.image)));
    assert(x.imageCredit && x.imageSourceUrl && x.imageLicenseUrl);
    assert(/CC BY|CC0|Public domain/i.test(x.imageLicense));
    assert.equal(typeof x.imageIsIllustrative, 'boolean');
    assert.equal(x.imageRightsConfirmed, true);
    assert(!('rating' in x) && !('stars' in x) && !('verifiedHalal' in x));
    if (section === 'kids') assert.equal(x.ageRange, 'Check age guidance with the venue');
    count++;
  }
  console.log(section, items.length, 'seed cards;', added.length, 'new mapped listings');
}
const download = JSON.parse(fs.readFileSync(path.join(root, 'public/open-data/osm-london-catalogue.json')));
assert.equal(download.items.length, count);
assert(download.items.every(x => !('image' in x)));
console.log(count, 'new cards validated with licensed images and downloadable source facts');
