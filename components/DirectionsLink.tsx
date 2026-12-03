import { Navigation } from 'lucide-react';
import { safeExternalUrl } from '@/lib/nightlifeListing';

export default function DirectionsLink({ mapsUrl, name, className = '' }: {
  mapsUrl?: unknown;
  name: string;
  className?: string;
}) {
  const href = safeExternalUrl(mapsUrl);
  if (!href) return null;

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`Get Directions to ${name}`}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-navy px-4 py-3 text-sm font-bold text-gold transition hover:bg-gold hover:text-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold dark:bg-gold/15 dark:text-gold dark:hover:bg-gold dark:hover:text-navy ${className}`}>
      <Navigation size={16} aria-hidden="true" className="shrink-0" />
      Get Directions
    </a>
  );
}
