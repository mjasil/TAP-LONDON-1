import { savedCatalogue } from './catalogueFallback';
import { categoriesFor } from '@/public/directory-categories';
import { normaliseItem as normaliseShoppingItem } from '@/public/shopping-categories';

const normalize = (value: any) => String(value || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');

export function savedDirectoryPage(section: string, { category = 'All', search = '', filter = '', cursor = '', pageSize = 24 }: { category?: string; search?: string; filter?: string; cursor?: string; pageSize?: number } = {}) {
  const query = normalize(search).slice(0, 30);
  if (filter && !['free', 'halal', 'cheap', 'rooftop', 'open-late', 'indoor', 'outdoor'].includes(filter)) return { items: [], total: 0, nextCursor: null };
  const validCursor = /^[a-z0-9][a-z0-9_-]{0,100}$/i.test(cursor) ? cursor : '';
  const selected = savedCatalogue(section).filter(item => {
    const groups = categoriesFor(item, section);
    if (category !== 'All' && !groups.includes(category)) return false;
    if (filter === 'free' && !(item.priceType === 'Free' || /^free(?:\s|$)/i.test(item.entryFee || '')) ) return false;
    if (filter === 'free' && /£\s?\d|paid|charges?|tickets? from|exhibition adult/i.test(item.entryFee || '')) return false;
    if (filter === 'halal' && !(item.halal || item.verifiedHalal || (item.tags || []).includes('halal'))) return false;
    if (filter === 'cheap' && !(item.priceRange === '£' || (item.tags || []).includes('cheap-eats'))) return false;
    if (filter === 'rooftop' && !groups.includes('Rooftop Bars')) return false;
    if (filter === 'open-late' && !(item.openLate || /2[2-3]:00|midnight|late|24 hour/i.test(item.openingHours || ''))) return false;
    if (filter === 'indoor' && !/museum|aquarium|indoor/i.test(item.category || '')) return false;
    if (filter === 'outdoor' && !/park|zoo|garden|outdoor/i.test(item.category || '')) return false;
    if (query.length >= 2) {
      const phrases = [item.name, ...groups, item.area, item.location, item.category, item.cuisine, item.type].map(normalize).filter(Boolean);
      if (!phrases.some(phrase => phrase.startsWith(query) || phrase.split(' ').some(word => word.startsWith(query)))) return false;
    }
    return true;
  }).sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  const remaining = validCursor ? selected.filter(item => item.id > validCursor) : selected;
  const items = remaining.slice(0, pageSize).map(item => section === 'shopping' ? normaliseShoppingItem(item) : item);
  return { items, total: selected.length, nextCursor: remaining.length > pageSize ? items.at(-1)?.id || null : null };
}
