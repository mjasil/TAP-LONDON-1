const assert = require('node:assert/strict');
const { categories, categoryFor, normaliseItem } = require('../public/shopping-categories');

const cases = [
  [{ section: 'Souvenir Shops', type: 'Concept Store' }, 'Speciality Shops'],
  [{ section: 'Souvenir Shops', type: 'Vintage Clothing' }, 'Fashion & Accessories'],
  [{ section: 'Souvenir Shops', type: 'Designer department store' }, 'Department Stores'],
  [{ section: 'Souvenir Shops', type: 'Museum gifts' }, 'Gifts & Souvenirs'],
  [{ section: 'Speciality Shops', type: 'Jewellery and watches' }, 'Jewellery & Watches'],
  [{ section: 'Speciality Shops', type: 'Hair and beauty services' }, 'Beauty & Grooming'],
  [{ section: 'Markets', type: 'Fashion Market' }, 'Markets'],
  [{ section: 'Shopping Areas', type: 'Independent boutiques' }, 'Shopping Areas'],
  [{ type: 'Tea and teaware' }, 'Food & Drink Shops'],
  [{ type: 'Books and stationery' }, 'Books, Art & Music'],
  [{ type: 'Audio equipment' }, 'Technology'],
  [{ type: 'Home and interiors' }, 'Home & Interiors'],
  [{ name: 'Fashion market gift beauty', type: 'Unknown retail' }, 'Speciality Shops'],
  [{ type: 'Fashion', shoppingCategory: 'Gifts & Souvenirs' }, 'Gifts & Souvenirs'],
  [{ type: 'Fashion', shoppingCategory: 'Outdated choice' }, 'Fashion & Accessories'],
];
for (const [item, expected] of cases) assert.equal(categoryFor(item), expected);
const item = { id: 'example', section: 'Speciality Shops', type: 'Fashion', image: '/photo.jpg', description: 'Keep this text' };
const result = normaliseItem(item);
assert.equal(item.category, undefined, 'Read-time classification must not mutate source records');
assert.equal(result.image, item.image);
assert.equal(result.description, item.description);
assert.deepEqual(normaliseItem(result), result, 'Classification must be stable across reads');
const seed = require('../data/shopping.json').items;
assert.equal(new Set(categories).size, categories.length);
for (const row of seed) {
  assert(categories.includes(categoryFor(row)), `Missing visible group for ${row.id}`);
  assert.equal(categoryFor(normaliseItem(row)), categoryFor(row));
}
console.log(`${cases.length} category cases passed; all ${seed.length} seed records have a stable visible group`);
