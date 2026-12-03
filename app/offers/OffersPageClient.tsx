'use client';

import { useBrowseState } from '@/lib/useBrowseState';

import AnimatedResults from '@/components/AnimatedResults';
import PageLoading from '@/components/PageLoading';

import { useEffect, useState } from 'react';
import { fetchCollection } from '@/lib/firestore';
import { availableCategories } from '@/lib/filterAvailability';
import Link from 'next/link';
import { verifiedOffer } from '@/lib/verifiedOffer';

const CATEGORIES = ['All', 'Food Offers', 'Shopping Offers', 'Hotel Offers', 'Kids Offers', 'Student Offers', 'Family Deals', 'Weekend Deals'];

export default function OffersPageClient({ initialItems }: { initialItems: any[] }) {
  const [items, setItems] = useState<any[]>(initialItems);
  const [loading, setLoading] = useState(false);
  const [activeCategory, setActiveCategory] = useBrowseState("activeCategory", 'All');

  const [loadFailed, setLoadFailed] = useState(initialItems.length === 0);

  const load = () => {
    setLoading(true);
    setLoadFailed(false);
    fetchCollection('offers').then(data => {
      if (data && data.length > 0) {
        setItems(data);
      } else {
        setLoadFailed(true);
      }
      setLoading(false);
    });
  };

  const verifiedItems = items.map(item => verifiedOffer(item)).filter(Boolean);
  const filtered = verifiedItems.filter(o => activeCategory === 'All' || o.category === activeCategory);

  return (
    <main className="bg-[#f9f7f2] dark:bg-[#0d0d1a]" style={{ minHeight: '100vh' }}>
      <div style={{ background: '#1a1a2e', padding: '60px 20px 40px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '0.7rem', color: '#c9a84c', fontWeight: 700, letterSpacing: '2.5px', textTransform: 'uppercase' as const, marginBottom: '10px' }}>Offers & Deals</p>
          <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 700, color: '#ffffff', margin: '0 0 14px' }}>London Offers</h1>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '1rem', color: 'rgba(255,255,255,0.55)' }}>Offers linked to their official source. Check today's price and terms before booking.</p>
        </div>
      </div>

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 20px 80px' }}>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '28px', flexWrap: 'wrap' }}>
          {availableCategories(verifiedItems, CATEGORIES, (item: any, cat) => item.category === cat).map(cat => (
            <button key={cat} onClick={() => setActiveCategory(cat)} style={{ padding: '8px 16px', borderRadius: '40px', border: 'none', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", fontSize: '0.78rem', fontWeight: 600, background: activeCategory === cat ? '#c9a84c' : 'rgba(26,26,46,0.08)', color: activeCategory === cat ? '#1a1a2e' : '#666', transition: 'all 0.2s' }}>{cat}</button>
          ))}
        </div>

        {loading ? (
          <PageLoading compact />
        ) : loadFailed ? (
          <div style={{ textAlign: 'center', padding: '60px', fontFamily: "'DM Sans', sans-serif" }}>
            <div style={{ color: 'rgba(26,26,46,0.5)', marginBottom: '16px' }}>Couldn't load this right now. Please try again.</div>
            <button onClick={load} style={{ background: '#1a1a2e', color: '#c9a84c', border: 'none', borderRadius: '10px', padding: '12px 24px', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer' }}>Retry</button>
          </div>
        ) : filtered.length === 0 ? (
          <p className="py-14 text-center text-ink/70 dark:text-cream/70">No verified offers are available right now. Check back soon.</p>
        ) : (
          <AnimatedResults style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {filtered.map(offer => (
              <Link key={offer.id} href={`/offers/${encodeURIComponent(offer.id)}`} className="bg-white dark:bg-[#1a1a2e]" style={{ borderRadius: '14px', overflow: 'hidden', boxShadow: '0 2px 16px rgba(0,0,0,0.07)', border: '1px solid rgba(201,168,76,0.15)', display: 'flex', textDecoration: 'none' }}>
                <div style={{ width: '120px', flexShrink: 0, position: 'relative' }}>
                  {offer.imageRightsConfirmed === true && <img src={offer.image} alt={offer.name} style={{ width: '100%', height: '100%', objectFit: 'cover', minHeight: '110px' }} />}
                  <div style={{ position: 'absolute', top: '8px', left: '8px', background: 'linear-gradient(135deg,#c9a84c,#f0d07a)', color: '#1a1a2e', padding: '3px 10px', borderRadius: '20px', fontFamily: "'DM Sans', sans-serif", fontSize: '0.68rem', fontWeight: 700 }}>{offer.discount}</div>
                </div>
                <div style={{ flex: 1, padding: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
                    <div style={{ flex: 1 }}>
                      <h3 className="text-navy dark:text-[#f9f7f2]" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '1.1rem', fontWeight: 700, margin: '0 0 4px' }}>{offer.name}</h3>
                      <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '0.68rem', color: '#888', marginBottom: '8px' }}>📍 {offer.area} · {offer.category}</p>
                      <p className="text-[#555] dark:text-[#bbb]" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '0.78rem', lineHeight: 1.6 }}>{offer.description}</p>
                      <p className="mt-2 text-xs font-semibold text-ink/60 dark:text-cream/65">{offer.offerType}</p>
                      <span className="mt-2 inline-block text-sm font-bold text-gold">View offer details →</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </AnimatedResults>
        )}
      </div>
    </main>
  );
}
