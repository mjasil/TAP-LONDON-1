// Saved public catalogue, used only while the live service is unavailable.
import nightlife from '@/public/catalogue/nightlife.json';
import places from '@/public/catalogue/places.json';
import food from '@/public/catalogue/food.json';
import shopping from '@/public/catalogue/shopping.json';
import muslim from '@/public/catalogue/muslim.json';
import hiddenGems from '@/public/catalogue/hiddenGems.json';
import hotels from '@/public/catalogue/hotels.json';
import kids from '@/public/catalogue/kids.json';
import music from '@/public/catalogue/music.json';
import theatre from '@/public/catalogue/theatre.json';
import universities from '@/public/catalogue/universities.json';
import trending from '@/public/catalogue/trending.json';
import daytrips from '@/public/catalogue/daytrips.json';
import events from '@/public/catalogue/events.json';
import guides from '@/public/catalogue/guides.json';
import offers from '@/public/catalogue/offers.json';
import sports from '@/public/catalogue/sports.json';

import emergency from '@/public/catalogue/emergency.json';

const catalogues: Record<string, any[]> = { emergency, nightlife, places, food, shopping, muslim, hiddenGems, hotels, kids, music, theatre, universities, trending, daytrips, events, guides, offers, sports };
export function savedCatalogue(section: string): any[] { return catalogues[section] || []; }
