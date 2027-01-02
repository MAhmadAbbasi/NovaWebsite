import { phonePhotos } from '../data/phonePhotos';
import type { Item } from './api';

/** What a listing is: Nova leads with iPhones, and also lists other phones and accessories when it has them */
export type Kind = 'iphone' | 'phone' | 'accessory';

export function kindOf(i: Pick<Item, 'isPhone' | 'brand' | 'name' | 'model'>): Kind {
  return isIphone(i) ? 'iphone' : i.isPhone ? 'phone' : 'accessory';
}

export const kindOrder: Record<Kind, number> = { iphone: 0, phone: 1, accessory: 2 };

export function isIphone(i: Pick<Item, 'isPhone' | 'brand' | 'name' | 'model'>): boolean {
  if (!i.isPhone) return false;
  return /apple/i.test(i.brand ?? '') || /iphone/i.test(`${i.name} ${i.model ?? ''}`);
}

export type Variant = '' | 'mini' | 'Plus' | 'Pro' | 'Pro Max' | 'e';

export interface IphoneModel {
  /** "13", "XR", "SE", "16" */
  gen: string;
  variant: Variant;
  /** "iPhone 13 Pro Max" */
  label: string;
  /** a number to sort by: newer is higher */
  rank: number;
}

/** Apple's identifiers (what the phone itself reports) → marketing name */
const identifiers: Record<string, string> = {
  'iPhone10,3': 'X', 'iPhone10,6': 'X', 'iPhone11,2': 'XS', 'iPhone11,4': 'XS Max', 'iPhone11,6': 'XS Max', 'iPhone11,8': 'XR',
  'iPhone12,1': '11', 'iPhone12,3': '11 Pro', 'iPhone12,5': '11 Pro Max', 'iPhone12,8': 'SE',
  'iPhone13,1': '12 mini', 'iPhone13,2': '12', 'iPhone13,3': '12 Pro', 'iPhone13,4': '12 Pro Max',
  'iPhone14,4': '13 mini', 'iPhone14,5': '13', 'iPhone14,2': '13 Pro', 'iPhone14,3': '13 Pro Max', 'iPhone14,6': 'SE',
  'iPhone14,7': '14', 'iPhone14,8': '14 Plus', 'iPhone15,2': '14 Pro', 'iPhone15,3': '14 Pro Max',
  'iPhone15,4': '15', 'iPhone15,5': '15 Plus', 'iPhone16,1': '15 Pro', 'iPhone16,2': '15 Pro Max',
  'iPhone17,3': '16', 'iPhone17,4': '16 Plus', 'iPhone17,1': '16 Pro', 'iPhone17,2': '16 Pro Max', 'iPhone17,5': '16e',
  'iPhone18,3': '17', 'iPhone18,1': '17 Pro', 'iPhone18,2': '17 Pro Max', 'iPhone18,4': 'Air', 'iPhone18,5': '17e',
};

/** Which iPhone it is, read from the product's name or model ("Apple iPhone 13 Pro 256GB", "iPhone14,2") */
export function parseModel(i: Pick<Item, 'name' | 'model'>): IphoneModel | null {
  let text = `${i.model ?? ''} ${i.name}`;
  const id = text.match(/iPhone\d+,\d+/i)?.[0];
  if (id) {
    const key = Object.keys(identifiers).find(k => k.toLowerCase() === id.toLowerCase());
    if (key) text = `iPhone ${identifiers[key]}`;
  }
  const m = text.match(/iphone\s*(\d{1,2}e?|x[sr]?|se|air)\b\s*(pro\s*max|pro|plus|max|mini)?/i);
  if (!m) return null;
  let gen = m[1].toUpperCase();
  if (gen === 'AIR') gen = 'Air';
  let variant: Variant = '';
  if (gen.endsWith('E') && /^\d/.test(gen)) { gen = gen.slice(0, -1); variant = 'e'; }
  const v = (m[2] ?? '').toLowerCase().replace(/\s+/g, ' ');
  if (v === 'pro max' || v === 'max') variant = 'Pro Max';
  else if (v === 'pro') variant = 'Pro';
  else if (v === 'plus') variant = 'Plus';
  else if (v === 'mini') variant = 'mini';
  const genRank = /^\d+$/.test(gen) ? Number(gen) : gen === 'SE' ? 9 : gen === 'Air' ? 17.1 : gen === 'XR' ? 10.2 : gen === 'XS' ? 10.4 : 10;
  const varRank = { '': 0, e: -0.1, mini: -0.05, Plus: 0.1, Pro: 0.2, 'Pro Max': 0.3 }[variant];
  const label = gen === 'XS' && variant === 'Pro Max' ? 'iPhone XS Max' : `iPhone ${gen}${variant === 'e' ? 'e' : variant ? ` ${variant}` : ''}`;
  return { gen, variant, label, rank: genRank + varRank };
}

const photoKeys = new Set(phonePhotos.map(p => p.key));

/** Apple's colour name as in the photos' file names: "(PRODUCT)RED" → "product-red", "Space Grey" → "space-gray" */
export function colorSlug(color: string): string {
  const c = color.trim().toLowerCase().replace(/grey/g, 'gray');
  if (/^\(?product\)?\s*red$|^red$/.test(c)) return 'product-red';
  return c.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

/**
 * The real photo of the back of the model in this colour (public/phones), or null when there is none (then a drawing
 * in the colour is shown). A phone in stock passes its colour, or null when it has none: never a photo in another
 * colour. Leaving the colour out (a showcase) gives any photo of the model.
 */
export function phonePhoto(m: IphoneModel | null, color?: string | null): string | null {
  if (!m) return null;
  const pro = m.variant === 'Pro' || m.variant === 'Pro Max';
  const design = `iphone-${m.gen.toLowerCase()}${m.variant === 'e' ? 'e' : ''}${pro && m.gen !== 'XS' ? '-pro' : ''}`;
  if (color === undefined) {
    const any = phonePhotos.find(p => p.design === design);
    return any ? `/phones/${any.key}.webp` : null;
  }
  if (!color) return null;
  const slug = colorSlug(color);
  // "Natural" is the Natural Titanium of a Pro
  const key = [`${design}--${slug}`, `${design}--${slug}-titanium`].find(k => photoKeys.has(k));
  return key ? `/phones/${key}.webp` : null;
}

/** The iPhone's name without the brand: "iPhone 13 Pro" (or the product name if it cannot be read) */
export function modelLabel(i: Pick<Item, 'name' | 'model'>): string {
  return parseModel(i)?.label ?? i.name.replace(/^apple\s+/i, '');
}

/* ---- colors: Apple's finish names → the color of the back glass ---- */

const finishes: [RegExp, string][] = [
  [/natural titanium/i, '#bdb6aa'], [/desert titanium/i, '#c4a58a'], [/white titanium/i, '#ecebe6'], [/black titanium/i, '#3d3d3f'],
  [/blue titanium/i, '#3f4a5a'], [/space black/i, '#3e3c3b'], [/deep purple/i, '#5b4f66'], [/sierra blue/i, '#a7c1d9'],
  [/pacific blue/i, '#2f4e63'], [/alpine green/i, '#576856'], [/midnight green/i, '#4e5851'], [/space gr[ae]y/i, '#545456'],
  [/graphite/i, '#55524f'], [/ultramarine/i, '#5d74e8'], [/teal/i, '#a9cfcc'], [/midnight/i, '#232a31'], [/starlight/i, '#f1ebdf'],
  [/lavender|purple/i, '#c8bfe0'], [/pink/i, '#f6d9d6'], [/red/i, '#ba0c2f'], [/yellow/i, '#f7e27c'], [/coral/i, '#f08471'],
  [/green|mint|sage/i, '#c9dbc4'], [/blue/i, '#9fb8cc'], [/gold/i, '#f1e3c6'], [/silver/i, '#e4e4e2'], [/white/i, '#f4f3ef'],
  [/black/i, '#2f2f31'],
];

export function finishColor(name: string | null | undefined): string | null {
  if (!name) return null;
  return finishes.find(([re]) => re.test(name))?.[1] ?? null;
}

/** Is the color light (so dark details are drawn on it)? */
export function isLight(hex: string): boolean {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return 0.299 * r + 0.587 * g + 0.114 * b > 150;
}

export type CameraLayout = 'single' | 'vertical-pill' | 'square-vertical' | 'square-diagonal' | 'pro' | 'pill-16';

export function cameraLayout(m: IphoneModel | null): CameraLayout {
  if (!m) return 'square-diagonal';
  if (m.variant === 'Pro' || m.variant === 'Pro Max') return m.gen === 'XS' || m.gen === 'X' ? 'vertical-pill' : 'pro';
  if (m.gen === 'SE' || m.gen === 'XR' || m.variant === 'e') return 'single';
  if (m.gen === 'X' || m.gen === 'XS') return 'vertical-pill';
  if (m.gen === '11' || m.gen === '12') return 'square-vertical';
  if (Number(m.gen) >= 16) return 'pill-16';
  return 'square-diagonal';
}

/** Front: notch, Dynamic Island, or the home button of an SE */
export function frontStyle(m: IphoneModel | null): 'island' | 'notch' | 'home' {
  if (!m) return 'notch';
  if (m.gen === 'SE') return 'home';
  if (m.variant === 'e') return 'notch';
  const g = Number(m.gen);
  if (g >= 15 || (g === 14 && (m.variant === 'Pro' || m.variant === 'Pro Max'))) return 'island';
  return 'notch';
}
