import { BatteryFull } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import type { Item } from '../lib/api';
import { bestBattery, isNew, priceText, ptaLabel, ptaStatuses, storage, titleCase } from '../lib/format';
import { finishColor, kindOf, modelLabel } from '../lib/iphone';
import { buyMessage, waLink } from '../lib/whatsapp';
import { ItemVisual } from './ItemVisual';
import { WhatsAppIcon } from './ui';

export function itemUrl(i: Pick<Item, 'id' | 'slug'>) {
  return `/item/${i.id}${i.slug ? `/${i.slug}` : ''}`;
}

export function ConditionTag({ condition }: { condition: string }) {
  const tone = condition === 'New' ? 'bg-ink text-white' : 'bg-white text-ink ring-1 ring-ink/15';
  const label = condition === 'Used' ? 'Used' : condition;
  return <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${tone}`}>{label}</span>;
}

/** Whether the phone is PTA approved, Non-PTA or JV */
export function PtaTag({ status, short = false }: { status: string | null | undefined; short?: boolean }) {
  const label = short ? status?.trim() || null : ptaLabel(status);
  if (!label) return null;
  const tone = status === 'PTA' ? 'bg-emerald-50 text-emerald-800 ring-emerald-700/25' : status === 'JV' ? 'bg-sky-50 text-sky-800 ring-sky-700/25' : 'bg-amber-50 text-amber-800 ring-amber-700/25';
  return <span className={`shrink-0 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-semibold ring-1 ${tone}`}>{label}</span>;
}

/** A dot in the iPhone's finish */
export function Swatch({ color, size = 'h-3.5 w-3.5' }: { color: string; size?: string }) {
  const hex = finishColor(color);
  return <span title={titleCase(color)} className={`inline-block shrink-0 rounded-full ring-1 ring-ink/25 ${size}`} style={{ background: hex ?? 'conic-gradient(#888,#ccc,#888)' }} />;
}

export function ProductCard({ item, index = 0 }: { item: Item; index?: number }) {
  const battery = bestBattery(item);
  const kind = kindOf(item);
  const firstUnit = item.units.length === 1 ? item.units[0] : null;
  return (
    <motion.article initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -40px 0px' }}
      transition={{ duration: 0.5, delay: (index % 4) * 0.07, ease: [0.22, 0.61, 0.36, 1] }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-ink/10 bg-white transition-[border-color,box-shadow,translate] duration-300 hover:-translate-y-1 hover:border-ink/25 hover:shadow-[0_14px_30px_-14px_rgba(23,21,15,.35)]">
      <Link to={itemUrl(item)} className="relative block aspect-[4/3] overflow-hidden bg-sand sm:aspect-[4/4]">
        <div className="absolute inset-0 px-6 pb-3 pt-10 transition-transform duration-500 ease-out group-hover:scale-[1.05] group-hover:-rotate-1"><ItemVisual item={item} /></div>
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {item.conditions.map(c => <ConditionTag key={c} condition={c} />)}
          {isNew(item) && <span className="rounded-md bg-nova px-2 py-0.5 text-xs font-semibold text-white">Just in</span>}
        </div>
        {item.isPhone && item.inStock <= 2 && <span className="absolute right-3 top-3 rounded-md bg-white px-2 py-0.5 text-xs font-semibold text-nova ring-1 ring-nova/30">{item.inStock === 1 ? 'Last one' : `Only ${item.inStock} left`}</span>}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        {kind !== 'iphone' && <div className="mb-1 text-sm text-ink/55">{titleCase(item.brand) || item.category || (kind === 'phone' ? 'Phone' : 'Accessory')}</div>}
        <Link to={itemUrl(item)} className="line-clamp-2 font-display text-lg font-semibold leading-snug text-ink hover:underline">{kind === 'iphone' ? modelLabel(item) : item.name}</Link>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink/60">
          {kind === 'phone' && item.ramGb ? <span>{item.ramGb}GB RAM</span> : null}
          {item.storageGb ? <span>{storage(item.storageGb)}</span> : null}
          {ptaStatuses(item).map(s => <PtaTag key={s} status={s} short={ptaStatuses(item).length > 1} />)}
          {kind === 'accessory' && <span>{item.inStock} in stock</span>}
          {battery != null && <span className="inline-flex items-center gap-1"><BatteryFull className="h-3.5 w-3.5 text-emerald-700" />{battery}%</span>}
          {item.colors.length > 0 && (
            <span className="inline-flex items-center gap-1.5">
              {item.colors.slice(0, 4).map(c => <Swatch key={c} color={c} />)}
              {item.colors.length === 1 && <span>{titleCase(item.colors[0])}</span>}
            </span>
          )}
        </div>
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div className="font-display text-xl font-bold text-ink">{priceText(item.price)}</div>
          <a href={waLink(buyMessage(item, firstUnit, window.location.origin + itemUrl(item)))}
            target="_blank" rel="noreferrer" aria-label={`Buy ${item.name} on WhatsApp`}
            className="inline-flex items-center gap-2 rounded-full bg-wa px-4 py-2.5 text-sm font-semibold text-black transition hover:brightness-95">
            <WhatsAppIcon className="h-4 w-4" /> Buy
          </a>
        </div>
      </div>
    </motion.article>
  );
}

export function CardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white">
      <div className="skeleton aspect-[4/3] sm:aspect-[4/4]" />
      <div className="space-y-3 p-5">
        <div className="skeleton h-5 w-3/4 rounded" />
        <div className="skeleton h-4 w-1/2 rounded" />
        <div className="flex justify-between pt-3"><div className="skeleton h-7 w-24 rounded" /><div className="skeleton h-10 w-20 rounded-full" /></div>
      </div>
    </div>
  );
}
