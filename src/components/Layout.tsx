import { Clock, Mail, MapPin, Menu, Music2, Phone, X } from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useOutlet } from 'react-router-dom';
import { site } from '../config/site';
import { contactMessage, waLink } from '../lib/whatsapp';
import { Logo, WhatsAppIcon } from './ui';
import { ThemeToggle } from './ThemeToggle';

function Facebook({ className = '' }: { className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden><path d="M14 8h3V4h-3c-2.8 0-4.5 1.9-4.5 4.7V11H7v4h2.5v9h4v-9h3l.5-4h-3.5V9c0-.6.4-1 1-1z" /></svg>;
}
function Instagram({ className = '' }: { className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" /></svg>;
}

const links = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-ink/10 bg-white">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link to="/" aria-label={`${site.name} home`}><Logo /></Link>
        <ul className="hidden items-center gap-7 lg:flex">
          {links.map(l => (
            <li key={l.to}>
              <NavLink to={l.to} end={l.to === '/'} className={({ isActive }) => `relative py-1 text-[15px] font-medium transition ${isActive ? 'text-ink' : 'text-ink/65 hover:text-ink'}`}>
                {({ isActive }) => (<>
                  {l.label}
                  {/* the line under the open page slides to the next one */}
                  {isActive && <motion.span layoutId="nav-line" className="absolute -bottom-1 left-0 right-0 h-0.5 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                </>)}
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <a href={waLink(contactMessage('', 'I have a question.'))} target="_blank" rel="noreferrer"
            className="hidden items-center gap-2 rounded-full bg-wa px-4 py-2 text-sm font-semibold text-black transition hover:brightness-95 sm:inline-flex">
            <WhatsAppIcon className="h-4 w-4" /> WhatsApp us
          </a>
          <button onClick={() => setOpen(o => !o)} className="grid h-11 w-11 place-items-center rounded-lg text-ink hover:bg-ink/5 lg:hidden" aria-label="Menu" aria-expanded={open}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>
      <AnimatePresence>
      {open && (
        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: .25 }}
          className="overflow-hidden border-t border-ink/10 bg-white px-4 pb-4 pt-2 lg:hidden">
          {links.map(l => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} className={({ isActive }) => `block rounded-lg px-3 py-3 text-base font-medium ${isActive ? 'bg-sand text-ink' : 'text-ink/75'}`}>{l.label}</NavLink>
          ))}
          <a href={waLink(contactMessage('', 'I have a question.'))} target="_blank" rel="noreferrer" className="mt-2 flex items-center justify-center gap-2 rounded-lg bg-wa px-4 py-3 font-semibold text-black">
            <WhatsAppIcon className="h-5 w-5" /> Chat on WhatsApp
          </a>
        </motion.div>
      )}
      </AnimatePresence>
    </header>
  );
}

function Footer() {
  const socials = [
    { href: site.socials.facebook, Icon: Facebook, label: 'Facebook' },
    { href: site.socials.instagram, Icon: Instagram, label: 'Instagram' },
    { href: site.socials.tiktok, Icon: Music2, label: 'TikTok' },
  ].filter(s => s.href);
  return (
    <footer className="mt-24 border-t border-ink/10 bg-sand">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-ink/70">An iPhone shop in Bahawalpur. We sell new and used iPhones and accessories.</p>
          {socials.length > 0 && (
            <div className="mt-6 flex gap-2">
              {socials.map(({ href, Icon, label }) => (
                <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="grid h-10 w-10 place-items-center rounded-lg bg-white text-ink/75 ring-1 ring-ink/10 transition hover:bg-ink/10 hover:text-ink"><Icon className="h-4 w-4" /></a>
              ))}
            </div>
          )}
        </div>
        <div>
          <h3 className="font-display text-sm font-semibold text-ink/50">Explore</h3>
          <ul className="mt-4 space-y-2.5">
            {links.map(l => <li key={l.to}><Link to={l.to} className="text-ink/75 transition hover:text-ink">{l.label}</Link></li>)}
          </ul>
        </div>
        <div>
          <h3 className="font-display text-sm font-semibold text-ink/50">Visit</h3>
          <ul className="mt-4 space-y-3 text-ink/75">
            <li className="flex gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-nova-soft" />{site.address}</li>
            {site.phone && <li className="flex gap-3"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-nova-soft" /><a href={`tel:${site.phone}`}>{site.phone}</a></li>}
            {site.email && <li className="flex gap-3"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-nova-soft" /><a href={`mailto:${site.email}`}>{site.email}</a></li>}
            <li className="flex gap-3"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-nova-soft" /><span>{site.hours.map(h => <span key={h.days} className="block">{h.days}: {h.time}</span>)}</span></li>
          </ul>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 border-t border-ink/5 pt-6 pb-24 text-center sm:pb-6 text-sm text-ink/45">
        <span>© {new Date().getFullYear()} Nova Phones. All rights reserved by</span>
        {/* the company that made the website; a white chip so the dark logo also shows in dark mode */}
        <a href="https://asyntexconsultancy.com/" target="_blank" rel="noopener" aria-label="Asyntex Solutions" title="Asyntex Solutions"
          className="inline-flex rounded-md bg-[#fff] px-2 py-1 ring-1 ring-ink/10 transition hover:-translate-y-0.5 hover:shadow-md">
          <img src="/asyntex-logo.png" alt="Asyntex Solutions" width={266} height={63} className="h-7 w-auto" loading="lazy" />
        </a>
        <span aria-hidden>·</span>
        <Link to="/credits" className="underline-offset-2 hover:text-ink hover:underline">Photo credits</Link>
      </div>
    </footer>
  );
}

function WhatsAppFab() {
  return (
    <a href={waLink(contactMessage('', 'I have a question.'))} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"
      className="group fixed bottom-5 right-5 z-40 grid h-14 w-14 animate-[fab-in_.5s_1s_both] place-items-center rounded-full bg-wa text-black shadow-lg shadow-black/20 transition hover:scale-105 hover:brightness-95">
      <WhatsAppIcon className="relative h-7 w-7" />
      <span className="pointer-events-none absolute right-16 whitespace-nowrap rounded-full bg-ink px-3 py-1.5 text-sm font-medium text-white opacity-0 shadow-lg transition group-hover:opacity-100">Chat with us</span>
    </a>
  );
}

export default function Layout() {
  const { pathname } = useLocation();
  const outlet = useOutlet();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }); }, [pathname]);
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <MotionConfig reducedMotion="user">
        <Navbar />
        {/* a short fade between pages */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.main key={pathname} className="flex-1" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .25 }}>
            {outlet}
          </motion.main>
        </AnimatePresence>
      <Footer />
      <WhatsAppFab />
      </MotionConfig>
    </div>
  );
}
