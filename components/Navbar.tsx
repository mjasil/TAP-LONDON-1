"use client";

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowUpRight, ChevronDown, MapPin, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

const navLinks = [
  { href: "/places",      label: "Places",       color: null },
  { href: "/food",        label: "Food",         color: null },
  { href: "/shopping",    label: "Shopping",     color: null },
  { href: "/nightlife",   label: "Nightlife",    color: null },
  { href: "/hotels",      label: "Hotels",       color: null },
  { href: "/kids",        label: "Kids & Family",color: null },
  { href: "/theatre",     label: "Theatre",   color: null },
  { href: "/trip-builder",label: "Trip Builder", color: null },
  { href: "/saved",       label: "Saved Places", color: null },
  { href: "/areas",       label: "Explore by Area", color: null },
  { href: "/universities",label: "Universities", color: null },
  { href: "/daytrips",    label: "Day Trips",    color: null },
  { href: "/music",       label: "Music",     color: null },
  { href: "/parks",       label: "Parks & Outdoors", color: null },
  { href: "/budget",      label: "London on a Budget", color: null },
  { href: "/offers",      label: "Offers",    color: "offers" },
  { href: "/sports",      label: "Sports",    color: null },
  { href: "/hidden-gems", label: "Hidden Gems",  color: null },
  { href: "/trending",    label: "Trending",  color: null },
  { href: "/guides",      label: "Guides",    color: null },
  { href: "/events",      label: "Today",     color: null },
  { href: "/transport",   label: "Transport",    color: null },
  { href: "/emergency",   label: "Emergency",    color: "emergency" },
  { href: "/muslim",      label: "Muslim Guide", color: "muslim" },
];

const LANGUAGES = [
  { code: "en", label: "EN", flag: "🇬🇧", full: "English", googleCode: "" },
  { code: "fr", label: "FR", flag: "🇫🇷", full: "Français", googleCode: "fr" },
  { code: "es", label: "ES", flag: "🇪🇸", full: "Español", googleCode: "es" },
  { code: "pt", label: "PT", flag: "🇧🇷", full: "Português", googleCode: "pt" },
  { code: "ar", label: "AR", flag: "🇸🇦", full: "العربية", googleCode: "ar" },
  { code: "it", label: "IT", flag: "🇮🇹", full: "Italiano", googleCode: "it" },
  { code: "zh", label: "ZH", flag: "🇨🇳", full: "中文", googleCode: "zh-CN" },
  { code: "ko", label: "KO", flag: "🇰🇷", full: "한국어", googleCode: "ko" },
  { code: "ja", label: "JA", flag: "🇯🇵", full: "日本語", googleCode: "ja" },
  { code: "nl", label: "NL", flag: "🇳🇱", full: "Nederlands", googleCode: "nl" },
  { code: "hi", label: "HI", flag: "🇮🇳", full: "हिंदी", googleCode: "hi" },
  { code: "de", label: "DE", flag: "🇩🇪", full: "Deutsch", googleCode: "de" },
];

function getWeatherEmoji(code: number) {
  if (code === 0) return "☀️";
  if (code <= 2) return "⛅";
  if (code === 3) return "☁️";
  if (code <= 49) return "🌫️";
  if (code <= 69) return "🌧️";
  if (code <= 79) return "❄️";
  if (code <= 82) return "🌦️";
  if (code <= 99) return "⛈️";
  return "🌤️";
}

const primaryLinks = navLinks.filter(link => ['/places', '/food', '/shopping', '/nightlife', '/hotels', '/kids'].includes(link.href));
const moreGroups = [
  { title: 'Discover more', paths: ['/areas', '/hidden-gems', '/trending', '/guides', '/parks', '/daytrips'] },
  { title: 'Culture & events', paths: ['/theatre', '/music', '/sports', '/universities', '/events'] },
  { title: 'Plan & essentials', paths: ['/trip-builder', '/saved', '/budget', '/offers', '/transport', '/emergency', '/muslim'] },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [panel, setPanel] = useState<'menu' | 'search' | null>(null);
  const [dark, setDark] = useState(false);
  const [weather, setWeather] = useState<{ temp: number; code: number } | null>(null);
  const [currentLang, setCurrentLang] = useState(LANGUAGES[0]);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setMounted(true);
    const isDark = localStorage.getItem('taplon-dark') === 'true';
    setDark(isDark);
    document.documentElement.classList.toggle('dark', isDark);
    const savedLang = LANGUAGES.find(lang => lang.code === localStorage.getItem('taplon-lang'));
    if (savedLang) setCurrentLang(savedLang);
    const controller = new AbortController();
    fetch('https://api.open-meteo.com/v1/forecast?latitude=51.5074&longitude=-0.1278&current_weather=true', { signal: controller.signal })
      .then(response => response.json())
      .then(data => {
        if (Number.isFinite(data.current_weather?.temperature)) {
          setWeather({ temp: Math.round(data.current_weather.temperature), code: data.current_weather.weathercode });
        }
      }).catch(() => {});
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (document.getElementById('gt-script')) return;
    (window as any).googleTranslateElementInit = () => {
      new (window as any).google.translate.TranslateElement({ pageLanguage: 'en', autoDisplay: false }, 'google_translate_element');
    };
    const script = document.createElement('script');
    script.id = 'gt-script';
    script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    script.async = true;
    document.body.appendChild(script);
  }, []);

  useEffect(() => { setPanel(null); }, [pathname]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!panel || !mounted || !dialog) return;
    const body = document.body;
    const root = document.documentElement;
    const y = window.scrollY;
    const previous = { position: body.style.position, top: body.style.top, width: body.style.width, overflow: body.style.overflow, paddingRight: body.style.paddingRight };
    const scrollBehavior = root.style.scrollBehavior;
    const scrollbar = window.innerWidth - root.clientWidth;
    root.dataset.tapNavigationOpen = 'true';
    Object.assign(body.style, { position: 'fixed', top: `-${y}px`, width: '100%', overflow: 'hidden', paddingRight: `${scrollbar}px` });
    dialog.showModal();
    const target = panel === 'search'
      ? dialog.querySelector<HTMLInputElement>('input[name="q"]')
      : dialog.querySelector<HTMLButtonElement>('[data-dialog-close]');
    target?.focus({ preventScroll: true });
    return () => {
      dialog.close();
      delete root.dataset.tapNavigationOpen;
      Object.assign(body.style, previous);
      root.style.scrollBehavior = 'auto';
      window.scrollTo(0, y);
      root.style.scrollBehavior = scrollBehavior;
      openerRef.current?.focus({ preventScroll: true });
    };
  }, [panel, mounted]);

  function openPanel(next: 'menu' | 'search') {
    openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setPanel(next);
  }

  function toggleDark() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('taplon-dark', String(next));
  }

  function selectLang(code: string) {
    const lang = LANGUAGES.find(item => item.code === code);
    if (!lang || lang.code === currentLang.code) return;
    setCurrentLang(lang);
    localStorage.setItem('taplon-lang', lang.code);
    const value = lang.code === 'en' ? '; expires=Thu, 01 Jan 1970 00:00:00 UTC' : `/en/${lang.googleCode}`;
    document.cookie = `googtrans=${value}; path=/`;
    document.cookie = `googtrans=${value}; path=/; domain=${window.location.hostname}`;
    window.location.reload();
  }

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/');
  const linkLabel = (href: string, label: string) => href === '/food' ? 'Food & drink' : label;

  return (
    <>
      <div id="google_translate_element" style={{ display: 'none' }} />
      <header className="tap-navigation">
        <nav className="tap-nav-bar" aria-label="Main navigation">
          <Link href="/" className="tap-nav-brand" aria-label="TAP London home">
            <img src="/logo.jpg" alt="" width="40" height="40" />
            <span translate="no">TAP LONDON</span>
          </Link>
          <div className="tap-nav-actions">
            <button type="button" className="tap-nav-icon" aria-label="Open search" aria-haspopup="dialog" aria-expanded={panel === 'search'} aria-controls="tap-navigation-dialog" onClick={() => openPanel('search')}><Search size={20} aria-hidden="true" /></button>
            <button type="button" className="tap-nav-icon tap-nav-menu-button" aria-label="Open menu" aria-haspopup="dialog" aria-expanded={panel === 'menu'} aria-controls="tap-navigation-dialog" onClick={() => openPanel('menu')}><Menu size={21} aria-hidden="true" /></button>
          </div>
        </nav>
        <nav className="tap-nav-sections" aria-label="London sections">
          {primaryLinks.map(link => <Link key={link.href} href={link.href} aria-current={isActive(link.href) ? 'page' : undefined}>{linkLabel(link.href, link.label)}</Link>)}
        </nav>
      </header>

      {mounted && createPortal(
        <dialog id="tap-navigation-dialog" ref={dialogRef} className="tap-nav-dialog" aria-labelledby="tap-navigation-title" aria-modal="true"
          onCancel={event => { event.preventDefault(); setPanel(null); }} onClose={event => { if (!event.currentTarget.open) setPanel(null); }}
          onKeyDown={event => {
            if (event.key !== 'Tab') return;
            const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), summary'))
              .filter(element => element.getClientRects().length > 0 && getComputedStyle(element).visibility !== 'hidden');
            const first = controls[0];
            const last = controls[controls.length - 1];
            if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
          }}
          onClick={event => { if (event.target === event.currentTarget) setPanel(null); }}>
          <div className="tap-nav-panel">
            <div className="tap-nav-panel-top">
              <Link href="/" className="tap-nav-panel-brand" onClick={() => setPanel(null)} aria-label="TAP London home"><img src="/logo.jpg" alt="" width="40" height="40" /><span translate="no">TAP LONDON</span></Link>
              <button type="button" className="tap-nav-icon" data-dialog-close aria-label={panel === 'search' ? 'Close search' : 'Close menu'} onClick={() => setPanel(null)}><X size={21} aria-hidden="true" /></button>
            </div>
            <div className="tap-nav-panel-body">
              <p className="tap-nav-eyebrow">Your city guide</p>
              <h2 id="tap-navigation-title">{panel === 'search' ? 'Find your London.' : 'Explore London.'}</h2>
              <form action="/search" role="search" className="tap-nav-search" onSubmit={event => {
                event.preventDefault();
                const query = String(new FormData(event.currentTarget).get('q') || '').trim();
                if (query.length < 2) return;
                setPanel(null);
                router.push(`/search?q=${encodeURIComponent(query)}`);
              }}>
                <Search size={18} aria-hidden="true" />
                <input type="search" name="q" aria-label="Search London" placeholder="Places, food, hotels or areas" required minLength={2} maxLength={60} autoComplete="off" />
                <button type="submit" aria-label="Search London listings"><ArrowUpRight size={20} aria-hidden="true" /></button>
              </form>
              {panel === 'search' && <p className="tap-nav-search-hint">Search by venue name or London area, or start with a section below.</p>}
              <nav className="tap-nav-primary" aria-label="Browse London">
                {primaryLinks.map(link => <Link key={link.href} href={link.href} onClick={() => setPanel(null)} aria-current={isActive(link.href) ? 'page' : undefined}><span>{linkLabel(link.href, link.label)}</span><ArrowUpRight size={17} aria-hidden="true" /></Link>)}
              </nav>
              {panel === 'menu' && <>
                <nav className="tap-nav-more" aria-label="More London sections">
                  {moreGroups.map(group => <details key={group.title}>
                    <summary>{group.title}<ChevronDown size={18} aria-hidden="true" /></summary>
                    <div className="tap-nav-more-links">{group.paths.map(href => navLinks.find(link => link.href === href)!).map(link => <Link key={link.href} href={link.href} onClick={() => setPanel(null)} aria-current={isActive(link.href) ? 'page' : undefined} data-kind={link.color || undefined}><span>{link.label}</span><ArrowUpRight size={16} aria-hidden="true" /></Link>)}</div>
                  </details>)}
                </nav>
                <div className="tap-nav-preferences">
                  <div className="tap-nav-weather"><MapPin size={16} aria-hidden="true" /><span>London{weather && <> · {getWeatherEmoji(weather.code)} {weather.temp}°C</>}</span></div>
                  <div className="tap-nav-preference-row">
                    <label className="tap-nav-language"><span>Language</span><select aria-label="Language" value={currentLang.code} onChange={event => selectLang(event.target.value)}>{LANGUAGES.map(lang => <option key={lang.code} value={lang.code}>{lang.full}</option>)}</select></label>
                    <button type="button" className="tap-nav-theme" aria-label="Dark mode" aria-pressed={dark} onClick={toggleDark}>{dark ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}<span>{dark ? 'Light mode' : 'Dark mode'}</span></button>
                  </div>
                </div>
              </>}
            </div>
          </div>
        </dialog>, document.body)}
    </>
  );
}
