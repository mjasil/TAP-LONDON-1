'use client';

import Image, { type ImageProps } from 'next/image';
import { useCallback,useEffect,useRef,useState } from 'react';

const revealedSources=new Set<string>();

function PhotoAsset({ sourceKey,className = '', onLoad, onError, ...props }: ImageProps & {sourceKey:string}) {
  const [ready, setReady] = useState(false);
  const [reveal,setReveal]=useState(false);
  const imageRef=useRef<HTMLImageElement>(null);
  const marked=useRef(false);
  const markReady=useCallback(() => {
    if (marked.current) return;
    marked.current=true;setReveal(!revealedSources.has(sourceKey));setReady(true);
    revealedSources.add(sourceKey);
    if (revealedSources.size>500) revealedSources.delete(revealedSources.values().next().value!);
  },[sourceKey]);
  useEffect(() => {
    let active=true;
    const image=imageRef.current;
    if (image?.complete && image.naturalWidth>0) Promise.resolve(image.decode?.()).catch(()=>{}).then(()=>{if(active)markReady();});
    return () => {active=false;};
  },[markReady]);
  const [failed, setFailed] = useState(false);
  if (failed) return <span className="tap-photo-fallback" role={props.alt ? 'img' : undefined} aria-label={props.alt ? `Photo unavailable: ${props.alt}` : undefined} aria-hidden={props.alt ? undefined : true}>{props.alt && <span>Photo unavailable</span>}</span>;
  return <>
    {!ready && <span className="tap-photo-placeholder" aria-hidden="true" />}
    <Image {...props} ref={imageRef} className={`tap-photo ${className}`} data-photo-ready={ready ? 'true' : 'false'} data-photo-reveal={reveal ? 'true' : 'false'}
      onLoad={event => { markReady(); onLoad?.(event); }}
      onError={event => { setFailed(true); onError?.(event); }} />
  </>;
}

export default function Photo(props: ImageProps) {
  const key = typeof props.src === 'string' ? props.src : 'src' in props.src ? props.src.src : props.src.default.src;
  return <PhotoAsset key={key} sourceKey={key} {...props} />;
}
