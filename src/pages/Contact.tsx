import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { WhatsAppIcon, usePageTitle } from '../components/ui';
import { site } from '../config/site';
import { contactMessage, waLink } from '../lib/whatsapp';

export default function Contact() {
  usePageTitle('Contact');
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const send = (e: FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    window.open(waLink(contactMessage(name, message)), '_blank', 'noopener');
  };

  const cards = [
    { Icon: WhatsAppIcon, title: 'WhatsApp', text: 'The quickest way to reach us', href: waLink(contactMessage('', 'Hi!')), cta: 'Start a chat', accent: 'bg-wa text-black' },
    ...(site.phone ? [{ Icon: Phone, title: 'Call', text: site.phone, href: `tel:${site.phone}`, cta: 'Call now', accent: 'bg-sand text-ink' }] : []),
    ...(site.email ? [{ Icon: Mail, title: 'Email', text: site.email, href: `mailto:${site.email}`, cta: 'Write to us', accent: 'bg-sand text-ink' }] : []),
    { Icon: MapPin, title: 'Visit', text: site.address, href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.mapQuery)}`, cta: 'Get directions', accent: 'bg-sand text-ink' },
  ];

  return (
    <div className="mx-auto max-w-7xl px-6 pt-28 sm:pt-32">
      <div className="max-w-3xl">
        <h1 className="font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">Contact us</h1>
        <p className="mt-4 text-[17px] text-ink/70">Ask about a phone, an accessory or new stock. WhatsApp is the quickest way to reach us.</p>
      </div>

      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(c => (
          <a key={c.title} href={c.href} target="_blank" rel="noreferrer" className="group flex flex-col rounded-2xl border border-ink/10 bg-white p-6 transition hover:border-ink/30">
            <span className={`grid h-11 w-11 place-items-center rounded-lg ${c.accent}`}><c.Icon className="h-6 w-6" /></span>
            <h2 className="mt-5 font-display text-lg font-semibold text-ink">{c.title}</h2>
            <p className="mt-1 flex-1 text-sm text-ink/65">{c.text}</p>
            <span className="mt-4 text-sm font-semibold text-ink underline underline-offset-4">{c.cta}</span>
          </a>
        ))}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <form onSubmit={send} className="rounded-2xl border border-ink/10 bg-panel p-6 sm:p-8">
          <h2 className="font-display text-2xl font-semibold text-ink">Send a message</h2>
          <p className="mt-1 text-ink/60">It opens in WhatsApp, ready to send.</p>
          <div className="mt-6 space-y-4">
            <div><label className="label" htmlFor="cname">Your name</label><input id="cname" autoComplete="name" className="field" value={name} onChange={e => setName(e.target.value)} /></div>
            <div className="flex flex-wrap gap-2">
              {['Is this iPhone still available?', 'Can you keep a phone aside for me?', 'Do you have a charger for my iPhone?', 'Where exactly is the shop?'].map(q => (
                <button key={q} type="button" onClick={() => setMessage(q)}
                  className={`rounded-full border px-3 py-1.5 text-sm transition ${message === q ? 'border-wa bg-wa/10 text-ink' : 'border-ink/10 text-ink/70 hover:border-ink/30 hover:text-ink'}`}>{q}</button>
              ))}
            </div>
            <div><label className="label" htmlFor="cmsg">Message *</label><textarea id="cmsg" rows={5} required className="field resize-none" placeholder="Do you have the iPhone 15 Pro in Natural Titanium?" value={message} onChange={e => setMessage(e.target.value)} /></div>
          </div>
          <button type="submit" disabled={!message.trim()} className="mt-6 inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-wa px-6 py-4 font-bold text-black transition hover:brightness-110 disabled:opacity-40">
            <WhatsAppIcon className="h-5 w-5" /> Send on WhatsApp
          </button>
          <div className="mt-8 rounded-2xl border border-ink/10 bg-ink/[.03] p-5">
            <div className="flex items-center gap-2 font-semibold text-ink"><Clock className="h-4 w-4 text-nova-soft" /> Opening hours</div>
            <dl className="mt-3 space-y-1.5 text-sm">
              {site.hours.map(h => <div key={h.days} className="flex justify-between gap-4"><dt className="text-ink/60">{h.days}</dt><dd className="text-ink/85">{h.time}</dd></div>)}
            </dl>
          </div>
        </form>
        <div className="min-h-96 overflow-hidden rounded-2xl border border-ink/10 bg-panel">
          <iframe title="Map" className="h-full min-h-96 w-full dark:[filter:invert(.92)_hue-rotate(180deg)_saturate(.6)]" loading="lazy" referrerPolicy="no-referrer-when-downgrade"
            src={`https://www.google.com/maps?q=${encodeURIComponent(site.mapQuery)}&output=embed`} />
        </div>
      </div>
    </div>
  );
}
