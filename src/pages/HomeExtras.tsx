import { ArrowRight, BatteryCharging, Camera, Feather, Maximize2, Minimize2, Scale, Wallet } from 'lucide-react';
import { AnimatePresence, animate, motion, useInView } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { IPhoneBack } from '../components/IPhoneArt';
import { itemUrl } from '../components/ProductCard';
import { SectionHeading, WhatsAppIcon } from '../components/ui';
import { useStock, type Item } from '../lib/api';
import { priceText } from '../lib/format';
import { kindOf, parseModel } from '../lib/iphone';
import { contactMessage, waLink } from '../lib/whatsapp';

const pm = (name: string) => parseModel({ name, model: null });

/** The iPhones in stock whose model is one of the names ("iPhone 13 Pro") */
function inStock(items: Item[] | null, names: string[]): Item[] {
  const want = new Set(names.map(n => pm(n)?.label));
  return (items ?? []).filter(i => kindOf(i) === 'iphone' && want.has(parseModel(i)?.label));
}

/* ------------------------------------------------------------------------------------------------------------ */
/* The iPhone timeline: one model a year, in the finish it launched in                                          */
/* ------------------------------------------------------------------------------------------------------------ */

const timeline = [
  { year: 2017, name: 'iPhone X', color: 'Space Gray', line: 'Face ID and the edge-to-edge OLED display arrive.' },
  { year: 2018, name: 'iPhone XR', color: 'Coral', line: 'A Liquid Retina display and six bright colours.' },
  { year: 2019, name: 'iPhone 11 Pro', color: 'Midnight Green', line: 'The first triple camera, and Night mode.' },
  { year: 2020, name: 'iPhone 12 Pro', color: 'Pacific Blue', line: 'Flat edges return, with 5G and MagSafe.' },
  { year: 2021, name: 'iPhone 13 Pro', color: 'Sierra Blue', line: 'A 120Hz ProMotion display and Cinematic mode.' },
  { year: 2022, name: 'iPhone 14 Pro', color: 'Deep Purple', line: 'Dynamic Island and a 48MP main camera.' },
  { year: 2023, name: 'iPhone 15 Pro', color: 'Natural Titanium', line: 'A titanium frame, the Action button and USB-C.' },
  { year: 2024, name: 'iPhone 16 Pro', color: 'Desert Titanium', line: 'Camera Control and bigger displays.' },
  { year: 2025, name: 'iPhone 17', color: 'Sage', line: 'ProMotion comes to the standard iPhone.' },
];

export function Timeline() {
  const { items } = useStock();
  return (
    <section className="pt-20">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading title="Every iPhone from X to 17" sub="One for each year, in the colour it came out in. Ask us about any model, even if it isn't listed here." />
      </div>
      <div className="mt-8 flex snap-x gap-4 overflow-x-auto px-6 pb-4 [scrollbar-width:thin] sm:px-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]">
        {timeline.map(t => {
          const have = inStock(items, [t.name]);
          return (
            <motion.div key={t.year} initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '0px -40px 0px 0px' }}
              transition={{ duration: .5, delay: (timeline.indexOf(t) % 5) * .07 }}
              className="group w-64 shrink-0 snap-start rounded-2xl border border-ink/10 bg-white p-5 transition hover:-translate-y-1 hover:border-ink/25">
              <div className="flex items-baseline justify-between">
                <span className="font-display text-lg font-bold text-ink">{t.name}</span>
                <span className="text-sm text-ink/50">{t.year}</span>
              </div>
              <div className="mt-4 h-44 rounded-xl bg-sand py-4">
                <IPhoneBack model={pm(t.name)} color={t.color} className="mx-auto h-full transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-105" />
              </div>
              <p className="mt-4 min-h-12 text-sm text-ink/70">{t.line}</p>
              <div className="mt-4">
                {have.length > 0 ? (
                  <Link to={`/shop?gen=${encodeURIComponent(pm(t.name)!.gen)}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink underline underline-offset-4">
                    {have.reduce((n, x) => n + x.inStock, 0)} in stock <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <a href={waLink(contactMessage('', `Do you have an ${t.name} (or another iPhone ${pm(t.name)!.gen})?`))} target="_blank" rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-wa-dark">
                    <WhatsAppIcon className="h-4 w-4" /> Ask about this model
                  </a>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------------------------------------------------ */
/* iPhone finder: two questions, a suggestion                                                                    */
/* ------------------------------------------------------------------------------------------------------------ */

type Need = 'camera' | 'battery' | 'light' | 'value';
type Size = 'compact' | 'any' | 'big';

const needs: { v: Need; label: string; Icon: typeof Camera }[] = [
  { v: 'camera', label: 'The best camera', Icon: Camera },
  { v: 'battery', label: 'All-day battery', Icon: BatteryCharging },
  { v: 'light', label: 'Small & light', Icon: Feather },
  { v: 'value', label: 'Best value', Icon: Wallet },
];
const sizes: { v: Size; label: string; Icon: typeof Camera }[] = [
  { v: 'compact', label: 'Fits one hand', Icon: Minimize2 },
  { v: 'any', label: "Don't mind", Icon: Scale },
  { v: 'big', label: 'Big screen', Icon: Maximize2 },
];

/** Our suggestions: [top pick, then alternatives] with the finish to show them in */
const picks: Record<Need, Record<Size, [string, string][]>> = {
  camera: {
    compact: [['iPhone 15 Pro', 'Natural Titanium'], ['iPhone 14 Pro', 'Deep Purple'], ['iPhone 13 Pro', 'Sierra Blue']],
    any: [['iPhone 16 Pro', 'Desert Titanium'], ['iPhone 15 Pro', 'Natural Titanium'], ['iPhone 14 Pro', 'Deep Purple']],
    big: [['iPhone 16 Pro Max', 'Desert Titanium'], ['iPhone 15 Pro Max', 'Natural Titanium'], ['iPhone 14 Pro Max', 'Deep Purple']],
  },
  battery: {
    compact: [['iPhone 15', 'Pink'], ['iPhone 13', 'Midnight'], ['iPhone 16e', 'White']],
    any: [['iPhone 16', 'Ultramarine'], ['iPhone 15', 'Pink'], ['iPhone 13', 'Midnight']],
    big: [['iPhone 16 Pro Max', 'Desert Titanium'], ['iPhone 15 Plus', 'Green'], ['iPhone 14 Plus', 'Purple']],
  },
  light: {
    compact: [['iPhone 13 mini', 'Pink'], ['iPhone 12 mini', 'Purple'], ['iPhone SE', 'Starlight']],
    any: [['iPhone 13 mini', 'Pink'], ['iPhone 15', 'Pink'], ['iPhone 12 mini', 'Purple']],
    big: [['iPhone 15 Plus', 'Green'], ['iPhone 14 Plus', 'Purple'], ['iPhone 16 Plus', 'Ultramarine']],
  },
  value: {
    compact: [['iPhone 12 mini', 'Purple'], ['iPhone 13 mini', 'Pink'], ['iPhone SE', 'Starlight']],
    any: [['iPhone 13', 'Midnight'], ['iPhone 12', 'Blue'], ['iPhone 11', 'Purple']],
    big: [['iPhone 14 Plus', 'Purple'], ['iPhone 13 Pro Max', 'Sierra Blue'], ['iPhone 11 Pro Max', 'Midnight Green']],
  },
};

export function Finder() {
  const { items } = useStock();
  const [need, setNeed] = useState<Need | null>(null);
  const [size, setSize] = useState<Size | null>(null);
  const list = need && size ? picks[need][size] : null;
  const matches = useMemo(() => (list ? inStock(items, list.map(p => p[0])) : []), [items, list]);
  const choice = <T extends string>(opts: { v: T; label: string; Icon: typeof Camera }[], value: T | null, set: (v: T) => void) => (
    <div className="flex flex-wrap gap-2">
      {opts.map(o => (
        <button key={o.v} type="button" onClick={() => set(o.v)} aria-pressed={value === o.v}
          className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition active:scale-95 ${value === o.v ? 'border-ink bg-ink text-white' : 'border-ink/15 bg-white text-ink/80 hover:border-ink/40'}`}>
          <o.Icon className="h-4 w-4" /> {o.label}
        </button>
      ))}
    </div>
  );
  return (
    <section className="mx-auto max-w-7xl px-6 pt-20">
      <div className="grid gap-10 rounded-2xl border border-ink/10 p-6 sm:p-10 lg:grid-cols-2">
        <div>
          <SectionHeading title="Not sure which iPhone to get?" sub="Answer two questions and we'll suggest a model. It's the same advice we'd give you in the shop." />
          <div className="mt-8 space-y-6">
            <div>
              <div className="mb-3 font-medium text-ink">What matters most to you?</div>
              {choice(needs, need, setNeed)}
            </div>
            <motion.div animate={{ opacity: need ? 1 : 0.4 }} transition={{ duration: .3 }}>
              <div className="mb-3 font-medium text-ink">What screen size do you like?</div>
              {choice(sizes, size, v => need && setSize(v))}
            </motion.div>
          </div>
        </div>
        <div className="overflow-hidden rounded-2xl bg-sand p-6">
          <AnimatePresence mode="wait">
          {!list ? (
            <motion.div key="empty" exit={{ opacity: 0, y: -10 }} className="grid h-full min-h-64 place-items-center text-center">
              <div>
                <div className="flex justify-center gap-3">
                  {([['iPhone 13', 'Midnight'], ['iPhone 15', 'Pink'], ['iPhone 13 Pro', 'Sierra Blue']] as const).map(([n, c], i) => (
                    <div key={c} className={`h-32 ${i === 1 ? 'animate-float' : 'animate-float-late'}`}>
                      <IPhoneBack model={pm(n)} color={c} className="h-full" />
                    </div>
                  ))}
                </div>
                <p className="mt-6 text-ink/60">Answer both questions to see our suggestion.</p>
              </div>
            </motion.div>
          ) : (
            <motion.div key={`${need}-${size}`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: .35 }}>
              <div className="text-sm font-semibold text-nova">We'd suggest</div>
              <div className="mt-3 grid grid-cols-[auto_1fr] items-center gap-6">
                <motion.div initial={{ rotate: -12, scale: .85 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 180, damping: 14 }} className="h-48">
                  <IPhoneBack model={pm(list[0][0])} color={list[0][1]} className="h-full" />
                </motion.div>
                <div>
                  <div className="font-display text-3xl font-bold text-ink">{list[0][0]}</div>
                  <div className="mt-2 text-ink/70">Also worth a look: {list.slice(1).map(p => p[0]).join(' or ')}.</div>
                </div>
              </div>
              <div className="mt-6 border-t border-ink/10 pt-5">
                {matches.length > 0 ? (
                  <>
                    <div className="text-sm font-semibold text-ink">In stock now</div>
                    <div className="mt-3 space-y-2">
                      {matches.slice(0, 3).map(m => (
                        <Link key={m.id} to={itemUrl(m)} className="flex items-center justify-between rounded-xl bg-white px-4 py-3 text-sm ring-1 ring-ink/10 transition hover:ring-ink/30">
                          <span className="font-semibold text-ink">{parseModel(m)?.label}{m.storageGb ? ` · ${m.storageGb >= 1024 ? '1TB' : `${m.storageGb}GB`}` : ''}</span>
                          <span className="text-ink/70">{priceText(m.price)} <ArrowRight className="ml-1 inline h-3.5 w-3.5" /></span>
                        </Link>
                      ))}
                    </div>
                  </>
                ) : (
                  <a href={waLink(contactMessage('', `I'm looking for an ${list[0][0]} (or ${list.slice(1).map(p => p[0]).join(' / ')}). Do you have one?`))} target="_blank" rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-wa px-5 py-3 font-semibold text-black transition hover:brightness-95">
                    <WhatsAppIcon className="h-5 w-5" /> Ask if we have one
                  </a>
                )}
              </div>
            </motion.div>
          )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------------------------------------------------ */
/* Battery health, explained with a slider                                                                       */
/* ------------------------------------------------------------------------------------------------------------ */

function tier(v: number) {
  if (v >= 95) return { name: 'Like new', color: '#15803d', text: 'Lasts a full day, the same as a new phone.' };
  if (v >= 88) return { name: 'Very good', color: '#4d7c0f', text: 'Hardly used. In a normal day you won\'t notice a difference.' };
  if (v >= 80) return { name: 'Good', color: '#b45309', text: 'Still in Apple\'s normal range. If you use the phone a lot you may need to charge a little sooner.' };
  return { name: 'Needs a new battery soon', color: '#b91c1c', text: 'Below 80% the iPhone itself recommends a battery service. We always say so on the listing.' };
}

export function BatteryLab() {
  const { items } = useStock();
  const [v, setV] = useState(90);
  const t = tier(v);
  // the battery fills up the first time it is seen, and the number counts up with it
  const box = useRef<HTMLDivElement>(null);
  const shown = useInView(box, { once: true, margin: '0px 0px -80px 0px' });
  const [shownNum, setShownNum] = useState<number | null>(0);
  const touched = useRef(false);
  useEffect(() => {
    if (!shown || touched.current) return;
    const c = animate(0, 90, { duration: 1, ease: 'easeOut', onUpdate: x => { if (!touched.current) setShownNum(Math.round(x)); }, onComplete: () => setShownNum(null) });
    return () => c.stop();
  }, [shown]);
  const count = (items ?? []).filter(i => kindOf(i) === 'iphone')
    .reduce((n, i) => n + i.units.filter(u => u.condition === 'New' || (u.batteryHealthPercent ?? 0) >= v).length, 0);
  return (
    <section className="mx-auto max-w-7xl px-6 pt-20">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <SectionHeading title="What does battery health mean?"
            sub="You'll see a battery health number on every used iPhone we list. Move the slider to see what it means day to day." />
          <div className="mt-8">
            <input type="range" min={70} max={100} value={v} onChange={e => { touched.current = true; setShownNum(null); setV(Number(e.target.value)); }} aria-label="Battery health"
              className="h-2 w-full cursor-pointer appearance-none rounded-full"
              style={{ background: `linear-gradient(90deg, ${t.color} ${((v - 70) / 30) * 100}%, rgba(23,21,15,.12) 0)` }} />
            <div className="mt-2 flex justify-between text-xs text-ink/50"><span>70%</span><span>80%</span><span>90%</span><span>100%</span></div>
          </div>
          {items && (
            <Link to={`/shop?kind=iphone&battery=${v}`} className="mt-6 inline-flex items-center gap-2 font-semibold text-ink underline underline-offset-4">
              {count > 0 ? `${count} iPhone${count === 1 ? '' : 's'} in stock at ${v}% or more` : 'See the iPhones in stock'}
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
        <div ref={box} className="mx-auto w-full max-w-md rounded-2xl border border-ink/10 bg-sand p-8 sm:p-10">
          <div className="mx-auto flex w-full max-w-[17rem] items-center">
            <div className="relative h-28 flex-1 rounded-[1.4rem] border-[3px] border-ink/70 p-1.5">
              <motion.div className="h-full rounded-[1rem]" initial={{ width: '0%' }} animate={shown ? { width: `${v}%`, backgroundColor: t.color } : {}}
                transition={{ type: 'spring', stiffness: 120, damping: 18 }} />
            </div>
            <div className="ml-1 h-9 w-2 rounded-r-md bg-ink/70" />
          </div>
          <div className="mt-6 text-center">
            <div className="font-display text-4xl font-bold tabular-nums text-ink">{shownNum ?? v}%</div>
            <AnimatePresence mode="wait">
              <motion.div key={t.name} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .2 }}>
                <div className="mt-1 font-semibold" style={{ color: t.color }}>{t.name}</div>
                <p className="mt-2 text-ink/70">{t.text}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
