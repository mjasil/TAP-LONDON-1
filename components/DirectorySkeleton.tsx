import PageLoading from './PageLoading';

export default function DirectorySkeleton() {
  return <div><PageLoading compact /><div aria-hidden="true" className="tap-directory-skeleton">
    {Array.from({ length: 6 }, (_, index) => <div className="tap-skeleton-card" key={index} aria-hidden="true"><div className="tap-skeleton-photo" /><div className="tap-skeleton-copy"><span /><span /><span /></div></div>)}
  </div></div>;
}
