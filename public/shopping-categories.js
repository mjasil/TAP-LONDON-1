/* Shared by the public directory and admin. Only existing retail types are used. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.TapShoppingCategories = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const categories = [
    'Fashion & Accessories', 'Beauty & Grooming', 'Jewellery & Watches',
    'Home & Interiors', 'Books, Art & Music', 'Food & Drink Shops',
    'Gifts & Souvenirs', 'Technology', 'Department Stores',
    'Shopping Areas', 'Shopping Centres', 'Markets', 'Speciality Shops',
  ];
  const legacy = new Set(['Speciality Shops', 'Souvenir Shops', 'Shopping Areas', 'Shopping Centres', 'Markets']);
  function categoryFor(item) {
    // An editor's explicit choice always wins over automatic classification.
    if (categories.includes(item.shoppingCategory)) return item.shoppingCategory;
    const values = [item.section, item.category].filter(Boolean);
    const selected = values.find(value => categories.includes(value) && !legacy.has(value));
    if (selected) return selected;
    if (values.includes('Shopping Areas')) return 'Shopping Areas';
    if (values.includes('Shopping Centres')) return 'Shopping Centres';
    if (values.includes('Markets')) return 'Markets';
    const type = String(item.type || '').toLowerCase();
    if (/department store/.test(type)) return 'Department Stores';
    if (/shopping centre/.test(type)) return 'Shopping Centres';
    if (/market/.test(type)) return 'Markets';
    if (/jewellery|jewelry|watches/.test(type)) return 'Jewellery & Watches';
    if (/beauty|fragrance|grooming|hair|nail salon|tattoo/.test(type)) return 'Beauty & Grooming';
    if (/book|stationery|record|art|gallery|picture framing|film/.test(type)) return 'Books, Art & Music';
    if (/technology|camera|audio equipment/.test(type)) return 'Technology';
    if (/food|drink|grocer|cheesemonger|chocolate|tea|coffee/.test(type)) return 'Food & Drink Shops';
    if (/home|interior|antique|textile|tapestr/.test(type)) return 'Home & Interiors';
    if (/fashion|clothing|footwear|eyewear|accessor|bags|leather|tailor|menswear|designer|knitwear|sports and outdoor/.test(type)) return 'Fashion & Accessories';
    if (/gift|souvenir|craft|toy|collectable|collectible|trading cards|children and/.test(type)) return 'Gifts & Souvenirs';
    if (values.includes('Souvenir Shops') && !type) return 'Gifts & Souvenirs';
    return 'Speciality Shops';
  }
  function normaliseItem(item) {
    return Object.assign({}, item, { category: categoryFor(item) });
  }
  return { categories, categoryFor, normaliseItem };
});
