import { ArrowLeft, BadgeCheck, BatteryFull, Check, ChevronRight, Cpu, HardDrive, MessageCircle, Monitor, ShieldCheck, Signal, Smartphone, Camera, Battery } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ItemVisual } from '../components/ItemVisual';
import { ConditionTag, ProductCard, PtaTag, Swatch, itemUrl } from '../components/ProductCard';
import { LiveBadge, WhatsAppIcon, usePageTitle } from '../components/ui';
import { useItem, useStock, type Item, type StockUnit } from '../lib/api';
import { priceText, storage, titleCase } from '../lib/format';
import { kindOf, modelLabel, parseModel } from '../lib/iphone';

const title = (i: Item) => (kindOf(i) === 'iphone' ? modelLabel(i) : i.name);
const kindLink = { iphone: ['/shop?kind=iphone', 'iPhones'], phone: ['/shop?kind=phone', 'Other phones'], accessory: ['/shop?kind=accessory', 'Accessories'] } as const;
import { site } from '../config/site';
import { buyMessage, contactMessage, waLink } from '../lib/whatsapp';

function specs(i: Item) {
  return [
    { Icon: HardDrive, label: 'Memory', value: [i.ramGb && `${i.ramGb}GB RAM`, i.storageGb && `${storage(i.storageGb)} storage`].filter(Boolean).join(' · ') },
    { Icon: Cpu, label: 'Processor', value: [i.chipset, i.cpuCores && `${i.cpuCores} cores`].filter(Boolean).join(' · ') },
    { Icon: Monitor, label: 'Display', value: [i.displaySize, i.displayResolution, i.refreshRateHz && `${i.refreshRateHz}Hz`].filter(Boolean).join(' · ') },
    { Icon: Camera, label: 'Camera', value: [i.rearCamera && `Rear ${i.rearCamera}`, i.frontCamera && `Front ${i.frontCamera}`].filter(Boolean).join(' · ') },
    { Icon: Battery, label: 'Battery', value: i.batteryCapacityMah ? `${i.batteryCapacityMah.toLocaleString()} mAh` : '' },
    { Icon: Smartphone, label: 'Software', value: i.operatingSystem ?? '' },
    { Icon: Signal, label: 'Network', value: i.network ?? '' },
    { Icon: ShieldCheck, label: 'Warranty', value: i.warranty ?? '' },
  ].filter(s => s.value);
}

function UnitPicker({ units, value, onChange }: { units: StockUnit[]; value: StockUnit | null; onChange: (u: StockUnit) => void }) {
  return (
    <div>
      <div className="mb-3 text-sm font-medium text-ink/70">Choose your phone <span className="text-ink/45">· {units.length} in stock</span></div>
      <div className="grid gap-2 sm:grid-cols-2">
        {units.map((u, n) => {
          const on = value?.id === u.id;
          return (
            <button key={u.id} onClick={() => onChange(u)}
              className={`relative flex items-center gap-3 rounded-2xl border p-3.5 text-left transition ${on ? 'border-ink bg-sand' : 'border-ink/15 bg-white hover:border-ink/40'}`}>
              <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${on ? 'border-ink bg-ink' : 'border-ink/30'}`}>{on && <Check className="h-3 w-3 text-white" />}</span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2"><ConditionTag condition={u.condition} /><PtaTag status={u.ptaStatus} short />{u.color && <Swatch color={u.color} />}<span className="truncate text-sm text-ink/85">{titleCase(u.color) || `Phone ${n + 1}`}</span></span>
                <span className="mt-1 flex items-center gap-1 text-xs text-ink/55">
                  {u.batteryHealthPercent != null ? <><BatteryFull className="h-3.5 w-3.5 text-emerald-700" />Battery health {u.batteryHealthPercent}%</> : u.condition === 'New' ? 'Brand new' : 'Ask us for battery health'}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function Product() {
  const { id } = useParams();
  const { item, loading, gone, error } = useItem(Number(id));
  const { items, updatedAt } = useStock();
  const [unit, setUnit] = useState<StockUnit | null>(null);
  const [img, setImg] = useState(0);
  usePageTitle(item ? title(item) : 'Item');

  useEffect(() => {
    if (!item) return;
    setUnit(u => item.units.find(x => x.id === u?.id) ?? item.units[0] ?? null);
  }, [item]);

  const related = useMemo(() => !item || !items ? [] :
    items.filter(i => i.id !== item.id && kindOf(i) === kindOf(item)).sort((a, b) => Math.abs((parseModel(a)?.rank ?? 0) - (parseModel(item)?.rank ?? 0)) - Math.abs((parseModel(b)?.rank ?? 0) - (parseModel(item)?.rank ?? 0))).slice(0, 4),
  [item, items]);

  if (loading) {
    return (
      <div className="mx-auto grid max-w-7xl gap-10 px-6 pt-36 lg:grid-cols-2">
        <div className="skeleton aspect-square rounded-2xl" />
        <div className="space-y-4"><div className="skeleton h-4 w-24 rounded" /><div className="skeleton h-12 w-3/4 rounded" /><div className="skeleton h-10 w-40 rounded" /><div className="skeleton h-40 rounded-2xl" /></div>
      </div>
    );
  }
  if (gone || error || !item) {
    return (
      <div className="mx-auto max-w-xl px-6 pt-44 text-center">
        <h1 className="font-display text-4xl font-bold text-ink">{gone ? 'Just sold!' : 'Something went wrong'}</h1>
        <p className="mt-3 text-ink/65">{gone ? 'This one has found a new owner. There may be another like it on the shelf.' : error}</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link to="/shop" className="rounded-full bg-ink px-6 py-3 font-semibold text-white">See what's in stock</Link>
          <a href={waLink(contactMessage('', 'I was looking at a phone on your website that is sold. Do you have another like it?'))} target="_blank" rel="noreferrer" className="rounded-full bg-wa px-6 py-3 font-semibold text-black">Ask on WhatsApp</a>
        </div>
      </div>
    );
  }

  const pageUrl = window.location.origin + itemUrl(item);
  const buy = waLink(buyMessage(item, item.isPhone ? unit : null, pageUrl));
  const ask = waLink(contactMessage('', `I have a question about the ${item.name} (${priceText(item.price)}).\n${pageUrl}`));
  const list = specs(item);

  return (
    <div className="mx-auto max-w-7xl px-6 pt-28 sm:pt-32">
      <nav className="flex items-center gap-1.5 text-sm text-ink/55">
        <Link to={kindLink[kindOf(item)][0]} className="inline-flex items-center gap-1 hover:text-ink"><ArrowLeft className="h-4 w-4" /> {kindLink[kindOf(item)][1]}</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="truncate">{title(item)}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.05fr_.95fr] lg:gap-16">
        {/* gallery */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-sand">
            <AnimatePresence mode="wait">
              <motion.div key={`${img}-${unit?.color ?? ''}`} initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.02 }} transition={{ duration: .35 }} className="absolute inset-0 p-10">
                <ItemVisual item={item} index={img} color={unit?.color} />
              </motion.div>
            </AnimatePresence>
          </div>
          {item.images.length > 1 && (
            <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
              {item.images.map((_, n) => (
                <button key={n} onClick={() => setImg(n)} className={`h-20 w-20 shrink-0 overflow-hidden rounded-2xl border bg-sand p-2 transition ${img === n ? 'border-ink' : 'border-ink/10 opacity-60 hover:opacity-100'}`}>
                  <ItemVisual item={item} index={n} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* details */}
        <div>
          <LiveBadge updatedAt={updatedAt} />
          <h1 className="mt-5 font-display text-4xl font-bold leading-tight tracking-tight text-ink sm:text-5xl">{title(item)}</h1>
          {(() => { const sub = [kindOf(item) !== 'iphone' && titleCase(item.brand), item.storageGb && storage(item.storageGb), item.colors.length === 1 && titleCase(item.colors[0])].filter(Boolean).join(' · '); return sub ? <p className="mt-2 text-lg text-ink/65">{sub}</p> : null; })()}
          <div className="mt-6 flex items-end gap-4">
            <div className="font-display text-4xl font-bold text-ink">{priceText(item.price)}</div>
            <div className="pb-1.5 text-sm text-ink/55">{item.inStock} in stock</div>
          </div>

          {item.isPhone && item.units.length > 0 && (
            <div className="mt-8">
              {item.units.length > 1
                ? <UnitPicker units={item.units} value={unit} onChange={setUnit} />
                : unit && (
                  <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-ink/10 bg-ink/[.03] p-4 text-sm text-ink/75">
                    <ConditionTag condition={unit.condition} />
                    <PtaTag status={unit.ptaStatus} />
                    {unit.color && <span className="inline-flex items-center gap-1.5"><Swatch color={unit.color} />{titleCase(unit.color)}</span>}
                    {unit.batteryHealthPercent != null && <span className="inline-flex items-center gap-1"><BatteryFull className="h-4 w-4 text-emerald-700" />Battery health {unit.batteryHealthPercent}%</span>}
                    {unit.osVersion && <span className="text-ink/55">{unit.osVersion}</span>}
                  </div>
                )}
            </div>
          )}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href={buy} target="_blank" rel="noreferrer"
              className="group relative inline-flex flex-1 items-center justify-center gap-3 overflow-hidden rounded-2xl bg-wa px-6 py-4 text-lg font-bold text-black transition hover:brightness-95">
              <WhatsAppIcon className="relative h-6 w-6" /><span className="relative">Buy on WhatsApp</span>
            </a>
            <a href={ask} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-2xl border border-ink/15 bg-ink/5 px-6 py-4 font-semibold text-ink transition hover:bg-ink/10">
              <MessageCircle className="h-5 w-5" /> Ask a question
            </a>
          </div>
          <p className="mt-3 text-sm text-ink/50">Opens WhatsApp with this phone's details filled in. No cart or account needed.</p>

          {item.description && <p className="mt-8 whitespace-pre-line leading-relaxed text-ink/75">{item.description}</p>}

          {kindOf(item) === 'iphone' && item.conditions.some(c => c !== 'New') && site.checks.length > 0 && (
            <div className="mt-10 rounded-2xl border border-ink/10 bg-panel p-6">
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-ink"><BadgeCheck className="h-5 w-5 text-emerald-700" /> Checked before it was listed</h2>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {site.checks.map(c => <li key={c} className="flex items-center gap-2 text-sm text-ink/75"><Check className="h-4 w-4 shrink-0 text-emerald-700" />{c}</li>)}
              </ul>
              <p className="mt-4 text-xs text-ink/50">Any other question? Ask us on WhatsApp.</p>
            </div>
          )}

          {list.length > 0 && (
            <div className="mt-10">
              <h2 className="font-display text-xl font-semibold text-ink">Specifications</h2>
              <dl className="mt-4 divide-y divide-ink/10 overflow-hidden rounded-2xl border border-ink/10 bg-panel">
                {list.map(s => (
                  <div key={s.label} className="flex items-center gap-4 px-5 py-4">
                    <s.Icon className="h-5 w-5 shrink-0 text-nova-soft" strokeWidth={1.6} />
                    <dt className="w-28 shrink-0 text-sm text-ink/55">{s.label}</dt>
                    <dd className="text-sm font-medium text-ink/90">{s.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-28">
          <h2 className="font-display text-3xl font-bold text-ink">{kindOf(item) === 'iphone' ? 'More iPhones in stock' : kindOf(item) === 'phone' ? 'More phones in stock' : 'More accessories'}</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((r, i) => <ProductCard key={r.id} item={r} index={i} />)}
          </div>
        </section>
      )}
    </div>
  );
}
