'use client';

import Image, { type ImageProps } from 'next/image';
import { useState } from 'react';

function PhotoAsset({ className = '', onLoad, onError, ...props }: ImageProps) {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  if (failed) return <span className="tap-photo-fallback" role={props.alt ? 'img' : undefined} aria-label={props.alt ? `Photo unavailable: ${props.alt}` : undefined} aria-hidden={props.alt ? undefined : true}>{props.alt && <span>Photo unavailable</span>}</span>;
  return <>
    {!ready && <span className="tap-photo-placeholder" aria-hidden="true" />}
    <Image {...props} className={`tap-photo ${className}`} data-photo-ready={ready ? 'true' : 'false'}
      onLoad={event => { setReady(true); onLoad?.(event); }}
      onError={event => { setFailed(true); onError?.(event); }} />
  </>;
}

export default function Photo(props: ImageProps) {
  const key = typeof props.src === 'string' ? props.src : 'src' in props.src ? props.src.src : props.src.default.src;
  return <PhotoAsset key={key} {...props} />;
}
