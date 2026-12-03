import Photo from './Photo';

export default function DirectoryPhoto({ item }: { item: any }) {
  if (!item.image) return <div className="h-full w-full bg-navy/10" />;
  return <div className="relative h-full w-full overflow-hidden">
    <Photo src={item.image} alt={item.imageIsIllustrative ? 'Illustrative image, not this venue' : item.name} fill unoptimized sizes="(max-width: 640px) 100vw, 33vw" />
    {item.imageIsIllustrative && <span className="absolute bottom-2 right-2 rounded bg-navy/85 px-2 py-1 text-[10px] text-white">Illustrative photo</span>}
  </div>;
}
