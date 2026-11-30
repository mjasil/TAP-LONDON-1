import DirectorySkeleton from '@/components/DirectorySkeleton';

export default function Loading() {
  return <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
    <p className="mb-6 text-sm text-ink/65 dark:text-cream/70">Finding your next London stop…</p>
    <DirectorySkeleton />
  </section>;
}
