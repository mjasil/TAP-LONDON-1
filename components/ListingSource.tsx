import { safeExternalUrl } from '@/lib/nightlifeListing';

type ListingSourceProps = {
  item: {
    sourceName?: string;
    sourceUrl?: string;
    wikidataUrl?: string;
    osmUrl?: string;
    openingStatusVerified?: boolean;
  };
};

export default function ListingSource({ item }: ListingSourceProps) {
  if (item.sourceName === 'OpenStreetMap') {
    return (
      <p className="mt-4 text-xs leading-6 text-ink/60 dark:text-cream/65">
        Mapped venue: <a href={safeExternalUrl(item.osmUrl || item.sourceUrl) || 'https://www.openstreetmap.org/'} target="_blank" rel="noopener noreferrer" className="underline">OpenStreetMap contributors</a>{' '}
        (<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="underline">ODbL</a>).
        {' '}Current operation, hours and facilities are unverified; check with the venue before visiting.
      </p>
    );
  }
  if (item.sourceName === 'Official venue website') {
    const source = safeExternalUrl(item.sourceUrl);
    if (!source) return null;
    const coordinates = safeExternalUrl(item.wikidataUrl);
    return (
      <p className="mt-4 text-xs leading-6 text-ink/60 dark:text-cream/65">
        Venue information: <a href={source} target="_blank" rel="noopener noreferrer" className="underline">Official website ↗</a>.
        {coordinates && <> Map coordinates: <a href={coordinates} target="_blank" rel="noopener noreferrer" className="underline">Wikidata ↗</a>.</>}
        Check current details with the venue before visiting.
      </p>
    );
  }
  if (item.sourceName !== 'Wikidata and OpenStreetMap' && item.sourceName !== 'Wikidata') return null;

  return (
    <p className="mt-4 text-xs leading-6 text-ink/60 dark:text-cream/65">
      Location details: <a href={safeExternalUrl(item.sourceUrl) || 'https://www.wikidata.org/'} target="_blank" rel="noopener noreferrer" className="underline">Wikidata</a>
      {item.osmUrl && <> and <a href={safeExternalUrl(item.osmUrl) || 'https://www.openstreetmap.org/copyright'} target="_blank" rel="noopener noreferrer" className="underline">OpenStreetMap contributors</a> (ODbL)</>}.
      {item.openingStatusVerified !== true && ' Opening status and hours are unverified; check with the venue before visiting.'}
    </p>
  );
}
