"use client";

import Link from "next/link";
import Photo from "@/components/Photo";
import { motion } from "framer-motion";
import { Clock, MapPin, Navigation, Tag } from "lucide-react";
import { useState } from "react";
import { publicListingStatus } from '@/lib/nightlifeListing';

export type CardItem = {
  id: string;
  name: string;
  category?: string;
  section?: string;
  area?: string;
  location?: string;
  cuisine?: string;
  type?: string;
  priceRange?: string;
  icon?: string;
  image?: string;
  imageIsIllustrative?: boolean;
  imagePosition?: 'lower';
  imageCredit?: string;
  imageLicense?: string;
  halal?: boolean;
  verifiedHalal?: boolean;
  description: string;
  openingHours?: string;
  entryFee?: string;
  priceType?: string;
  mapsUrl?: string;
  offer?: boolean;
  offerText?: string;
  mustTry?: string;
  vibe?: string;
  opinion?: string;
  tags?: string[];
  nearestStation?: string;
  phone?: string;
  recommended?: boolean;
  familyFriendlyBadge?: boolean;
  listingStatus?: string;
  partnerConfirmed?: boolean;
  musicType?: string;
};

type PlaceCardProps = {
  item: CardItem;
  mode?: "place" | "food" | "shopping" | "kids" | "nightlife" | "muslim" | "emergency";
};

export default function PlaceCard({ item, mode = "place" }: PlaceCardProps) {
  const [imageFailed, setImageFailed] = useState(false);

  // Defensive guard: an item without a valid id would otherwise produce a
  // broken link like /places/undefined or /places/ (no id at all) - this
  // was seen live where clicking certain cards led to a blank page at a
  // trailing-slash URL. Placed after the hooks above (React requires hooks
  // to run unconditionally on every render) so it can't break the build.
  if (!item?.id) return null;
  const category = item.category ?? item.section ?? item.type ?? "London";
  const area = item.area ?? item.location ?? "London";
  const callNumber = mode === 'emergency' && item.phone && /^[+\d\s()-]+$/.test(item.phone)
    ? item.phone.replace(/[^+\d]/g, '') : null;
  const nightlifeStatus = mode === 'nightlife' ? publicListingStatus(item) : 'Listed';
  const highlights = Array.from(new Set([item.recommended && 'TAP pick', item.familyFriendlyBadge && 'Family friendly', item.vibe, mode === 'nightlife' && item.musicType, nightlifeStatus !== 'Listed' && nightlifeStatus].filter(Boolean)));

  const card = (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      whileHover={{ y: -5 }}
      className="tap-glass-card group flex h-full flex-col overflow-hidden rounded-lg border border-navy/10 bg-white shadow-sm transition hover:border-gold hover:shadow-lift dark:border-gold/20 dark:bg-navy/80"
    >
      <div className="tap-listing-image relative h-[200px] overflow-hidden rounded-t-lg bg-navy">
        {item.image && !imageFailed ? (
          <Photo
            src={item.image}
            alt={item.imageIsIllustrative ? `Illustrative ${category} image` : `${item.name} in London`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            loading="lazy"
            onError={() => setImageFailed(true)}
            style={{ objectPosition: item.imagePosition === 'lower' ? 'center 85%' : 'center' }}
            className="rounded-t-lg object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 rounded-t-lg bg-[linear-gradient(135deg,#1a1a2e_0%,#26345f_48%,#c9a84c_100%)]" />
        )}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.08),rgba(0,0,0,0.48))]" />

        {item.imageIsIllustrative && item.image && !imageFailed && (
          <span className="absolute bottom-10 left-3 rounded-full bg-navy/80 px-2.5 py-1 text-[10px] font-semibold text-white">
            Illustrative photo
          </span>
        )}
        {item.imageCredit && item.image && !imageFailed && (
          <span className="absolute bottom-3 right-3 max-w-[65%] truncate rounded bg-navy/75 px-2 py-1 text-[10px] text-white" title={`Photo: ${item.imageCredit} · ${item.imageLicense || 'see details'}`}>
            Photo: {item.imageCredit}{item.imageLicense ? ` · ${item.imageLicense}` : ''}
          </span>
        )}

        <div className="tap-card-category tap-glass-badge absolute left-4 top-4 rounded-full bg-white/92 px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] text-navy shadow-sm dark:bg-navy dark:text-gold dark:border dark:border-gold/30">
          {category}
        </div>



      </div>

      <div className="tap-listing-body flex flex-1 flex-col p-5">
        <div className="tap-card-meta">
          <span><MapPin size={13} aria-hidden="true" />{area}</span>
          {item.priceRange && <span>{item.priceRange}</span>}
        </div>

        <h2 className="mt-4 font-heading text-2xl font-bold leading-tight text-navy dark:text-cream sm:text-[1.65rem]">
          {item.name}
        </h2>

        {item.cuisine || item.type ? (
          <p className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-gold">
            <Tag size={15} />{item.cuisine ?? item.type}
          </p>
        ) : null}

        {item.opinion && (
          <p className="mt-2 text-sm font-semibold italic" style={{ color: "#c9a84c" }}>
            &ldquo;{item.opinion}&rdquo;
          </p>
        )}

        <p className="mt-2 line-clamp-2 text-sm leading-6 text-ink/70 dark:text-cream/70">
          {item.description}
        </p>

        {highlights.length > 0 && <p className="tap-card-highlights">{highlights.join(' · ')}</p>}
        {item.mustTry && <p className="tap-card-note"><strong>Try:</strong> {item.mustTry}</p>}
        {item.offer && <p className="tap-card-note tap-card-offer">{item.offerText || 'Offer available'}</p>}

        <div className="mt-4 grid gap-2 text-sm text-ink/68 dark:text-cream/60">
          {item.openingHours && (
            <p className="flex gap-2">
              <Clock size={16} className="mt-0.5 shrink-0 text-gold" />
              {item.openingHours}
            </p>
          )}
          {item.nearestStation && (
            <p className="flex gap-2">
              <span style={{ fontSize: '0.9rem' }}>🚇</span>
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '0.78rem', color: 'rgba(26,26,46,0.6)' }}>
                {item.nearestStation}
              </span>
            </p>
          )}
          {item.entryFee && (
            <p className="font-semibold text-navy/75 dark:text-cream/70">{item.entryFee}</p>
          )}
        </div>

        <div className="mt-auto pt-5">
          {callNumber && (
            <a href={`tel:${callNumber}`} className="mb-2 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-red-700 px-5 text-sm font-bold text-white">
              Call {item.phone}
            </a>
          )}
          {item.mapsUrl && mode === 'emergency' && (
            <a
              href={item.mapsUrl}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-navy px-5 text-sm font-bold text-white transition hover:bg-gold hover:text-navy dark:bg-gold/20 dark:text-cream dark:hover:bg-gold dark:hover:text-navy"
            >
              Get Directions <Navigation size={16} />
            </a>
          )}
          {mode !== 'emergency' && (
            <span className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-navy px-5 text-sm font-bold text-white transition group-hover:bg-gold group-hover:text-navy dark:bg-gold/20 dark:text-cream">
              View details →
            </span>
          )}
        </div>
      </div>
    </motion.article>
  );

  // Only these modes open detail pages
  if (mode === "place") {
    return (
      <Link href={`/places/${item.id}`} style={{ textDecoration: "none", display: "block", height: "100%" }}>
        {card}
      </Link>
    );
  }
  if (mode === "food") {
    return (
      <Link href={`/food/${item.id}`} style={{ textDecoration: "none", display: "block", height: "100%" }}>
        {card}
      </Link>
    );
  }
  if (mode === "shopping") {
    return (
      <Link href={`/shopping/${item.id}`} style={{ textDecoration: "none", display: "block", height: "100%" }}>
        {card}
      </Link>
    );
  }

  if (mode === "kids") {
    return (
      <Link href={`/kids/${item.id}`} style={{ textDecoration: "none", display: "block", height: "100%" }}>
        {card}
      </Link>
    );
  }
  if (mode === "nightlife") {
    return (
      <Link href={`/nightlife/${item.id}`} style={{ textDecoration: "none", display: "block", height: "100%" }}>
        {card}
      </Link>
    );
  }
  if (mode === "muslim") {
    return (
      <Link href={`/muslim/${item.id}`} style={{ textDecoration: "none", display: "block", height: "100%" }}>
        {card}
      </Link>
    );
  }
  if (mode === "emergency") {
    return card;
  }
  return card;
}
