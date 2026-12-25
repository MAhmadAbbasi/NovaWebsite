import type { Item } from './api';
import { titleCase } from './format';
import { kindOf, kindOrder, parseModel, type Kind, type Variant } from './iphone';

export type Sort = 'newest' | 'price-asc' | 'price-desc' | 'model';

export interface Filters {
  q: string;
  /** '' = everything (iPhones first) */
  kind: '' | Kind;
  /** iPhone generation: "13", "15", "XR" */
  gen: string;
  /** '' = any; 'base' = the plain model */
  variant: '' | 'base' | Exclude<Variant, ''>;
  /** brand of other phones and accessories */
  brand: string;
  condition: string;
  storage: string;
  /** lowest battery health, e.g. "85" */
  battery: string;
  sort: Sort;
}

export const emptyFilters: Filters = { q: '', kind: '', gen: '', variant: '', brand: '', condition: '', storage: '', battery: '', sort: 'newest' };

export function applyFilters(items: Item[], f: Filters): Item[] {
  const words = f.q.toLowerCase().split(/\s+/).filter(Boolean);
  const out = items.filter(i => {
    const kind = kindOf(i);
    if (f.kind && kind !== f.kind) return false;
    const m = kind === 'iphone' ? parseModel(i) : null;
    if (f.gen && m?.gen !== f.gen) return false;
    if (f.variant && (f.variant === 'base' ? m?.variant !== '' : m?.variant !== f.variant)) return false;
    if (f.brand && titleCase(i.brand) !== f.brand) return false;
    if (f.condition && !i.conditions.includes(f.condition)) return false;
    if (f.storage && String(i.storageGb ?? '') !== f.storage) return false;
    if (f.battery) {
      const min = Number(f.battery);
      if (!i.units.some(u => u.condition === 'New' || (u.batteryHealthPercent ?? 0) >= min)) return false;
    }
    if (words.length) {
      const hay = [i.name, i.brand, i.model, i.category, m?.label, ...i.colors, i.storageGb && `${i.storageGb}gb`].filter(Boolean).join(' ').toLowerCase();
      if (!words.every(w => hay.includes(w))) return false;
    }
    return true;
  });
  const rank = (i: Item) => parseModel(i)?.rank ?? 0;
  // a hidden price sorts after every shown one
  const lo = (i: Item) => i.price ?? Number.MAX_SAFE_INTEGER;
  const hi = (i: Item) => i.price ?? -1;
  const by: Record<Sort, (a: Item, b: Item) => number> = {
    newest: (a, b) => b.addedAt.localeCompare(a.addedAt),
    'price-asc': (a, b) => lo(a) - lo(b),
    'price-desc': (a, b) => hi(b) - hi(a),
    model: (a, b) => rank(b) - rank(a) || lo(a) - lo(b),
  };
  // iPhones lead, then accessories
  return out.sort((a, b) => kindOrder[kindOf(a)] - kindOrder[kindOf(b)] || by[f.sort](a, b));
}

/** The choices the filters offer: only what is in stock */
export function facets(items: Item[]) {
  const uniq = <T,>(v: T[]) => [...new Set(v)];
  const iphones = items.filter(i => kindOf(i) === 'iphone');
  const models = iphones.map(parseModel).filter(m => m != null);
  const genRank = (g: string) => models.find(m => m.gen === g)?.rank ?? 0;
  return {
    kinds: uniq(items.map(kindOf)).sort((a, b) => kindOrder[a] - kindOrder[b]),
    gens: uniq(models.map(m => m.gen)).sort((a, b) => genRank(b) - genRank(a)),
    variants: uniq(models.map(m => m.variant || 'base')) as Filters['variant'][],
    brands: uniq(items.filter(i => kindOf(i) !== 'iphone').map(i => titleCase(i.brand)).filter(Boolean)).sort(),
    conditions: uniq(items.flatMap(i => i.conditions)).sort(),
    storages: uniq(items.filter(i => i.isPhone).map(i => i.storageGb).filter((x): x is number => !!x)).sort((a, b) => a - b),
  };
}
