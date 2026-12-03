'use client';

import { useBrowseState } from '@/lib/useBrowseState';
import AnimatedResults from '@/components/AnimatedResults';

import PageLoading from '@/components/PageLoading';

import { useEffect, useState } from 'react';
import DirectoryPhoto from '@/components/DirectoryPhoto';
import PhotoCredit from '@/components/PhotoCredit';
import DirectionsLink from '@/components/DirectionsLink';
import { categoriesFor } from '@/public/directory-categories';
import { fetchCollection } from '@/lib/firestore';

export default function UniversitiesPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useBrowseState("visibleCount", 24);
  const [category, setCategory] = useBrowseState("category", 'All');
  const filtered = items.filter(item => category === 'All' || categoriesFor(item, 'universities').includes(category));

  const [loadFailed, setLoadFailed] = useState(false);

  const load = () => {
    setLoading(true);
    setLoadFailed(false);
    fetchCollection('universities').then(data => {
      if (data && data.length > 0) {
        setItems(data);
      } else {
        setLoadFailed(true);
      }
      setLoading(false);
    });
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <main className="bg-[#f9f7f2] dark:bg-[#0d0d1a]" style={{ minHeight: '100vh' }}>
      <div style={{ background: '#1a1a2e', padding: '60px 20px 40px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '0.7rem', color: '#c9a84c', fontWeight: 700, letterSpacing: '2.5px', textTransform: 'uppercase' as const, marginBottom: '10px' }}>Education</p>
          <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 700, color: '#ffffff', margin: '0 0 14px' }}>Universities & Campus Sites in London</h1>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '1rem', color: 'rgba(255,255,255,0.55)' }}>Explore universities, colleges and campus sites across London. Check visitor access directly with each institution.</p>
        </div>
      </div>

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 20px 80px' }}>
        <label className="mb-6 block text-sm font-bold text-navy dark:text-cream">Browse education sites<select className="ml-3 rounded-xl border border-gold/30 bg-white p-3 text-navy dark:bg-navy dark:text-cream" value={category} onChange={e => { setCategory(e.target.value); setVisibleCount(24); }}>{['All', 'University', 'College'].map(cat => <option key={cat} value={cat}>{cat === 'University' ? 'University sites' : cat === 'College' ? 'College sites' : 'All sites'} ({items.filter(item => cat === 'All' || categoriesFor(item, 'universities').includes(cat)).length})</option>)}</select></label>
        {loading ? (
          <PageLoading compact />
         ) : loadFailed ? (
          <div style={{ textAlign: 'center', padding: '60px', fontFamily: "'DM Sans', sans-serif" }}>
            <div style={{ color: 'rgba(26,26,46,0.5)', marginBottom: '16px' }}>Couldn't load this right now. Please try again.</div>
            <button onClick={load} style={{ background: '#1a1a2e', color: '#c9a84c', border: 'none', borderRadius: '10px', padding: '12px 24px', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer' }}>Retry</button>
          </div>
        ) : (
          <AnimatedResults style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))', gap: '20px' }}>
            {filtered.slice(0, visibleCount).map((u) => (
              <div key={u.id} className="bg-white dark:bg-[#1a1a2e]" style={{ borderRadius: '14px', overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', border: '1px solid rgba(201,168,76,0.1)' }}>
                <div style={{ height: '150px', overflow: 'hidden' }}>
                  <DirectoryPhoto item={u} />
                </div>
                <div style={{ padding: '16px' }}>
                  <h3 className="text-navy dark:text-[#f9f7f2]" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '1.2rem', fontWeight: 700, margin: '0 0 6px' }}>{u.name}</h3>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '0.72rem', color: '#888', marginBottom: '8px' }}>📍 {u.area}{u.founded && <> · Founded {u.founded}</>}</p>
                  <p className="text-[#555] dark:text-[#bbb]" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '0.8rem', lineHeight: 1.6, marginBottom: '10px' }}>{u.description}</p>
                  <PhotoCredit item={u} />
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' as const }}>
                    {u.ranking && <span style={{ background: 'rgba(201,168,76,0.1)', color: '#c9a84c', borderRadius: '20px', padding: '3px 10px', fontSize: '0.66rem', fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>{u.ranking}</span>}
                  </div>
                  <DirectionsLink mapsUrl={u.mapsUrl} name={u.name} className="mt-4 w-full" />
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
