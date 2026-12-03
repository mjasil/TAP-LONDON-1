import type { ReactNode } from 'react';

export default function Template({ children }: { children: ReactNode }) {
  return <div className="tap-route-enter">{children}</div>;
}
