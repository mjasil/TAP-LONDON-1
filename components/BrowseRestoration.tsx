'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { readExploreOrigin, rememberExploreOrigin, requestExploreRestore, takeExploreRestore } from '@/lib/browseMemory';

export default function BrowseRestoration() {
  const pathname=usePathname();
  const previous=useRef(pathname);
  useEffect(() => {
    const capture=(event: MouseEvent) => {
      if (event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link=event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!(link instanceof HTMLAnchorElement) || link.target==='_blank' || link.hasAttribute('download')) return;
      const url=new URL(link.href);
      if (url.origin!==location.origin) return;
      rememberExploreOrigin(location.pathname+location.search,url.pathname+url.search,window.scrollY);
    };
    document.addEventListener('click',capture,true);
    return () => document.removeEventListener('click',capture,true);
  },[]);
  useEffect(() => {
    const href=location.pathname+location.search;
    const origin=readExploreOrigin(previous.current);
    if (origin?.href===href) requestExploreRestore(origin);
    previous.current=pathname;
    const target=takeExploreRestore(href);
    if (!target) return;
    let stopped=false;
    let frame=0;
    let frames=0;
    const prior=history.scrollRestoration;
    history.scrollRestoration='manual';
    const stop=() => {
      if (stopped) return;
      stopped=true; cancelAnimationFrame(frame);clearTimeout(deadline);observer.disconnect();
      window.removeEventListener('wheel',stop);window.removeEventListener('touchstart',stop);window.removeEventListener('keydown',stop);
      history.scrollRestoration=prior;
    };
    const restore=() => {
      if (stopped) return;
      if (++frames<3) { frame=requestAnimationFrame(restore);return; }
      if (document.querySelector('.tap-page-content [data-loading-theme]')) return;
      if (document.documentElement.scrollHeight < target.scrollY+window.innerHeight-2) return;
      window.scrollTo({ top:target.scrollY,behavior:'instant' as ScrollBehavior });stop();
    };
    const observer=new MutationObserver(() => { cancelAnimationFrame(frame);frame=requestAnimationFrame(restore); });
    observer.observe(document.querySelector('.tap-page-content') || document.body,{subtree:true,childList:true,attributes:true});
    const deadline=setTimeout(() => {
      if (!document.querySelector('.tap-page-content [data-loading-theme]')) window.scrollTo({top:Math.min(target.scrollY,Math.max(0,document.documentElement.scrollHeight-window.innerHeight)),behavior:'instant' as ScrollBehavior});
      stop();
    },6000);
    window.addEventListener('wheel',stop,{passive:true});window.addEventListener('touchstart',stop,{passive:true});window.addEventListener('keydown',stop);
    frame=requestAnimationFrame(restore);
    return () => {const interrupted=!stopped;stop();if (interrupted) requestExploreRestore(target);};
  },[pathname]);
  return null;
}
