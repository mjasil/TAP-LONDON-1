'use client';

import { useBrowseState } from '@/lib/useBrowseState';
import AnimatedResults from '@/components/AnimatedResults';

import PageLoading from '@/components/PageLoading';

import { useEffect, useState } from 'react';
import { fetchCollection } from '@/lib/firestore';
import DirectoryPhoto from '@/components/DirectoryPhoto';
import PhotoCredit from '@/components/PhotoCredit';
import { categoriesFor } from '@/public/directory-categories';
import { availableCategories } from '@/lib/filterAvailability';

const CATEGORIES = ['All', 'Musical', 'Play', 'Theatre Venues'];

export default function TheatrePage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useBrowseState("visibleCount", 24);
  const [activeCategory, setActiveCategory] = useBrowseState("activeCategory", 'All');
  const [search, setSearch] = useBrowseState("search", '');

  const [loadFailed, setLoadFailed] = useState(false);

  const load = () => {
    setLoading(true);
    setLoadFailed(false);
    fetchCollection('theatre').then(data => {
      if (data && data.length > 0) {
        const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
        setItems(data.filter((item: any) => !item.productionEndDate || item.productionEndDate >= today));
      } else {
        setLoadFailed(true);
      }
      setLoading(false);
    });
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = items.filter(s => {
    const matchCat = activeCategory === 'All' || categoriesFor(s, 'theatre').includes(activeCategory);
    const matchSearch = !search || s.name.toLowerCase().includes(search.toLowerCase()) || s.theatre?.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <main className="bg-[#f9f7f2] dark:bg-[#0d0d1a]" style={{ minHeight: '100vh' }}>
      <div style={{ background: '#1a1a2e', padding: '60px 20px 40px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '0.7rem', color: '#c9a84c', fontWeight: 700, letterSpacing: '2.5px', textTransform: 'uppercase' as const, marginBottom: '10px' }}>Theatre</p>
          <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 700, color: '#ffffff', margin: '0 0 14px' }}>London Theatre</h1>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '1rem', color: 'rgba(255,255,255,0.55)', marginBottom: '28px' }}>Browse listed productions and London theatre venues. Check the official source for performance dates and tickets.</p>
          <input
            type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search shows or theatres..."
            style={{ width: '100%', maxWidth: '500px', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '50px', padding: '13px 20px', color: '#fff', fontFamily: "'DM Sans', sans-serif", fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box' as const }}
          />
        </div>
      </div>

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 20px 80px' }}>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '28px', flexWrap: 'wrap' }}>
          {availableCategories(items, CATEGORIES, (item: any, cat) => categoriesFor(item, 'theatre').includes(cat)).map(cat => (
            <button key={cat} onClick={() => { setActiveCategory(cat); setVisibleCount(24); }} style={{ padding: '8px 20px', borderRadius: '40px', border: 'none', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", fontSize: '0.82rem', fontWeight: 600, background: activeCategory === cat ? '#c9a84c' : 'rgba(26,26,46,0.08)', color: activeCategory === cat ? '#1a1a2e' : '#666' }}>{cat}</button>
          ))}
        </div>

        {loading ? (
          <PageLoading compact />
         ) : loadFailed ? (
          <div style={{ textAlign: 'center', padding: '60px', fontFamily: "'DM Sans', sans-serif" }}>
            <div style={{ color: 'rgba(26,26,46,0.5)', marginBottom: '16px' }}>Couldn't load this right now. Please try again.</div>
            <button onClick={load} style={{ background: '#1a1a2e', color: '#c9a84c', border: 'none', borderRadius: '10px', padding: '12px 24px', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer' }}>Retry</button>
          </div>
        ) : (
          <AnimatedResults style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))', gap: '20px' }}>
            {filtered.slice(0, visibleCount).map(show => (
              <div key={show.id} className="bg-white dark:bg-[#1a1a2e]" style={{ borderRadius: '14px', overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', border: '1px solid rgba(201,168,76,0.1)' }}>
                <div style={{ position: 'relative', height: '160px' }}>
                  <DirectoryPhoto item={show} />
                  <div style={{ position: 'absolute', top: '12px', left: '12px', background: 'linear-gradient(135deg,#c9a84c,#f0d07a)', color: '#1a1a2e', padding: '4px 12px', borderRadius: '20px', fontFamily: "'DM Sans', sans-serif", fontSize: '0.7rem', fontWeight: 700 }}>{show.category}</div>
                </div>
                <div style={{ padding: '16px' }}>
                  <h3 className="text-navy dark:text-[#f9f7f2]" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '1.2rem', fontWeight: 700, margin: '0 0 6px' }}>{show.name}</h3>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '0.72rem', color: '#888', marginBottom: '8px' }}>{show.theatre && <>🎭 {show.theatre} · </>}📍 {show.area}</p>
                  <p className="text-[#555] dark:text-[#bbb]" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '0.8rem', lineHeight: 1.6, marginBottom: '12px' }}>{show.description}</p>
                  <PhotoCredit item={show} />
                  {show.productionStartDate && <p className="mb-3 text-xs text-ink/70 dark:text-cream/70">Production run: {show.productionStartDate} – {show.productionEndDate || 'Check dates'}. Check individual performance times.</p>}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '1.1rem', fontWeight: 700, color: '#c9a84c' }}>{show.priceRange}</div>
                      {show.runningTime && <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '0.66rem', color: '#888' }}>⏱️ {show.runningTime}</div>}
                    </div>
                    {!show.bookingUrl && show.websiteUrl && <a href={show.websiteUrl} target="_blank" rel="noreferrer" className="mr-3 text-sm font-bold text-gold underline">Venue website ↗</a>}
                    {show.bookingUrl && <a href={show.bookingUrl} target="_blank" rel="noreferrer" className="mr-3 text-sm font-bold text-gold underline">Official tickets ↗</a>}
                    <a href={show.mapsUrl} target="_blank" rel="noreferrer" style={{ background: '#1a1a2e', color: '#c9a84c', padding: '9px 18px', borderRadius: '8px', fontFamily: "'DM Sans', sans-serif", fontSize: '0.78rem', fontWeight: 700, textDecoration: 'none' }}>Directions</a>
                  </div>
                </div>
              </div>
            ))}
          </AnimatedResults>
        )}
        {!loading && filtered.length > 24 && <div className="mt-6 text-center"><p className="mb-3 text-sm text-ink/60 dark:text-cream/60">Showing {Math.min(visibleCount, filtered.length)} of {filtered.length} results</p>{visibleCount < filtered.length && <button className="min-h-11 rounded-full bg-navy px-6 text-sm font-bold text-gold dark:border dark:border-gold/30" onClick={() => setVisibleCount(n => n + 24)}>Show more results</button>}</div>}
      </div>
    </main>
  );
}
