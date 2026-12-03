export type SavedPlace = { key: string; name: string; area?: string; href: string };
export type SaveFeedback = { key: string; name: string; saved: boolean; error?: string };
const STORAGE_KEY = 'tap_saved_places';

export function readSavedPlaces(): SavedPlace[] {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(value) ? value.filter(p => typeof p?.href === 'string' && typeof p?.name === 'string').slice(0, 200) : [];
  } catch { return []; }
}

export function toggleSavedPlace(place: SavedPlace): SavedPlace[] {
  const previous = readSavedPlaces();
  const saved = !previous.some(p => p.key === place.key);
  const notify = (error?: string) => window.dispatchEvent(new CustomEvent<SaveFeedback>('tap-save-feedback', { detail: { key:place.key,name:place.name,saved,error } }));
  if (saved && previous.length >= 200) { notify('Your saved list is full. Remove a place before adding another.'); return previous; }
  const next = saved ? [...previous,place] : previous.filter(p => p.key !== place.key);
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); }
  catch { notify('Couldn’t save changes on this device. Please check your browser storage settings.'); return previous; }
  window.dispatchEvent(new Event('tap-saved-places'));
  notify();
  return next;
}
