'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode, type CSSProperties } from 'react';
import { readExploreOrigin, requestExploreRestore, type ExploreOrigin } from '@/lib/browseMemory';

export default function BackToExplore({ fallback, children, className, style }: { fallback: string; children?: ReactNode; className?: string; style?: CSSProperties }) {
  const pathname=usePathname();
  const [origin,setOrigin]=useState<ExploreOrigin | null>(null);
  useEffect(() => { setOrigin(readExploreOrigin(pathname)); },[pathname]);
  return <Link href={origin?.href || fallback} scroll={origin ? false : true} className={className} style={style}
    onClick={event => { if (origin && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) requestExploreRestore(origin); }}>
    {origin ? 'Back to exploring' : children || 'Back to exploring'}
  </Link>;
}
