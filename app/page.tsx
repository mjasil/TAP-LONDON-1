import HomePageClient from '@/components/HomePageClient';
import './home.css';
import placesData from '@/data/places.json';
import savedPlaces from '@/public/catalogue/places.json';

const FEATURED_IDS = ['tower-of-london', 'british-museum', 'covent-garden', 'london-eye', 'hyde-park', 'natural-history-museum'];
const FEATURED_NOTES: Record<string, { description: string; entryFee: string }> = {
  'tower-of-london': { description: 'Crown Jewels, royal stories and a walk through London’s history.', entryFee: 'Ticketed entry' },
  'british-museum': { description: 'Explore the Great Court and collections from across the world.', entryFee: 'Free general admission' },
  'covent-garden': { description: 'Market stalls, street performances and a pause in the piazza.', entryFee: 'Free to explore' },
  'london-eye': { description: 'See the Thames and Westminster from above the South Bank.', entryFee: 'Ticketed entry' },
  'hyde-park': { description: 'Follow the Serpentine for a quieter hour in the city.', entryFee: 'Free to explore' },
  'natural-history-museum': { description: 'Dinosaurs, a blue whale and the natural world in South Kensington.', entryFee: 'Free general admission' },
};
const featuredPlaces = FEATURED_IDS.flatMap(id => {
  const place = placesData.items.find(item => item.id === id);
  const saved = savedPlaces.find(item => item.id === id);
  return place ? [{ id: place.id, name: place.name, area: place.area, image: saved?.image || place.image, ...FEATURED_NOTES[id] }] : [];
});

const DEFAULT_HERO = 'https://images.pexels.com/photos/672532/pexels-photo-672532.jpeg?auto=compress&cs=tinysrgb&w=1920';
const HERO_DOCUMENT = 'https://firestore.googleapis.com/v1/projects/tap-london/databases/(default)/documents/siteImages/hero';

// The server renders the same hero URL that the browser loads, so hydration
// cannot briefly show a hardcoded image before the saved image arrives.
export const revalidate = 30;

async function getHeroImage(): Promise<string> {
  try {
    const response = await fetch(HERO_DOCUMENT, { next: { revalidate: 30 } });
    if (!response.ok) return DEFAULT_HERO;

    const document = await response.json();
    const url = document.fields?.url?.stringValue;
    if (typeof url === 'string' && /^https?:\/\//.test(url)) return url;
  } catch {
    // Keep the site usable if Firestore is temporarily unavailable.
  }
  return DEFAULT_HERO;
}

export default async function HomePage() {
  return <HomePageClient heroImage={await getHeroImage()} featuredPlaces={featuredPlaces} />;
}
