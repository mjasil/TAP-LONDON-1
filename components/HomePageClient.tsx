'use client';

import Link from 'next/link';
import Photo from '@/components/Photo';
import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { ArrowUpRight, ChevronLeft, ChevronRight, ChevronDown, MapPin } from 'lucide-react';
import SearchBar from '@/components/SearchBar';
import NearMe from '@/components/NearMe';
import { fetchCollection } from '@/lib/firestore';
import LoadingScene from '@/components/LoadingScene';

const LondonQuiz = dynamic(() => import('@/components/LondonQuiz'), { loading: () => <LoadingScene section="trip-builder" compact message="Getting your London trip ideas ready." /> });

type FeaturedPlace = {
  id: string; name: string; area: string; description: string; entryFee: string; image: string;
};

const CATEGORIES = [
  { id: 'places', label: 'Places to explore', caption: 'Landmarks, museums & hidden corners', href: '/places', image: 'https://res.cloudinary.com/dygvxcour/image/upload/f_auto,q_auto/v1781022500/jsbtgwjk01tkn6iqvhsk.jpg' },
  { id: 'food', label: 'Eat & drink', caption: 'Find your next London table', href: '/food', image: 'https://res.cloudinary.com/dygvxcour/image/upload/f_auto,q_auto/v1787686110/ahftoihnjmczshnznidq.jpg' },
  { id: 'kids', label: 'Family days out', caption: 'Big days for little explorers', href: '/kids', image: 'https://res.cloudinary.com/dygvxcour/image/upload/v1788466744/mffqhmz20tgdptmrudsc.jpg' },
  { id: 'nightlife', label: 'After dark', caption: 'Pubs, bars & live music', href: '/nightlife', image: 'https://res.cloudinary.com/danqs6geb/image/upload/c_fill,w_768,h_576,g_center/c_limit,w_768/f_auto/q_auto/v1730202902/21Soho-Sep21-23_br5akb' },
  { id: 'shopping', label: 'Shopping streets', caption: 'Markets, boutiques & more', href: '/shopping', image: 'https://images.pexels.com/photos/10865652/pexels-photo-10865652.jpeg?auto=compress&cs=tinysrgb&w=1000' },
];

const MORE_LINKS = [
  { label: 'Hotels', detail: 'Find a place to stay', href: '/hotels' },
  { label: 'What’s on', detail: 'Events across the city', href: '/events' },
  { label: 'Hidden gems', detail: 'Go beyond the familiar', href: '/hidden-gems' },
  { label: 'Transport', detail: 'Travel around London', href: '/transport' },
  { label: 'Offers', detail: 'Explore available deals', href: '/offers' },
  { label: 'Sports', detail: 'Matches and venues', href: '/sports' },
];

export default function HomePageClient({ heroImage, featuredPlaces }: { heroImage: string; featuredPlaces: FeaturedPlace[] }) {
  const [quizOpen, setQuizOpen] = useState(false);
  const featuredRef = useRef<HTMLDivElement>(null);
  const [scrollPosition, setScrollPosition] = useState({ previous: false, next: false });

  useEffect(() => {
    const element = featuredRef.current;
    if (!element) return;
    const update = () => setScrollPosition({ previous: element.scrollLeft > 2, next: element.scrollLeft + element.clientWidth < element.scrollWidth - 2 });
    update();
    element.addEventListener('scroll', update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => { element.removeEventListener('scroll', update); observer.disconnect(); };
  }, []);

  const moveFeatured = (direction: number) => {
    const element = featuredRef.current;
    if (element) element.scrollBy({ left: direction * (element.clientWidth + 20), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  const [categoryImages, setCategoryImages] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    fetchCollection('siteImages').then(images => {
      if (!active || !images) return;
      const next: Record<string, string> = {};
      for (const image of images) {
        if (typeof image.url === 'string' && image.id?.startsWith('card-')) {
          next[image.id.slice(5)] = image.url;
        }
      }
      setCategoryImages(next);
    }).catch(() => { /* Built-in category imagery remains available. */ });
    return () => { active = false; };
  }, []);

  return (
    <div className="tap-home">
      <section className="tap-hero" aria-labelledby="tap-hero-title">
        <Photo className="tap-hero-image" src={heroImage} alt="London skyline" fill priority unoptimized sizes="100vw" />
        <div className="tap-hero-shade" aria-hidden="true" />
        <div className="tap-container tap-hero-inner">
          <div className="tap-hero-copy">
            <p className="tap-eyebrow tap-eyebrow-light"><span className="tap-eyebrow-line" /> Your London guide</p>
            <h1 id="tap-hero-title">Find your<br /><em>London.</em></h1>
            <p className="tap-hero-intro">Find a museum, a market or your next meal. Explore London at your own pace.</p>
            <div className="tap-search"><SearchBar /></div>
            <div className="tap-hero-actions">
              <NearMe />
              <Link href="/places" className="tap-hero-link">Explore places</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="tap-section tap-discover" aria-labelledby="tap-discover-title">
        <div className="tap-container">
          <div className="tap-section-heading">
            <div><p className="tap-eyebrow">Explore London</p><h2 id="tap-discover-title">Make a day of it.</h2></div>
            <p>Start with what you love. See where the day takes you.</p>
          </div>
          <div className="tap-category-grid">
            {CATEGORIES.map((category, index) => (
              <Link href={category.href} key={category.id} className={`tap-category tap-category-${index + 1}`}>
                <Photo src={categoryImages[category.id] || category.image} alt="" fill sizes={index === 0 ? '(max-width: 1000px) 100vw, 36vw' : '(max-width: 1000px) 50vw, 32vw'} className="tap-category-image" />
                <span className="tap-category-tint" aria-hidden="true" />
                <span className="tap-category-bottom"><span><strong>{category.label}</strong><small>{category.caption}</small></span><ArrowUpRight aria-hidden="true" size={22} /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="tap-section tap-featured" aria-labelledby="tap-featured-title">
        <div className="tap-container">
          <div className="tap-section-heading tap-heading-inline">
            <div><p className="tap-eyebrow">Six places to begin</p><h2 id="tap-featured-title">Start exploring</h2></div>
            <Link href="/places" className="tap-text-link">See all places</Link>
          </div>
          <div className="tap-featured-scroll" id="tap-featured-places" ref={featuredRef} role="region" aria-label="Featured London places" tabIndex={0}>
            {featuredPlaces.map(place => (
              <Link href={`/places/${place.id}`} className="tap-place-card" key={place.id}>
                <span className="tap-place-image"><Photo src={place.image} alt={place.name} fill sizes="(max-width: 600px) 80vw, (max-width: 1000px) 42vw, 30vw" /></span>
                <span className="tap-place-content">
                  <span className="tap-place-area"><MapPin size={13} aria-hidden="true" />{place.area}</span>
                  <span className="tap-place-name">{place.name}</span>
                  <span className="tap-place-description">{place.description}</span>
                  <span className="tap-place-foot"><span>{place.entryFee}</span><ArrowUpRight size={19} aria-hidden="true" /></span>
                </span>
              </Link>
            ))}
          </div>
          <div className="tap-featured-controls">
            <span>Explore all six places</span>
            <div>
              <button type="button" aria-label="Previous places" aria-controls="tap-featured-places" disabled={!scrollPosition.previous} onClick={() => moveFeatured(-1)}><ChevronLeft size={19} aria-hidden="true" /></button>
              <button type="button" aria-label="Next places" aria-controls="tap-featured-places" disabled={!scrollPosition.next} onClick={() => moveFeatured(1)}><ChevronRight size={19} aria-hidden="true" /></button>
            </div>
          </div>
        </div>
      </section>

      <section className="tap-section tap-plan" aria-labelledby="tap-plan-title">
        <div className="tap-container tap-plan-layout">
          <div className="tap-plan-image">
            <Photo src={featuredPlaces.find(place => place.id === 'covent-garden')?.image || heroImage} alt="Covent Garden in London" fill sizes="(max-width: 760px) 100vw, 50vw" />
          </div>
          <div className="tap-plan-copy">
            <p className="tap-eyebrow tap-eyebrow-light"><span className="tap-eyebrow-line" /> Plan your day</p>
            <h2 id="tap-plan-title">Your day, your way.</h2>
            <p>Choose your interests, time and budget. Put the places you want to visit into a plan for your day.</p>
            <Link href="/trip-builder" className="tap-button">Build my trip</Link>
            <details className="tap-plan-ideas" onToggle={event => setQuizOpen(event.currentTarget.open)}>
              <summary>Need ideas for your day? <ChevronDown size={18} aria-hidden="true" /></summary>
              <div className="tap-plan-quiz">{quizOpen && <LondonQuiz compact />}</div>
            </details>
          </div>
        </div>
      </section>

      <section className="tap-section tap-more" aria-labelledby="tap-more-title">
        <div className="tap-container">
          <div className="tap-section-heading tap-heading-inline">
            <div><p className="tap-eyebrow">Keep exploring</p><h2 id="tap-more-title">More ways into London</h2></div>
          </div>
          <div className="tap-more-grid">
            {MORE_LINKS.map(item => (
              <Link href={item.href} key={item.href} className="tap-more-link">
                <span><strong>{item.label}</strong><small>{item.detail}</small></span>
                <ArrowUpRight aria-hidden="true" size={18} />
              </Link>
            ))}
          </div>
          <div className="tap-help-link"><span>Need help while you’re here?</span><Link href="/emergency">Emergency numbers & advice</Link></div>
        </div>
      </section>

      <section className="tap-nfc" aria-labelledby="tap-nfc-title">
        <div className="tap-container tap-nfc-inner">
          <span className="tap-nfc-mark" aria-hidden="true">TAP<span>LONDON</span></span>
          <div><p className="tap-eyebrow">TAP LONDON</p><h2 id="tap-nfc-title">London in your pocket.</h2><p>Tap your TAP LONDON souvenir to open the guide. No app or account needed.</p></div>
          <Link href="/places" className="tap-text-link">Explore London</Link>
        </div>
      </section>
    </div>
  );
}
