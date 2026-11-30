export default function DirectorySkeleton() {
  return <div role="status" aria-label="Loading London listings" className="tap-directory-skeleton">
    <span className="sr-only">Loading London listings…</span>
    {Array.from({ length: 6 }, (_, index) => <div className="tap-skeleton-card" key={index} aria-hidden="true"><div className="tap-skeleton-photo" /><div className="tap-skeleton-copy"><span /><span /><span /></div></div>)}
  </div>;
}
