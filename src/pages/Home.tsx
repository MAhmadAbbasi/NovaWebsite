import { ArrowRight, BatteryCharging, Check, Clock, MapPin, MessageCircle, Plug, ScanLine, Store } from 'lucide-react';
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { useState, type PointerEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { IPhoneBack, IPhoneFront } from '../components/IPhoneArt';
import { CardSkeleton, ProductCard, Swatch, itemUrl } from '../components/ProductCard';
import { LiveBadge, Reveal, SectionHeading, WhatsAppIcon, usePageTitle } from '../components/ui';

/** Hero lines come up one after another when the page opens */
const rise = (i: number) => ({
  initial: { opacity: 0, y: 22 }, animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay: 0.08 + i * 0.09, ease: [0.22, 0.61, 0.36, 1] as const },
});
import { site } from '../config/site';
import { useStock, type Item } from '../lib/api';
import { money, priceText, storage } from '../lib/format';
import { kindOf, modelLabel, parseModel, phonePhoto, type IphoneModel, type Kind } from '../lib/iphone';
import { contactMessage, waLink } from '../lib/whatsapp';
import { BatteryLab, Finder, Timeline } from './HomeExtras';

/** Finishes to try on the hero iPhone while the shop has none in stock to show */
const showcase = ['Natural Titanium', 'Desert Titanium', 'Blue Titanium', 'White Titanium', 'Black Titanium'];

/** The stock of one kind */
function useKind(kind: Kind) {
  const s = useStock();
  return { ...s, items: s.items ? s.items.filter(i => kindOf(i) === kind) : null };
}

/** The models that run along the bottom of the hero */
const strip = ['iPhone X', 'iPhone XR', 'iPhone 11', 'iPhone 12', 'iPhone 13', 'iPhone 14', 'iPhone 15', 'iPhone 16', 'iPhone 17', 'iPhone Air'];

/** A small label that pops in next to the phones and then bobs */
function Chip({ children, className, delay, bob = 0 }: { children: ReactNode; className: string; delay: number; bob?: number }) {
  return (
    <motion.div initial={{ opacity: 0, scale: .6, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 18, delay }}
      className={`absolute z-20 ${className}`}>
      <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 4 + bob, repeat: Infinity, ease: 'easeInOut', delay: bob }}
        className="flex items-center gap-2 whitespace-nowrap rounded-xl bg-white px-3 py-2 text-sm font-semibold text-ink shadow-[0_8px_24px_-8px_rgba(23,21,15,.25)] ring-1 ring-ink/10">
        {children}
      </motion.div>
    </motion.div>
  );
}

function Hero() {
  const { items, updatedAt } = useKind('iphone');
  // the hero shows the newest iPhone in stock, in its own finish
  const star: Item | undefined = items?.[0];
  const model = star ? parseModel(star) : parseModel({ name: 'iPhone 15 Pro', model: null });
  // the finishes the visitor can switch between: the real ones of the iPhone shown, or a showcase when there is none
  const finishes = star ? star.colors : showcase;
  const [picked, setPicked] = useState<string | null>(null);
  const color = picked && finishes.includes(picked) ? picked : star ? (star.units[0]?.color ?? star.colors[0] ?? null) : showcase[0];
  // real photos of the back: the iPhone shown and, beside it, the next one in stock (or one from the showcase)
  const real = phonePhoto(model, color) != null;
  const other = (m: IphoneModel | null) => m != null && phonePhoto(m) != null && phonePhoto(m) !== phonePhoto(model);
  const second = (items ?? []).map(parseModel).find(other)
    ?? ['17 Pro', '16', '15 Pro'].map(n => parseModel({ name: `iPhone ${n}`, model: null })).find(other) ?? null;
  const units = items?.reduce((n, i) => n + i.inStock, 0) ?? 0;
  const battery = star?.units.find(u => u.batteryHealthPercent != null)?.batteryHealthPercent ?? null;

  // the phones lean towards the mouse
  const mx = useMotionValue(0), my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 120, damping: 18 }), sy = useSpring(my, { stiffness: 120, damping: 18 });
  const tiltY = useTransform(sx, [-1, 1], [-10, 10]), tiltX = useTransform(sy, [-1, 1], [8, -8]);
  const nearX = useTransform(sx, [-1, 1], [-14, 14]), nearY = useTransform(sy, [-1, 1], [-10, 10]);
  const farX = useTransform(sx, [-1, 1], [8, -8]), farY = useTransform(sy, [-1, 1], [6, -6]);
  const blobX = useTransform(sx, [-1, 1], [-22, 22]), blobY = useTransform(sy, [-1, 1], [-16, 16]);
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
    my.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const onLeave = () => { mx.set(0); my.set(0); };

  return (
    <section className="relative overflow-hidden bg-sand pt-28 sm:pt-32">
      {/* a faint big word behind everything */}
      <motion.span aria-hidden initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 1.2, delay: .2 }}
        className="pointer-events-none absolute -right-8 bottom-16 hidden select-none font-display text-[15rem] font-bold leading-none text-ink/[.03] lg:block">
        iPhone
      </motion.span>

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-6 pb-14 lg:grid-cols-2 lg:pb-16">
        <div>
          <motion.div {...rise(0)}><LiveBadge updatedAt={updatedAt} /></motion.div>
          <motion.h1 {...rise(1)} className="mt-4 font-display text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-[3.6rem]">
            New and used{' '}
            <span className="relative inline-block text-nova">
              iPhones
              {/* a hand-drawn line under the word */}
              <svg aria-hidden viewBox="0 0 220 24" preserveAspectRatio="none" className="absolute -bottom-2 left-0 h-3 w-full sm:h-4">
                <motion.path d="M4 16 C 50 6, 110 4, 150 10 S 205 18, 216 8" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round"
                  initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: .9, delay: .75, ease: 'easeInOut' }} />
              </svg>
            </span>
            <br className="hidden sm:block" /> in Bahawalpur
          </motion.h1>
          <motion.p {...rise(2)} className="mt-6 max-w-xl text-[17px] leading-relaxed text-ink/70">
            We check every used iPhone in the shop and list it with its battery health and condition. The phones on this
            page are the ones on our shelf today. See one you like? Message us on WhatsApp and we'll keep it aside for you.
          </motion.p>
          <motion.div {...rise(3)} className="mt-8 flex flex-wrap gap-3">
            <Link to="/shop?kind=iphone" className="group inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 font-semibold text-white transition hover:bg-ink/85 active:scale-[.97]">
              See iPhones in stock <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <a href={waLink(contactMessage('', 'Hi, I am looking for an iPhone.'))} target="_blank" rel="noreferrer"
              className="group inline-flex items-center gap-2 rounded-full bg-wa px-6 py-3.5 font-semibold text-black transition hover:brightness-95 active:scale-[.97]">
              <WhatsAppIcon className="h-5 w-5 transition-transform group-hover:-rotate-12" /> Message us
            </a>
          </motion.div>
          <ul className="mt-10 grid max-w-lg gap-3 text-[15px] text-ink/75 sm:grid-cols-2">
            {[
              items && units > 0 ? `${units} iPhone${units === 1 ? '' : 's'} in stock right now` : 'Every iPhone from X to 17',
              'Battery health on every used phone',
              'Check it in the shop before you pay',
              'Chargers, cables and covers too',
            ].map((t, i) => (
              <motion.li key={t} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .45, delay: .55 + i * .08 }} className="flex gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-nova" strokeWidth={3} />{t}
              </motion.li>
            ))}
          </ul>
        </div>

        {/* the newest iPhone in stock (the back) and another beside it, leaning towards the mouse */}
        <div>
          <div onPointerMove={onMove} onPointerLeave={onLeave} className="relative mx-auto h-[26rem] w-full max-w-md [perspective:1000px] sm:h-[30rem]">
            {/* the orange circle behind the phones */}
            <motion.div style={{ x: blobX, y: blobY }} className="absolute inset-0 grid place-items-center">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 90, damping: 16, delay: .1 }}
                className="aspect-square w-[96%] rounded-full bg-nova/90" />
            </motion.div>
            <motion.div initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1, delay: .3 }}
              className="absolute inset-[4%] rounded-full border-2 border-dashed border-ink/15" >
              <motion.div className="h-full w-full" animate={{ rotate: 360 }} transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}>
                <span className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink" />
              </motion.div>
            </motion.div>
            <div className="absolute inset-x-10 bottom-3 h-6 rounded-[100%] bg-ink/20 blur-xl" />

            <motion.div style={{ rotateX: tiltX, rotateY: tiltY }} className="absolute inset-0 [transform-style:preserve-3d]">
              {/* the two phones slide in, then float gently; a new colour fades in */}
              <motion.div style={{ x: farX, y: farY }} className="absolute left-[6%] top-[8%] h-[82%]">
                <motion.div initial={{ opacity: 0, x: -50, rotate: -14 }} animate={{ opacity: 1, x: 0, rotate: -6 }} transition={{ duration: .9, delay: .25, ease: [0.22, 0.61, 0.36, 1] }} className="h-full">
                  <div className="h-full animate-float">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.div key={color ?? ''} className="h-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .35 }}>
                        {real && second
                          ? <IPhoneBack model={second} className="h-full drop-shadow-[0_20px_30px_rgba(23,21,15,.25)]" />
                          : <IPhoneFront model={model} color={color} className="h-full drop-shadow-[0_20px_30px_rgba(23,21,15,.25)]" />}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </motion.div>
              </motion.div>
              <motion.div style={{ x: nearX, y: nearY }} className="absolute right-[4%] top-[3%] h-[86%]">
                <motion.div initial={{ opacity: 0, x: 50, rotate: 16 }} animate={{ opacity: 1, x: 0, rotate: 6 }} transition={{ duration: .9, delay: .4, ease: [0.22, 0.61, 0.36, 1] }} className="h-full">
                  <div className="h-full animate-float-late">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.div key={color ?? ''} className="h-full" initial={{ opacity: 0, scale: .97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: .35 }}>
                        <IPhoneBack model={model} color={color} className="h-full drop-shadow-[0_24px_34px_rgba(23,21,15,.3)]" />
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </motion.div>
              </motion.div>
            </motion.div>

            {/* little labels around the phones */}
            <Chip delay={1.1} className="left-0 top-[14%] sm:-left-4">
              <BatteryCharging className="h-4 w-4 text-emerald-700" /> Battery {battery != null ? `${battery}%` : 'health listed'}
            </Chip>
            <Chip delay={1.3} bob={1} className="-right-1 top-[46%] sm:-right-6">
              <ScanLine className="h-4 w-4 text-nova" /> Checked in shop
            </Chip>
            <Chip delay={1.5} bob={2} className="bottom-[10%] left-[4%]">
              <WhatsAppIcon className="h-4 w-4 text-wa-dark" /> Buy on WhatsApp
            </Chip>
          </div>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .5, delay: .9 }} className="mt-4 flex flex-wrap items-center justify-center gap-4">
            {star && (
              <Link to={itemUrl(star)} className="flex items-center gap-4 rounded-2xl bg-white px-5 py-3 shadow-sm ring-1 ring-ink/10 transition hover:ring-ink/25">
                <span className="text-sm leading-tight">
                  <span className="block text-xs text-ink/55">Newest in stock</span>
                  <span className="block font-semibold text-ink">{modelLabel(star)}{star.storageGb ? ` · ${storage(star.storageGb)}` : ''}</span>
                </span>
                <span className="font-display text-lg font-bold text-ink">{priceText(star.price)}</span>
                <ArrowRight className="h-4 w-4 text-ink/60" />
              </Link>
            )}
            {/* the colours change the drawing; a photo shows the phone as it is */}
            {!real && finishes.length > 1 && (
              <div className="flex items-center gap-2 rounded-full bg-white px-3 py-2 ring-1 ring-ink/10">
                <span className="pr-1 text-xs text-ink/55">{star ? 'Colours' : 'Try a colour'}</span>
                {finishes.slice(0, 6).map(f => (
                  <button key={f} type="button" onClick={() => setPicked(f)} aria-label={f} aria-pressed={f === color}
                    className={`rounded-full p-0.5 transition hover:scale-110 ${f === color ? 'ring-2 ring-ink' : 'ring-1 ring-transparent hover:ring-ink/30'}`}>
                    <Swatch color={f} size="h-5 w-5" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* every model we deal in, running along the bottom */}
      <div className="relative border-t border-ink/10 bg-white py-4">
        <div className="flex w-max animate-marquee gap-10 pr-10 hover:[animation-play-state:paused]">
          {[...strip, ...strip].map((m, i) => (
            <Link key={i} to={`/shop?kind=iphone&q=${encodeURIComponent(m)}`} tabIndex={i < strip.length ? 0 : -1} aria-hidden={i >= strip.length}
              className="flex items-center gap-10 font-display text-lg font-semibold text-ink/70 transition hover:text-nova">
              {m}<span className="h-1.5 w-1.5 rounded-full bg-nova" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function InStock() {
  const { items, loading, error, retry } = useKind('iphone');
  const latest = items?.slice(0, 8) ?? [];
  return (
    <section className="mx-auto max-w-7xl px-6 pt-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading title="iPhones in stock" sub="When a phone comes into the shop it shows up here, and when it's sold it's taken off." />
        {latest.length > 0 && <Link to="/shop?kind=iphone" className="inline-flex items-center gap-2 font-semibold text-ink underline-offset-4 hover:underline">All iPhones <ArrowRight className="h-4 w-4" /></Link>}
      </div>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {loading && Array.from({ length: 4 }, (_, i) => <CardSkeleton key={i} />)}
        {latest.map((it, i) => <ProductCard key={it.id} item={it} index={i} />)}
      </div>
      {error && (
        <div className="mt-6 rounded-2xl border border-ink/10 bg-sand p-6 text-center text-ink/70">
          We couldn't load the stock just now. <button onClick={() => retry()} className="font-semibold text-ink underline">Try again</button> or <a className="font-semibold text-wa-dark underline" href={waLink(contactMessage('', 'Which iPhones do you have in stock?'))} target="_blank" rel="noreferrer">ask us on WhatsApp</a>.
        </div>
      )}
      {items && items.length === 0 && <EmptyShelf />}
    </section>
  );
}

/** Accessories: shown only when the shop has some */
function MoreStock({ kind, title, sub, link }: { kind: Kind; title: ReactNode; sub: string; link: string }) {
  const { items } = useKind(kind);
  if (!items?.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-6 pt-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading title={title} sub={sub} />
        <Link to={link} className="inline-flex items-center gap-2 font-semibold text-ink underline-offset-4 hover:underline">See all {items.length} <ArrowRight className="h-4 w-4" /></Link>
      </div>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.slice(0, 4).map((it, i) => <ProductCard key={it.id} item={it} index={i} />)}
      </div>
    </section>
  );
}

export function EmptyShelf() {
  return (
    <div className="mt-2 rounded-2xl border border-ink/10 bg-sand p-8 sm:p-10">
      <p className="font-display text-2xl font-bold text-ink">New stock is on its way</p>
      <p className="mt-2 max-w-xl text-ink/70">We list each iPhone after it has been checked. Tell us the model you're looking for and we'll message you when one comes in.</p>
      <a href={waLink(contactMessage('', 'Which iPhone models are coming in? I am looking for: '))} target="_blank" rel="noreferrer"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-wa px-6 py-3 font-semibold text-black"><WhatsAppIcon className="h-5 w-5" /> Tell us what you want</a>
    </div>
  );
}

/** One tile per iPhone generation in stock */
function ShopByModel() {
  const { items } = useKind('iphone');
  if (!items?.length) return null;
  const gens = new Map<string, { count: number; from: number | null; item: Item; rank: number }>();
  const min = (a: number | null, b: number | null) => (a == null ? b : b == null ? a : Math.min(a, b));
  for (const i of items) {
    const m = parseModel(i);
    if (!m) continue;
    const g = gens.get(m.gen);
    const price = i.price != null && i.price > 0 ? i.price : null;
    if (!g) gens.set(m.gen, { count: i.inStock, from: price, item: i, rank: m.rank });
    else { g.count += i.inStock; g.from = min(g.from, price); if (m.rank > g.rank) { g.item = i; g.rank = m.rank; } }
  }
  const list = [...gens.entries()].sort((a, b) => b[1].rank - a[1].rank);
  if (list.length < 2) return null;
  return (
    <section className="mx-auto max-w-7xl px-6 pt-20">
      <SectionHeading title="Shop by model" />
      <div className="mt-8 flex gap-4 overflow-x-auto pb-3 [scrollbar-width:thin]">
        {list.map(([gen, g]) => (
          <Link key={gen} to={`/shop?gen=${encodeURIComponent(gen)}`} className="group w-48 shrink-0 rounded-2xl border border-ink/10 bg-white p-5 transition hover:-translate-y-1 hover:border-ink/30">
            <div className="h-36"><IPhoneBack model={parseModel(g.item)} color={g.item.units[0]?.color ?? g.item.colors[0] ?? null} className="mx-auto h-full transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-105" /></div>
            <div className="mt-4 font-display text-lg font-semibold text-ink">iPhone {gen}</div>
            <div className="text-sm text-ink/60">{g.count} in stock{g.from != null ? ` · from ${money(g.from)}` : ''}</div>
          </Link>
        ))}
      </div>
    </section>
  );
}

const reasons = [
  { Icon: BatteryCharging, title: 'Battery health is listed', text: 'Every used iPhone shows its battery health and condition, so you know what you are getting before you message.' },
  { Icon: ScanLine, title: 'Checked in the shop', text: 'Each phone is tested when it comes in, before it goes on the shelf or on this website.' },
  { Icon: MessageCircle, title: 'Buy over WhatsApp', text: 'No account and no checkout. Tap Buy, send the message, and talk to someone at the shop.' },
  { Icon: Plug, title: 'Accessories too', text: 'Chargers, cables and covers for your iPhone, in the shop and listed here when we have them.' },
];

function WhyNova() {
  return (
    <section className="mt-20 border-y border-ink/10 bg-sand">
      <div className="mx-auto max-w-7xl px-6 py-16">
        <SectionHeading title={`Why people buy from ${site.name}`} />
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map((r, i) => (
            <Reveal key={r.title} delay={i * .08} className="group">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-white ring-1 ring-ink/10 transition duration-300 group-hover:-translate-y-1 group-hover:bg-nova group-hover:ring-nova">
                <r.Icon className="h-6 w-6 text-nova transition-colors group-hover:text-white" strokeWidth={1.75} />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold text-ink">{r.title}</h3>
              <p className="mt-1.5 text-ink/70">{r.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    { title: 'Pick a phone', text: 'Filter by model, storage, condition and battery health.' },
    { title: 'Tap "Buy on WhatsApp"', text: 'A message with that phone\'s details opens in WhatsApp. Send it to us.' },
    { title: 'Come and see it', text: 'We keep it aside for you. Check it in the shop before you pay, or ask us about delivery.' },
  ];
  return (
    <section className="mx-auto max-w-7xl px-6 pt-20">
      <SectionHeading title="How buying works" sub="No cart, no forms. Just a chat with the shop." />
      <ol className="mt-8 grid gap-5 md:grid-cols-3">
        {steps.map((s, i) => (
          <motion.li key={s.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -60px 0px' }}
            transition={{ duration: .5, delay: i * .15 }} className="relative rounded-2xl border border-ink/10 bg-white p-6">
            <div className="flex items-center gap-3">
              <motion.span initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ type: 'spring', stiffness: 260, damping: 16, delay: .15 + i * .15 }}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink text-sm font-bold text-white">{i + 1}</motion.span>
              {i < steps.length - 1 && (
                <motion.span initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: .6, delay: .35 + i * .15 }}
                  className="hidden h-px flex-1 origin-left bg-ink/20 md:block" />
              )}
            </div>
            <h3 className="mt-4 font-display text-lg font-semibold text-ink">{s.title}</h3>
            <p className="mt-1 text-ink/70">{s.text}</p>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}

/** Accessories for the iPhone just bought (took the place of the old "sell your iPhone" banner) */
function AccessoriesBanner() {
  return (
    <section className="mx-auto max-w-7xl px-6 pt-20">
      <Reveal y={30} className="grid items-center gap-8 overflow-hidden rounded-2xl bg-ink p-8 text-white sm:p-12 md:grid-cols-[1.4fr_1fr]">
        <div>
          <h2 className="font-display text-3xl font-bold leading-tight sm:text-4xl">Need a charger or a cover?</h2>
          <p className="mt-3 max-w-lg text-[17px] text-white/75">We keep chargers, cables, covers and more for every iPhone. See what's in the shop today, or ask us on WhatsApp for the one you need.</p>
          <Link to="/shop?kind=accessory" className="group mt-7 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 font-semibold text-ink transition hover:bg-white/90 active:scale-[.97]">
            See accessories <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        <div className="relative mx-auto hidden h-64 w-56 md:block">
          <motion.div initial={{ opacity: 0, x: -30, rotate: -20 }} whileInView={{ opacity: 1, x: 0, rotate: -12 }} viewport={{ once: true }} transition={{ duration: .8 }} className="absolute left-0 top-6 h-56">
            <IPhoneBack model={parseModel({ name: 'iPhone 13', model: null })} color="Blue" className="h-full animate-float-late" />
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 30, rotate: 14 }} whileInView={{ opacity: 1, x: 0, rotate: 6 }} viewport={{ once: true }} transition={{ duration: .8, delay: .15 }} className="absolute right-0 top-0 h-64">
            <IPhoneBack model={parseModel({ name: 'iPhone 15 Pro', model: null })} color="Natural Titanium" className="h-full animate-float" />
          </motion.div>
        </div>
      </Reveal>
    </section>
  );
}

function VisitStrip() {
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.mapQuery)}`;
  return (
    <section className="mx-auto max-w-7xl px-6 pt-20">
      <div className="grid gap-8 rounded-2xl border border-ink/10 p-8 sm:p-10 md:grid-cols-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink">Visit the shop</h2>
          <p className="mt-2 text-ink/70">Come and see any phone before you buy it.</p>
        </div>
        <div className="flex gap-3">
          <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-nova" />
          <div>
            <p className="text-ink/80">{site.address}</p>
            <a href={map} target="_blank" rel="noreferrer" className="mt-2 inline-block font-semibold text-ink underline underline-offset-4">Get directions</a>
          </div>
        </div>
        <div className="flex gap-3">
          <Clock className="mt-0.5 h-5 w-5 shrink-0 text-nova" />
          <div className="text-ink/80">
            {site.hours.map(h => <p key={h.days}>{h.days}: {h.time}</p>)}
            <Link to="/contact" className="mt-2 inline-flex items-center gap-1.5 font-semibold text-ink underline underline-offset-4"><Store className="h-4 w-4" /> Contact us</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  usePageTitle('');
  return (
    <>
      <Hero />
      <InStock />
      <ShopByModel />
      <MoreStock kind="accessory" title="Accessories" sub="Chargers, cables, covers and more that we have in the shop today." link="/shop?kind=accessory" />
      <Finder />
      <WhyNova />
      <Timeline />
      <BatteryLab />
      <HowItWorks />
      <AccessoriesBanner />
      <VisitStrip />
    </>
  );
}
