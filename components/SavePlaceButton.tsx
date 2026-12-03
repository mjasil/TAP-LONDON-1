'use client';
import { useEffect,useState } from 'react';
import { Heart } from 'lucide-react';
import { readSavedPlaces,toggleSavedPlace,type SavedPlace,type SaveFeedback } from '@/lib/savedPlaces';

export default function SavePlaceButton({ place,remove=false }: { place: SavedPlace; remove?: boolean }) {
  const [saved,setSaved]=useState(false);
  const [pulse,setPulse]=useState(0);
  useEffect(() => {
    const refresh=() => setSaved(readSavedPlaces().some(item => item.key===place.key));
    const feedback=(event: Event) => { const detail=(event as CustomEvent<SaveFeedback>).detail;if (detail.key===place.key && detail.saved && !detail.error) setPulse(n=>n+1); };
    refresh();window.addEventListener('tap-saved-places',refresh);window.addEventListener('tap-save-feedback',feedback);
    return () => {window.removeEventListener('tap-saved-places',refresh);window.removeEventListener('tap-save-feedback',feedback);};
  },[place.key]);
  return <button type="button" className="tap-save-place" aria-pressed={saved} aria-label={`${saved ? 'Remove' : 'Save'} ${place.name}${saved ? ' from saved places' : ''}`} onClick={() => toggleSavedPlace(place)}>
    <Heart key={pulse} className={pulse ? 'tap-save-heart tap-save-heart-pulse' : 'tap-save-heart'} size={17} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
    {remove ? 'Remove' : saved ? 'Saved' : 'Save place'}
  </button>;
}
