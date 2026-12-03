'use client';
import Link from 'next/link';
import { useEffect,useState } from 'react';
import { Check, X } from 'lucide-react';
import type { SaveFeedback as Feedback } from '@/lib/savedPlaces';

export default function SaveFeedback() {
  const [feedback,setFeedback]=useState<Feedback | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const hide=() => {
      if (document.activeElement?.closest('.tap-save-feedback') || document.querySelector('.tap-save-feedback:hover')) {timer=setTimeout(hide,2000);return;}
      setFeedback(null);
    };
    const show=(event: Event) => { clearTimeout(timer);setFeedback((event as CustomEvent<Feedback>).detail);timer=setTimeout(hide,4000); };
    window.addEventListener('tap-save-feedback',show);
    return () => { clearTimeout(timer);window.removeEventListener('tap-save-feedback',show); };
  },[]);
  return <div className="tap-save-feedback-region" role="status" aria-live="polite" aria-atomic="true">
    {feedback && <div className="tap-save-feedback" key={`${feedback.key}:${feedback.saved}:${feedback.error || ''}`}>
      {!feedback.error && <Check size={18} aria-hidden="true" />}
      <div><strong>{feedback.error || (feedback.saved ? 'Saved to your London' : 'Removed from saved places')}</strong>{!feedback.error && <span>{feedback.name}</span>}
        {feedback.saved && !feedback.error && <Link href="/saved">View saved places</Link>}</div>
      <button type="button" aria-label="Dismiss save message" onClick={()=>setFeedback(null)}><X size={16} aria-hidden="true" /></button>
    </div>}
  </div>;
}
