'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import LoadingScene from './LoadingScene';
import { loadingThemeForPath } from '@/lib/loadingThemes';

export default function WelcomeLoader() {
  const pathname = usePathname();
  const initialPath = useRef(pathname);
  const skipRef = useRef<HTMLButtonElement>(null);
  const theme = loadingThemeForPath(pathname);
  const themed = pathname !== '/';

  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.tapWelcome !== 'loading') return;
    if (pathname !== initialPath.current) {
      window.dispatchEvent(new Event('tap-welcome-dismiss'));
      return;
    }
    const controller = new AbortController();
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const siblings = Array.from(document.body.children).filter((el): el is HTMLElement =>
      el instanceof HTMLElement && !el.classList.contains('tap-welcome') && !['SCRIPT', 'STYLE', 'LINK'].includes(el.tagName) && !el.inert);
    siblings.forEach(el => { el.setAttribute('data-tap-welcome-inert', ''); el.inert = true; });
    skipRef.current?.focus({ preventScroll: true });
    let fadeTimer: ReturnType<typeof setTimeout> | undefined;
    const release = () => {
      controller.abort();
      clearTimeout(fadeTimer);
      siblings.forEach(el => { el.inert = false; el.removeAttribute('data-tap-welcome-inert'); });
      if (document.activeElement === skipRef.current) previousFocus?.focus({ preventScroll: true });
    };
    window.addEventListener('tap-welcome-finished', release, { once: true });
    const ready = async () => {
      await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
      if (controller.signal.aborted) return;
      const images = Array.from(document.images).filter(img => {
        const r = img.getBoundingClientRect();
        return !img.closest('.tap-welcome') && r.width > 0 && r.bottom > 0 && r.top < window.innerHeight;
      });
      await Promise.allSettled([
        document.fonts?.ready,
        ...images.map(img => new Promise<void>(resolve => {
          if (img.complete) { resolve(); return; }
          const done = () => {
            img.removeEventListener('load', done);
            img.removeEventListener('error', done);
            controller.signal.removeEventListener('abort', done);
            resolve();
          };
          img.addEventListener('load', done, { once: true });
          img.addEventListener('error', done, { once: true });
          controller.signal.addEventListener('abort', done, { once: true });
        })),
      ]);
      if (!controller.signal.aborted && root.dataset.tapWelcome === 'loading') {
        root.dataset.tapWelcome = 'leaving';
        fadeTimer = setTimeout(() => window.dispatchEvent(new Event('tap-welcome-dismiss')), 160);
      }
    };
    void ready();
    return () => { window.removeEventListener('tap-welcome-finished', release); release(); };
  }, [pathname]);

  return (
    <div className={`tap-welcome${themed ? ' tap-welcome-themed' : ''}`} style={themed ? { background: theme.background, color: theme.ink } : undefined}>
      <div className={`tap-welcome-content${themed ? ' tap-welcome-content-themed' : ''}`}>
        {themed ? <LoadingScene section={pathname} /> : <><svg className="tap-welcome-route" width="128" height="48" viewBox="0 0 128 48" fill="none" aria-hidden="true">
          <path d="M12 35C34 35 30 12 54 12S80 35 116 35" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="12" cy="35" r="4" fill="currentColor" /><circle cx="54" cy="12" r="4" fill="currentColor" /><circle cx="116" cy="35" r="4" fill="currentColor" />
        </svg>
        <span className="tap-welcome-brand" translate="no">TAP LONDON</span>
        <div role="status" aria-live="polite"><h2>Getting London ready for you…</h2><p>Places, food and little discoveries.</p></div></>}
        <button ref={skipRef} type="button" onClick={() => window.dispatchEvent(new Event('tap-welcome-dismiss'))}>Explore now <span aria-hidden="true">↗</span></button>
      </div>
    </div>
  );
}
