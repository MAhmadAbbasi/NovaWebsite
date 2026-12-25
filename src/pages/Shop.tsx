import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CardSkeleton, ProductCard } from '../components/ProductCard';
import { LiveBadge, usePageTitle } from '../components/ui';
import { useStock } from '../lib/api';
import { applyFilters, emptyFilters, facets, type Filters, type Sort } from '../lib/filters';
import { storage } from '../lib/format';
import { kindOf, type Kind } from '../lib/iphone';
import { contactMessage, waLink } from '../lib/whatsapp';
import { EmptyShelf } from './Home';

const variantLabel: Record<string, string> = { base: 'Standard', mini: 'mini', Plus: 'Plus', Pro: 'Pro', 'Pro Max': 'Pro Max', e: 'e' };
const variantOrder = ['base', 'mini', 'e', 'Plus', 'Pro', 'Pro Max'];
const kindLabel: Record<Kind, string> = { iphone: 'iPhones', phone: 'Other phones', accessory: 'Accessories' };
const titles: Record<'' | Kind, [string, string]> = {
  '': ['In stock', 'now'],
  iphone: ['iPhones', 'in stock'],
  phone: ['Other phones', 'in stock'],
  accessory: ['Accessories', 'in stock'],
};

export default function Shop() {
  const { items, loading, error, updatedAt, retry } = useStock();
  const [params, setParams] = useSearchParams();

  const f: Filters = {
    q: params.get('q') ?? '',
    kind: (params.get('kind') as Filters['kind']) ?? '',
    gen: params.get('gen') ?? '',
    variant: (params.get('variant') as Filters['variant']) ?? '',
    brand: params.get('brand') ?? '',
    condition: params.get('condition') ?? '',
    storage: params.get('storage') ?? '',
    battery: params.get('battery') ?? '',
    sort: (params.get('sort') as Sort) || 'newest',
  };
  usePageTitle(f.kind ? kindLabel[f.kind] : 'Shop');
  const set = (patch: Partial<Filters>) => {
    const next = { ...f, ...patch };
    const p = new URLSearchParams();
    (Object.keys(next) as (keyof Filters)[]).forEach(k => { if (next[k] && next[k] !== emptyFilters[k]) p.set(k, String(next[k])); });
    setParams(p, { replace: true });
  };
  const dirty = (Object.keys(f) as (keyof Filters)[]).some(k => k !== 'sort' && k !== 'kind' && f[k] !== emptyFilters[k]);
  const all = useMemo(() => facets(items ?? []), [items]);
  const scoped = useMemo(() => facets((items ?? []).filter(i => !f.kind || kindOf(i) === f.kind)), [items, f.kind]);
  const shown = useMemo(() => applyFilters(items ?? [], f), [items, params]); // eslint-disable-line react-hooks/exhaustive-deps
  const iphoneFilters = f.kind === 'iphone';
  const phoneFilters = f.kind === 'iphone' || f.kind === 'phone' || (!f.kind && all.kinds.some(k => k !== 'accessory'));
  const [t1, t2] = titles[f.kind];
  const kindItems = (items ?? []).filter(i => !f.kind || kindOf(i) === f.kind);

  return (
    <div className="mx-auto max-w-7xl px-6 pt-28 sm:pt-32">
      <LiveBadge updatedAt={updatedAt} />
      <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">{t1} {t2}</h1>
      <p className="mt-3 max-w-xl text-ink/65">Everything here is on our shelf right now. Found the one? Tap <b>Buy</b> and we'll take it from there on WhatsApp.</p>

      {/* what kind of item */}
      <div className="mt-8 flex gap-2 overflow-x-auto pb-1">
        {(['', 'iphone', ...all.kinds.filter(k => k !== 'iphone')] as ('' | Kind)[]).map(k => (
          <button key={k || 'all'} onClick={() => set({ ...emptyFilters, kind: k, sort: f.sort })}
            className={`relative shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition ${f.kind === k ? 'bg-ink text-white' : 'bg-white text-ink/75 ring-1 ring-ink/15 hover:text-ink'}`}>
            <span className="relative">{k ? kindLabel[k] : 'Everything'}</span>
          </button>
        ))}
      </div>

      {/* iPhone models */}
      {iphoneFilters && scoped.gens.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {['', ...scoped.gens].map(g => (
            <button key={g || 'all'} onClick={() => set({ gen: g })}
              className={`shrink-0 rounded-full px-4 py-1.5 text-sm transition ${f.gen === g ? 'bg-nova/20 text-ink ring-1 ring-nova/60' : 'text-ink/65 ring-1 ring-ink/10 hover:text-ink'}`}>
              {g ? `iPhone ${g}` : 'All models'}
            </button>
          ))}
        </div>
      )}

      {/* filters */}
      <div className="glass z-30 mt-5 rounded-2xl p-3 shadow-xl shadow-black/20 lg:sticky lg:top-[5.25rem]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/50" />
            <input value={f.q} onChange={e => set({ q: e.target.value })} placeholder={f.kind === 'accessory' ? 'Search: charger, cover, AirPods…' : 'Search: 13 Pro, 256GB, Midnight…'} className="field !rounded-2xl !py-2.5 pl-11" aria-label="Search" />
          </label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5 lg:flex">
            {iphoneFilters && (
              <select value={f.variant} onChange={e => set({ variant: e.target.value as Filters['variant'] })} className="field !rounded-2xl !py-2.5 lg:w-32" aria-label="Variant">
                <option value="">Any variant</option>
                {variantOrder.filter(v => scoped.variants.includes(v as Filters['variant'])).map(v => <option key={v} value={v}>{variantLabel[v]}</option>)}
              </select>
            )}
            {!iphoneFilters && f.kind && scoped.brands.length > 1 && (
              <select value={f.brand} onChange={e => set({ brand: e.target.value })} className="field !rounded-2xl !py-2.5 lg:w-36" aria-label="Brand">
                <option value="">All brands</option>
                {scoped.brands.map(b => <option key={b}>{b}</option>)}
              </select>
            )}
            {phoneFilters && f.kind !== 'accessory' && (<>
              <select value={f.storage} onChange={e => set({ storage: e.target.value })} className="field !rounded-2xl !py-2.5 lg:w-32" aria-label="Storage">
                <option value="">Any storage</option>
                {scoped.storages.map(s => <option key={s} value={s}>{storage(s)}</option>)}
              </select>
              <select value={f.condition} onChange={e => set({ condition: e.target.value })} className="field !rounded-2xl !py-2.5 lg:w-36" aria-label="Condition">
                <option value="">Any condition</option>
                {scoped.conditions.map(c => <option key={c} value={c}>{c === 'Used' ? 'Pre-owned' : c}</option>)}
              </select>
              <select value={f.battery} onChange={e => set({ battery: e.target.value })} className="field !rounded-2xl !py-2.5 lg:w-36" aria-label="Battery health">
                <option value="">Any battery</option>
                {['80', '85', '90', '95'].map(b => <option key={b} value={b}>Battery {b}%+</option>)}
              </select>
            </>)}
            <select value={f.sort} onChange={e => set({ sort: e.target.value as Sort })} className="field col-span-2 !rounded-2xl !py-2.5 sm:col-span-1 lg:w-40" aria-label="Sort">
              <option value="newest">Newest first</option>
              {iphoneFilters && <option value="model">Newest model</option>}
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between text-sm text-ink/60">
        <span className="inline-flex items-center gap-2"><SlidersHorizontal className="h-4 w-4" />{items ? `${shown.length} of ${kindItems.length} listings` : 'Loading the stock…'}</span>
        {dirty && <button onClick={() => set({ ...emptyFilters, kind: f.kind })} className="inline-flex items-center gap-1 font-medium text-ink hover:text-nova-soft"><X className="h-4 w-4" /> Clear filters</button>}
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {loading && Array.from({ length: 8 }, (_, i) => <CardSkeleton key={i} />)}
        {shown.map((it, i) => <ProductCard key={it.id} item={it} index={i} />)}
      </div>

      {error && (
        <div className="mt-6 rounded-2xl border border-ink/10 bg-ink/5 p-10 text-center text-ink/70">
          We couldn't load the stock just now. <button onClick={() => retry()} className="font-semibold text-ink underline">Try again</button>
        </div>
      )}
      {items && kindItems.length === 0 && (f.kind === 'iphone' || !f.kind ? <EmptyShelf /> : (
        <div className="mt-6 rounded-2xl border border-ink/10 bg-ink/[.03] p-12 text-center">
          <p className="font-display text-2xl font-semibold text-ink">None on the shelf right now</p>
          <p className="mt-2 text-ink/65">Ask us on WhatsApp. We may be able to get one for you.</p>
        </div>
      ))}
      {items && kindItems.length > 0 && shown.length === 0 && (
        <div className="mt-6 rounded-2xl border border-ink/10 bg-ink/[.03] p-12 text-center">
          <p className="font-display text-2xl font-semibold text-ink">Not on the shelf right now</p>
          <p className="mt-2 text-ink/65">Tell us what you're looking for and we'll message you when one comes in.</p>
          <a href={waLink(contactMessage('', `I'm looking for ${f.kind === 'iphone' || f.gen ? `an iPhone ${[f.gen, f.variant && f.variant !== 'base' ? f.variant : '', f.storage && storage(Number(f.storage))].filter(Boolean).join(' ')}` : f.q || f.brand || 'something'}. Can you get it?`))} target="_blank" rel="noreferrer"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-wa px-6 py-3 font-semibold text-black">Ask on WhatsApp</a>
        </div>
      )}
    </div>
  );
}
