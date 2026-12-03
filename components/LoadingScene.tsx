import type { CSSProperties } from 'react';
import { loadingThemeForPath, type LoadingArtwork } from '@/lib/loadingThemes';

function Artwork({ kind }: { kind: LoadingArtwork }) {
  return <svg className="tap-scene-drawing" viewBox="0 0 280 180" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {kind === 'city' && <>
      <path className="tap-scene-line" d="M32 130h216M48 130V78h25v52m-17-52V60h9v18m25 52V98h27v32m7 0V68h30v62m-23-62V48h16v20m-8-20V30m26 100V90h31v40m11 0V73h24v57m-12-57V55" />
      <circle cx="139" cy="83" r="8" /><path d="M139 78v5l4 3M44 146c36-12 55 12 94 0s60 11 98 0" />
    </>}
    {kind === 'table' && <>
      <path d="M58 131h164M75 120h130c-1-34-27-58-65-58s-64 24-65 58Zm65-58V51m-9 0h18M90 144h100" />
      {[112,140,168].map((x,i) => <path className="tap-scene-steam" style={{ animationDelay: `${i * -.4}s` }} key={x} d={`M${x} 43c-10-12 10-15 0-28`} />)}
    </>}
    {kind === 'bag' && <>
      <path className="tap-scene-line" d="m81 64-9 83h136l-9-83H81Zm36 0V48a23 23 0 0 1 46 0v16" />
      <path d="M117 77v9m46-9v9m-51 24h56m-45 12h34" /><circle cx="117" cy="76" r="2" /><circle cx="163" cy="76" r="2" />
    </>}
    {kind === 'sound' && <>
      {[42,64,86,108,130,152,174,196,218,240].map((x,i) => <path className="tap-scene-wave" style={{ animationDelay: `${i * -.13}s` }} key={x} d={`M${x} ${78 - (i % 4) * 12}v${30 + (i % 4) * 24}`} strokeWidth="3" />)}
      <path d="M36 146h208" opacity=".35" />
    </>}
    {kind === 'key' && <>
      <g className="tap-scene-key"><circle cx="109" cy="72" r="29" /><circle cx="109" cy="72" r="10" /><path d="m130 93 52 52 12-12-10-10 9-9-12-12-9 9-21-21" /></g>
      <path d="M57 150h167M204 44v29m-9-19h18" opacity=".4" />
    </>}
    {kind === 'wheel' && <>
      <g className="tap-scene-wheel"><circle cx="140" cy="78" r="48" />{[0,60,120,180,240,300].map(angle => <g key={angle} transform={`rotate(${angle} 140 78)`}><path d="M140 78V30" /><circle cx="140" cy="30" r="6" /></g>)}</g>
      <path d="m140 78-32 77m32-77 32 77M89 155h102" /><circle cx="140" cy="78" r="5" />
    </>}
    {kind === 'leaf' && <>
      <g className="tap-scene-leaf"><path d="M140 149V56m0 60c-33 0-50-17-48-42 31 0 48 14 48 42Zm0-24c31 0 48-18 46-42-30 1-46 16-46 42Zm0-24c-17-12-19-31-6-48 18 13 20 31 6 48Z" /></g>
      <path d="M97 151h86" opacity=".4" />
    </>}
    {kind === 'stage' && <>
      <path d="M59 36h162v112H59V36Zm0 9c20 49 20 64 0 103m162-103c-20 49-20 64 0 103M59 36c23 27 55 35 81 35s58-8 81-35M76 148h128" />
      <path className="tap-scene-spotlight" d="m140 71-35 72h70l-35-72Z" opacity=".55" /><circle cx="140" cy="111" r="10" />
    </>}
    {kind === 'journey' && <>
      <path className="tap-scene-line" d="M44 135c49 0 39-88 96-88s44 88 96 88" />
      <circle cx="44" cy="135" r="6" /><circle cx="140" cy="47" r="6" /><circle cx="236" cy="135" r="6" />
      <path d="m125 113 15-27 15 27-15-6-15 6Zm15-6v24" />
    </>}
    {kind === 'book' && <>
      <path className="tap-scene-line" d="M140 59c-29-18-51-18-78-10v86c29-8 49-7 78 10 29-17 49-18 78-10V49c-27-8-49-8-78 10Zm0 0v86" />
      <path d="M81 68c16-2 27 0 41 6m-41 14c16-2 27 0 41 6m-41 14c16-2 27 0 41 6m36-40c14-6 25-8 41-6m-41 26c14-6 25-8 41-6m-41 26c14-6 25-8 41-6" opacity=".6" />
    </>}
    {kind === 'ball' && <>
      <circle cx="140" cy="90" r="55" /><g className="tap-scene-ball"><path d="m140 67 23 17-9 27h-28l-9-27 23-17Zm0-32v32m-52 6 29 11m-11 51 20-24m48 24-20-24m38-38-29 11" /></g>
    </>}
    {kind === 'help' && <><path d="M122 45h36v28h28v36h-28v28h-36v-28H94V73h28V45Z" /><circle cx="140" cy="91" r="70" opacity=".3" /></>}
  </svg>;
}

export default function LoadingScene({ section, compact = false, message }: { section?: string; compact?: boolean; message?: string }) {
  const theme = loadingThemeForPath(section);
  const style = { '--scene-bg': theme.background, '--scene-ink': theme.ink, '--scene-accent': theme.accent, '--scene-muted': theme.muted } as CSSProperties;
  return <section role="status" aria-live="polite" aria-atomic="true" data-loading-theme={theme.key} data-loading-template={theme.template}
    className={`tap-loading-scene${compact ? ' tap-loading-scene-compact' : ''}`} style={style}>
    <div className="tap-scene-frame" aria-hidden="true"><Artwork kind={theme.artwork} /><span className="tap-scene-caption">{theme.label}</span></div>
    <div className="tap-scene-copy"><span className="tap-scene-brand" translate="no">TAP LONDON</span><h2>{message || theme.title}</h2><p>{theme.description}</p>
      <span className="tap-scene-progress" aria-hidden="true"><span /></span><span className="tap-scene-note">Loading {theme.label.toLowerCase()}…</span>
    </div>
  </section>;
}
