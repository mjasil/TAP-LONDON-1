export type LoadingArtwork = 'city' | 'table' | 'bag' | 'sound' | 'key' | 'wheel' | 'leaf' | 'stage' | 'journey' | 'book' | 'ball' | 'help';
export type LoadingTheme = {
  key: string; label: string; title: string; description: string;
  artwork: LoadingArtwork; template: 'map' | 'postcard' | 'ticket' | 'night';
  background: string; ink: string; accent: string; muted: string;
};

const theme = (key: string, label: string, title: string, description: string, artwork: LoadingArtwork,
  template: LoadingTheme['template'], background: string, ink: string, accent: string, muted: string): LoadingTheme =>
  ({ key, label, title, description, artwork, template, background, ink, accent, muted });

export const LOADING_THEMES: Record<string, LoadingTheme> = {
  places: theme('places', 'Places to explore', 'A little more London awaits.', 'Landmarks, museums and streets worth a wander.', 'city', 'map', '#191d30', '#faf8f1', '#e1c58b', '#c3c6d1'),
  food: theme('food', 'Food & drink', 'Finding your next London table.', 'From a morning chai to a long lunch.', 'table', 'postcard', '#faf1e5', '#40281f', '#a4472e', '#70574a'),
  shopping: theme('shopping', 'Shopping', 'A few good finds, coming up.', 'Independent shops, London markets and favourite streets.', 'bag', 'ticket', '#f5f2eb', '#262630', '#79582b', '#66606b'),
  nightlife: theme('nightlife', 'After dark', 'London is just warming up.', 'Pubs, late-night spots and live music.', 'sound', 'night', '#211831', '#f8f2ff', '#d8b3f3', '#ccc0d7'),
  hotels: theme('hotels', 'Hotels', 'Find your place in the city.', 'London stays, from a short break to a longer visit.', 'key', 'postcard', '#173537', '#f2f8f5', '#d9c087', '#bfd1cc'),
  kids: theme('kids', 'Kids & family', 'Big plans for little explorers.', 'Museums, play and family days out.', 'wheel', 'postcard', '#edf5f8', '#253b4c', '#a65328', '#536d7d'),
  'hidden-gems': theme('hidden-gems', 'Hidden gems', 'Taking the quieter turning.', 'Small discoveries beyond the familiar sights.', 'city', 'map', '#233b32', '#f4f6ed', '#d4cf9e', '#c0cfc4'),
  parks: theme('parks', 'Parks & outdoors', 'A little breathing space.', 'Green corners and walks across London.', 'leaf', 'postcard', '#edf2e8', '#2b4433', '#55763a', '#5e705d'),
  theatre: theme('theatre', 'Theatre', 'Before the curtain rises.', 'Stages, shows and a night in the West End.', 'stage', 'ticket', '#392332', '#fcf3f5', '#e6bf8e', '#d8bfcc'),
  music: theme('music', 'Music', 'Finding the next live set.', 'Small stages, concert halls and London sounds.', 'sound', 'night', '#182c3c', '#f3f7fa', '#9ed5df', '#bdcdd9'),
  events: theme('events', 'What’s on', 'Making room in your diary.', 'See what’s happening around the city.', 'stage', 'ticket', '#f7ede6', '#432b32', '#a64c39', '#755a63'),
  offers: theme('offers', 'Offers', 'Looking out for a good find.', 'Available deals from across London.', 'bag', 'ticket', '#f6f0df', '#3d341f', '#816122', '#6e644a'),
  sports: theme('sports', 'Sports', 'Getting closer to the action.', 'London teams, matches and sporting venues.', 'ball', 'map', '#1c382d', '#f1f7ee', '#c6d999', '#bacdbf'),
  universities: theme('universities', 'Universities & colleges', 'A new chapter in London.', 'Explore campuses and places to study.', 'book', 'postcard', '#f0eee7', '#2c3542', '#685538', '#606875'),
  muslim: theme('muslim', 'Muslim guide', 'Making your visit a little easier.', 'Mosques, prayer spaces and halal food.', 'city', 'map', '#1d3c39', '#f3f7ef', '#d8c58d', '#bfd0c8'),
  transport: theme('transport', 'Transport', 'Your next connection.', 'Find your way across London.', 'journey', 'map', '#eaf0f5', '#263a52', '#315c98', '#586d83'),
  daytrips: theme('daytrips', 'Day trips', 'A day a little further afield.', 'Discover somewhere new beyond the city.', 'journey', 'postcard', '#eef2ec', '#2e443a', '#876031', '#607064'),
  areas: theme('areas', 'London areas', 'Getting to know the neighbourhood.', 'Explore London, one area at a time.', 'city', 'map', '#edf1f3', '#2c3e48', '#536d80', '#526671'),
  budget: theme('budget', 'London on a budget', 'More London, within your budget.', 'Free sights and affordable stops.', 'bag', 'ticket', '#f4f0e4', '#39372b', '#78672e', '#6c6753'),
  guides: theme('guides', 'London guides', 'A little local knowledge.', 'Useful ideas for your time in London.', 'book', 'postcard', '#f4efe8', '#423a33', '#846042', '#75685e'),
  trending: theme('trending', 'Discover London', 'See what catches your eye.', 'Places and ideas for your next city day.', 'city', 'night', '#242a3c', '#f5f5fa', '#c8c3ee', '#c4c7d7'),
  services: theme('services', 'Useful services', 'The practical side of your visit.', 'Find useful services around London.', 'book', 'postcard', '#edf2f4', '#293d49', '#446d7c', '#526773'),
  emergency: theme('emergency', 'Useful help', 'Opening useful information.', 'Emergency contacts and practical advice.', 'help', 'postcard', '#f8f0ec', '#4d2d28', '#a03c31', '#79584f'),
  search: theme('search', 'Search London', 'Finding your next stop.', 'Matching places, areas and interests.', 'city', 'map', '#1c2334', '#f5f6fa', '#d9c28c', '#c1c8d6'),
  saved: theme('saved', 'Saved places', 'Your London, kept together.', 'The places you’ve saved for another look.', 'book', 'postcard', '#f3f0e9', '#343b43', '#7d6440', '#666d75'),
  'trip-builder': theme('trip-builder', 'Plan your day', 'Putting your London day together.', 'A plan around your time, interests and budget.', 'journey', 'map', '#1a2634', '#f8f6ef', '#e0c68e', '#c0cad3'),
};

const aliases: Record<string, string> = { hiddenGems: 'hidden-gems', brands: 'shopping' };
export function loadingThemeForPath(path = ''): LoadingTheme {
  const section = path.split(/[?#]/)[0].split('/').filter(Boolean)[0] || 'places';
  return LOADING_THEMES[aliases[section] || section] || LOADING_THEMES.places;
}
