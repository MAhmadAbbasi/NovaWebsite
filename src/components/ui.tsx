import { motion } from 'motion/react';
import { useEffect, useState, type ReactNode } from 'react';
import { site } from '../config/site';

/** Fades its children up the first time they scroll into view */
export function Reveal({ children, delay = 0, className = '', y = 18 }: { children: ReactNode; delay?: number; className?: string; y?: number }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -60px 0px' }} transition={{ duration: 0.55, delay, ease: [0.22, 0.61, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="text-sm font-semibold text-nova">{children}</span>
  );
}

export function SectionHeading({ eyebrow, title, sub, center = false }: { eyebrow?: string; title: ReactNode; sub?: ReactNode; center?: boolean }) {
  return (
    <Reveal className={center ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 className="mt-2 font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">{title}</h2>
      {sub && <p className="mt-3 text-base text-ink/70 sm:text-[17px]">{sub}</p>}
    </Reveal>
  );
}

/** A small dot used as a separator */
export function Star({ className = '' }: { className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} aria-hidden><circle cx="12" cy="12" r="5" fill="currentColor" /></svg>;
}

export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className="grid h-9 w-9 place-items-center rounded-lg bg-ink font-display text-lg font-bold text-white">N</span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-lg font-bold tracking-tight text-ink">
          {site.name.split(' ')[0]}<span className="font-medium text-ink/60"> Phones</span>
        </span>
        <span className="mt-1 text-[11px] font-medium tracking-wide text-ink/50">Bahawalpur</span>
      </span>
    </span>
  );
}

export function WhatsAppIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.05-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.48.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.75-.71 2-1.4.25-.69.25-1.28.17-1.4-.07-.12-.27-.2-.57-.35zM12.05 21.8h-.01a9.8 9.8 0 0 1-5-1.37l-.36-.21-3.72.98 1-3.63-.24-.37a9.83 9.83 0 0 1-1.5-5.22c0-5.43 4.42-9.85 9.85-9.85 2.63 0 5.1 1.03 6.96 2.89a9.78 9.78 0 0 1 2.88 6.97c0 5.43-4.42 9.85-9.86 9.85zm8.38-18.23A11.77 11.77 0 0 0 12.05.1C5.5.1.17 5.43.17 11.98c0 2.1.55 4.14 1.59 5.94L.07 24l6.22-1.63a11.86 11.86 0 0 0 5.75 1.47h.01c6.55 0 11.88-5.33 11.88-11.88 0-3.17-1.24-6.16-3.48-8.4z" />
    </svg>
  );
}

/** "Live stock" dot with how long ago the stock was read */
export function LiveBadge({ updatedAt, className = '' }: { updatedAt: number | null; className?: string }) {
  const [, tick] = useState(0);
  useEffect(() => { const t = setInterval(() => tick(x => x + 1), 15000); return () => clearInterval(t); }, []);
  const ago = updatedAt ? Math.max(0, Math.round((Date.now() - updatedAt) / 1000)) : null;
  const when = ago == null ? 'Checking stock…' : ago < 90 ? 'Stock updated just now' : `Stock updated ${Math.round(ago / 60)} min ago`;
  return (
    <span className={`inline-flex items-center gap-2 text-sm text-ink/60 ${className}`}>
      <span className="inline-flex h-2 w-2 rounded-full bg-emerald-600" />
      {when}
    </span>
  );
}

export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${site.name}` : `${site.name} · iPhones in Bahawalpur`;
  }, [title]);
}
