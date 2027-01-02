import { usePageTitle } from '../components/ui';
import { phonePhotos } from '../data/phonePhotos';

/** Who took the phone photos: each is under a free licence that asks for its author to be named */
export default function Credits() {
  usePageTitle('Photo credits');
  // models that share a photo are listed once
  const photos = phonePhotos.filter((p, i, all) => all.findIndex(q => q.source === p.source) === i);
  return (
    <div className="mx-auto max-w-4xl px-6 pt-28 pb-20 sm:pt-32">
      <h1 className="font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">Photo credits</h1>
      <p className="mt-4 max-w-2xl text-ink/65">
        The iPhone photos on this website are from Wikimedia Commons. We took out the background, the hands, the shop stickers and the
        security cables, and straightened them. The changed photos are shared under the same licence as the original.
      </p>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2">
        {photos.map(p => (
          <li key={p.key} className="flex gap-4 rounded-2xl border border-ink/10 bg-white p-4">
            <div className="grid h-24 w-14 shrink-0 place-items-center">
              <img src={`/phones/${p.key}.webp`} alt={`${p.model}, ${p.color}`} loading="lazy" className="max-h-full w-auto" />
            </div>
            <div className="min-w-0 text-sm">
              <div className="font-semibold text-ink">{phonePhotos.filter(q => q.source === p.source).map(q => `${q.model}, ${q.color}`).join(', ')}</div>
              <div className="mt-1 text-ink/65">Photo by {p.author}</div>
              <div className="mt-1"><a href={p.licenseUrl} target="_blank" rel="noopener" className="text-ink/65 underline underline-offset-2 hover:text-ink">{p.license}</a></div>
              <a href={p.source} target="_blank" rel="noopener" className="mt-1 block truncate text-ink/65 underline underline-offset-2 hover:text-ink">{p.title}</a>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
