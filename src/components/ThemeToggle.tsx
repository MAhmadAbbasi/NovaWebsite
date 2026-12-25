import { Moon, Sun } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState, type MouseEvent } from 'react';

const KEY = 'nova-theme';

function apply(dark: boolean) {
  document.documentElement.classList.toggle('dark', dark);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#12110e' : '#ffffff');
  try { localStorage.setItem(KEY, dark ? 'dark' : 'light'); } catch { /* private mode: the choice just isn't kept */ }
}

/** Switches between the light and dark look; the new look spreads out from the button in a circle */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));

  const toggle = (e: MouseEvent<HTMLButtonElement>) => {
    const next = !dark;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
    if (!doc.startViewTransition || still) { apply(next); setDark(next); return; }

    const x = e.clientX || window.innerWidth - 40, y = e.clientY || 32;
    const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const t = doc.startViewTransition(() => { apply(next); setDark(next); });
    t.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 550, easing: 'cubic-bezier(.22,.61,.36,1)', pseudoElement: '::view-transition-new(root)' },
      );
    }).catch(() => { /* the page still switched, just without the circle */ });
  };

  return (
    <button type="button" onClick={toggle} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Light mode' : 'Dark mode'}
      className={`relative grid h-10 w-10 place-items-center overflow-hidden rounded-full text-ink ring-1 ring-ink/15 transition hover:bg-ink/5 active:scale-90 ${className}`}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={dark ? 'moon' : 'sun'} initial={{ y: 18, rotate: -90, opacity: 0 }} animate={{ y: 0, rotate: 0, opacity: 1 }} exit={{ y: -18, rotate: 90, opacity: 0 }}
          transition={{ duration: .25 }} className="grid place-items-center">
          {dark ? <Moon className="h-[18px] w-[18px]" /> : <Sun className="h-[18px] w-[18px]" />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
