import { ArrowRight, Eye, HeartHandshake, ScanLine, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { IPhoneBack } from '../components/IPhoneArt';
import { SectionHeading, usePageTitle } from '../components/ui';
import { site } from '../config/site';
import { useStock } from '../lib/api';
import { kindOf, parseModel } from '../lib/iphone';

const values = [
  { Icon: Eye, title: 'Clear listings', text: 'Condition, battery health and price are on every listing, so there are no surprises in the shop.' },
  { Icon: ScanLine, title: 'Details from the phone', text: 'We read the model, storage and battery health straight from each iPhone when it comes in.' },
  { Icon: HeartHandshake, title: 'Talk to a person', text: 'You talk to us, not a checkout page. Ask whatever you like and take your time.' },
  { Icon: Sparkles, title: 'Fair prices', text: 'Fair prices on every iPhone and accessory we sell.' },
];

export default function About() {
  usePageTitle('About');
  const { items } = useStock();
  const iphones = items?.filter(i => kindOf(i) === 'iphone');
  const phones = iphones?.reduce((n, i) => n + i.inStock, 0);
  const models = iphones ? new Set(iphones.map(i => parseModel(i)?.label ?? i.name)).size : null;

  return (
    <div className="pt-16">
      <section className="bg-sand">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 lg:grid-cols-2">
        <div>
          <h1 className="font-display text-4xl font-bold leading-tight tracking-tight text-ink sm:text-5xl">About {site.name}</h1>
          <p className="mt-6 text-[17px] leading-relaxed text-ink/75">
            {site.name} is a phone shop in Bahawalpur, and iPhones are what we know best. We know what to check on a used
            iPhone, what a fair price is, and what to tell you before you buy. We also keep the chargers, cables and covers to go with them.
          </p>
          <p className="mt-4 text-[17px] leading-relaxed text-ink/75">
            Every phone we take in is checked and recorded in our shop system before it goes on the shelf. This website reads
            that same system, so when a phone is sold in the shop it comes off the website too.
          </p>
          <Link to="/shop" className="mt-8 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 font-semibold text-white transition hover:bg-ink/85">
            See what's in stock <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="relative mx-auto h-[26rem] w-full max-w-md">
          <IPhoneBack model={parseModel({ name: 'iPhone 16', model: null })} className="absolute left-[6%] top-[4%] h-[88%] -rotate-6 drop-shadow-xl" />
          <IPhoneBack model={parseModel({ name: 'iPhone 17 Pro', model: null })} className="absolute right-[6%] top-[8%] h-[88%] rotate-6 drop-shadow-xl" />
        </div>
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-7xl px-6">
        <div className="grid gap-5 rounded-2xl border border-ink/10 p-8 sm:grid-cols-3">
          {[
            { n: phones ?? '—', l: 'iPhones on the shelf today' },
            { n: models ?? '—', l: 'models in stock' },
            { n: '1 tap', l: 'to buy on WhatsApp' },
          ].map(s => (
            <div key={s.l} className="text-center">
              <div className="font-display text-4xl font-bold text-ink">{s.n}</div>
              <div className="mt-2 text-ink/60">{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-7xl px-6">
        <SectionHeading title="How we work" />
        <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {values.map(v => (
            <div key={v.title}>
              <v.Icon className="h-7 w-7 text-nova" strokeWidth={1.75} />
              <h3 className="mt-4 font-display text-lg font-semibold text-ink">{v.title}</h3>
              <p className="mt-1.5 text-ink/70">{v.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
