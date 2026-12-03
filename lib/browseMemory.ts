const TTL = 30 * 60 * 1000;
const PREFIX = 'tap-browse-v1:';
type Snapshot = { at: number; values: Record<string, unknown>; scrollY?: number };
export type ExploreOrigin = { href: string; scrollY: number; at: number };
const snapshots = new Map<string, Snapshot>();
const transient = new Map<string, { at: number; value: unknown }>();
const origins=new Map<string,ExploreOrigin>();
let pending: ExploreOrigin | null=null;
const sections = new Set(['places','food','shopping','nightlife','hotels','kids','muslim','hidden-gems','events','offers','music','theatre','sports','universities','parks','guides','trending','daytrips','budget','areas','services','transport','saved','search']);
function read<T>(key: string): T | null {
  try { return JSON.parse(sessionStorage.getItem(PREFIX + key) || 'null'); } catch { return null; }
}
function write(key: string, value: unknown) {
  try { sessionStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch { /* Browsing remains usable when storage is blocked. */ }
}
export function isBrowseHref(href: string): boolean {
  if (/^\/(?:\?[^#]*)?$/.test(href)) return true;
  return /^\/[a-z-]+(?:\?[^#]*)?$/.test(href) && sections.has(href.split('?')[0].slice(1));
}
export function isDetailHref(href: string): boolean {
  return /^\/(places|food|shopping|nightlife|hotels|kids|muslim|hidden-gems|events|offers|guides|brands)\/[^/?#]+(?:\?[^#]*)?$/.test(href);
}
function snapshot(scope: string): Snapshot {
  const value = snapshots.get(scope) || read<Snapshot>(scope);
  if (value && Number.isFinite(value.at) && Date.now() - value.at < TTL && value.values && typeof value.values === 'object') return value;
  return { at: Date.now(), values: {} };
}
export function readBrowseValue<T>(scope: string, key: string, fallback: T): T {
  const value = snapshot(scope).values[key];
  if (typeof fallback === 'string' && typeof value === 'string' && value.length <= 200) return value as T;
  if (typeof fallback === 'number' && typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 10000) return value as T;
  if (typeof fallback === 'boolean' && typeof value === 'boolean') return value as T;
  if (Array.isArray(fallback) && Array.isArray(value) && value.length <= 50 && value.every(v => typeof v === 'string')) return value as T;
  if (fallback === null && (value === null || (typeof value === 'string' && value.length<=200))) return value as T;
  return fallback;
}
export function writeBrowseValue(scope: string, key: string, value: unknown) {
  const next = { ...snapshot(scope), at: Date.now() };
  next.values = { ...next.values, [key]: value };
  snapshots.delete(scope); snapshots.set(scope,next);
  if (snapshots.size > 40) snapshots.delete(snapshots.keys().next().value!);
  write(scope,next);
}
export function cacheBrowseResults<T>(key: string, value: T) {
  transient.delete(key); transient.set(key,{ at: Date.now(), value });
  if (transient.size > 20) transient.delete(transient.keys().next().value!);
}
export function cachedBrowseResults<T>(key: string): T | null {
  const value=transient.get(key);
  return value && Date.now()-value.at < TTL ? value.value as T : null;
}
export function readExploreOrigin(detail: string): ExploreOrigin | null {
  const value=origins.get(detail.split('?')[0]) || read<ExploreOrigin>('origin:'+detail.split('?')[0]);
  return value && isBrowseHref(value.href) && Date.now()-value.at < TTL && Number.isFinite(value.scrollY) && value.scrollY>=0 ? value : null;
}
export function rememberExploreOrigin(from: string, to: string, scrollY: number) {
  if (!isDetailHref(to)) return;
  const origin=isBrowseHref(from) ? { href: from, scrollY: Math.max(0,scrollY), at: Date.now() } : readExploreOrigin(from);
  if (origin) {
    origins.set(to.split('?')[0],origin);
    if (origins.size>40) origins.delete(origins.keys().next().value!);
    write('origin:'+to.split('?')[0],origin);
  }
}
export function requestExploreRestore(origin: ExploreOrigin) {
  if (isBrowseHref(origin.href)) {pending={...origin,at:Date.now()};write('pending',pending);}
}
export function takeExploreRestore(href: string): ExploreOrigin | null {
  const value=pending || read<ExploreOrigin>('pending');
  if (!value || value.href!==href || !Number.isFinite(value.at) || Date.now()-value.at>120000 || !isBrowseHref(value.href) || !Number.isFinite(value.scrollY) || value.scrollY<0) return null;
  try { sessionStorage.removeItem(PREFIX+'pending'); } catch {}
  pending=null;
  return value;
}
