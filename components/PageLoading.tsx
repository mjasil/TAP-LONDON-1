'use client';

import { usePathname } from 'next/navigation';
import LoadingScene from './LoadingScene';

export default function PageLoading({ section, compact = false, message }: { section?: string; compact?: boolean; message?: string }) {
  const pathname = usePathname();
  return <LoadingScene section={section || pathname} compact={compact} message={message} />;
}
