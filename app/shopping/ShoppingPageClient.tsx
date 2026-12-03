'use client';

import { useState } from 'react';
import DirectoryClient from '@/components/DirectoryClient';
import { fetchCollection } from '@/lib/firestore';
import { categories as shoppingCategories } from '@/public/shopping-categories';

export default function ShoppingPageClient({ initialItems }: { initialItems: any[] }) {
  const [items, setItems] = useState<any[]>(initialItems);
  const [loading, setLoading] = useState(false);

  const [loadFailed, setLoadFailed] = useState(initialItems.length === 0);

  const load = async () => {
    setLoading(true);
    setLoadFailed(false);
    const firebaseItems = await fetchCollection('shopping');
    if (firebaseItems && firebaseItems.length > 0) {
      setItems(firebaseItems);
    } else {
      setLoadFailed(true);
    }
    setLoading(false);
  };

  return (
    <section className="tap-directory-page px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="tap-directory-intro mb-9 max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-gold">Shopping</p>
          <h1 className="mt-3 font-heading text-5xl font-bold text-navy dark:text-cream">Shopping in London</h1>
          <p className="mt-5 text-lg leading-8 text-ink/70 dark:text-cream/70">Browse fashion, beauty, books, gifts and specialist shops, alongside London’s shopping streets and markets.</p>
        </div>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px', color: 'rgba(26,26,46,0.3)', fontFamily: "'DM Sans', sans-serif" }}>Loading...</div>
        ) : loadFailed ? (
          <div className="py-14 text-center text-ink/70 dark:text-cream/70">Couldn't load shopping right now. <button onClick={load} className="font-bold text-gold">Retry</button></div>
        ) : (
          <DirectoryClient items={items} tabs={shoppingCategories} mode="shopping" searchPlaceholder="Search shops or areas" />
        )}
      </div>
    </section>
  );
}
