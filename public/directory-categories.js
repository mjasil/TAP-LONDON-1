/* Browse groups can overlap without duplicating a venue. Shared with admin. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./shopping-categories'));
  else root.TapDirectoryCategories = factory(root.TapShoppingCategories);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (shopping) {
  const aliases = {
    kids: { 'Parks & Playgrounds': 'Parks', 'Clubs & Classes': 'Activities' },
    places: { Theatres: 'Top Attractions' },
    hotels: { '5-Star': '5-star', '4-Star': '4-star', '3-Star': '3-star', 'Midrange': 'Mid-range', 'Aparthotel': 'Apart-hotel' },
  };
  function categoriesFor(item, section) {
    const raw = section === 'shopping' ? shopping.categoryFor(item) : (item.category || item.section || '');
    const primary = (aliases[section] || {})[raw] || raw;
    const groups = primary ? [primary] : [];
    for (const tag of Array.isArray(item.tags) ? item.tags : []) {
      if (typeof tag === 'string' && tag.startsWith('browse:') && tag.length < 80) groups.push(tag.slice(7));
    }
    if (section === 'food' && (item.halal === true || item.verifiedHalal === true || (item.tags || []).includes('halal'))) groups.push('Halal Food');
    if (section === 'muslim' && primary === 'Mosques') groups.push('Islamic Sites');
    if (section === 'hotels') {
      const amenities = Array.isArray(item.amenities) ? item.amenities : [];
      if (amenities.some(a => /\bspa\b/i.test(a))) groups.push('Spa');
      if (item.familyFriendly === true || amenities.some(a => /family/i.test(a))) groups.push('Family');
    }
    if (section === 'places') {
      const fee = String(item.entryFee || '');
      if ((item.priceType === 'Free' || /^free(?:\s|$)/i.test(fee)) && !/£\s?\d|paid|charges?|tickets? from|exhibition adult/i.test(fee)) groups.push('Free Things');
    }
    return Array.from(new Set(groups.filter(Boolean)));
  }
  return { categoriesFor };
});
