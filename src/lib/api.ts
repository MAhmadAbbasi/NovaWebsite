import { useEffect, useState } from 'react';
import { API_URL, site } from '../config/site';
import { kindOf } from './iphone';

/** One phone in stock (no IMEI or serial: the API never sends them) */
export interface StockUnit {
  id: number;
  condition: string;
  color: string | null;
  batteryHealthPercent: number | null;
  osVersion: string | null;
  /** For an iPhone: PTA, Non-PTA or JV (null when the shop did not record it) */
  ptaStatus?: string | null;
}

/** An item in stock, as api/storefront/items gives it (Controllers/INVT/StorefrontController.cs in the POS backend) */
export interface Item {
  id: number;
  name: string;
  slug: string | null;
  brand: string | null;
  model: string | null;
  category: string | null;
  description: string | null;
  /** null: the shop hides the price on the website (ask on WhatsApp) */
  price: number | null;
  inStock: number;
  images: string[];
  warranty: string | null;
  addedAt: string;
  isPhone: boolean;
  ramGb: number | null;
  storageGb: number | null;
  chipset: string | null;
  cpuCores: number | null;
  operatingSystem: string | null;
  displaySize: string | null;
  displayResolution: string | null;
  refreshRateHz: number | null;
  rearCamera: string | null;
  frontCamera: string | null;
  batteryCapacityMah: number | null;
  network: string | null;
  conditions: string[];
  colors: string[];
  units: StockUnit[];
}

/** A picture's full address: the POS keeps them as /uploads/... on the backend */
export function imageUrl(path: string): string {
  return /^https?:\/\//i.test(path) ? path : `${API_URL}${path.startsWith('/') ? '' : '/'}${path}`;
}

/** The POS gives an iPhone the photo of its model in the colour of one of its phones (/iphone-catalog/): the website
 * shows the colour of the phone the visitor picks instead (lib/iphone.ts phonePhoto), so only the shop's own pictures stay */
function ownPictures(i: Item): Item {
  return { ...i, images: (i.images ?? []).filter(path => !path.includes('/iphone-catalog/')) };
}

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, { headers: { Accept: 'application/json' } });
  if (res.status === 404) throw new NotFoundError();
  if (!res.ok) throw new Error(`The shop's stock could not be read (${res.status}).`);
  return res.json() as Promise<T>;
}

export class NotFoundError extends Error {
  constructor() { super('This item is no longer in stock.'); }
}

/* ---- the stock, shared by every page and read again every site.refreshSeconds ---- */

interface StockState { items: Item[] | null; error: string | null; updatedAt: number | null }
let state: StockState = { items: null, error: null, updatedAt: null };
const listeners = new Set<(s: StockState) => void>();
let timer: ReturnType<typeof setInterval> | null = null;
let loading: Promise<void> | null = null;

function load(): Promise<void> {
  loading ??= getJson<Item[]>('/api/storefront/items')
    // the website sells iPhones and accessories only (the POS never sends other phones; kept out here as well)
    .then(items => { state = { items: items.filter(i => kindOf(i) !== 'phone').map(ownPictures), error: null, updatedAt: Date.now() }; })
    .catch((e: Error) => { state = { ...state, error: state.items ? null : e.message }; })
    .finally(() => { loading = null; listeners.forEach(l => l(state)); });
  return loading;
}

/** The shop's stock (iPhones and accessories), live from the POS: a phone sold in the shop leaves the website within a minute */
export function useStock() {
  const [s, setS] = useState(state);
  useEffect(() => {
    listeners.add(setS);
    if (!state.items && !loading) void load();
    timer ??= setInterval(() => { if (document.visibilityState === 'visible') void load(); }, site.refreshSeconds * 1000);
    return () => {
      listeners.delete(setS);
      if (listeners.size === 0 && timer) { clearInterval(timer); timer = null; }
    };
  }, []);
  return { ...s, loading: !s.items && !s.error, retry: load };
}

/** One item: from the shared stock if it is there, else read on its own */
export function useItem(id: number) {
  const { items } = useStock();
  const cached = items?.find(i => i.id === id) ?? null;
  const [item, setItem] = useState<Item | null>(cached);
  const [error, setError] = useState<string | null>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    let live = true;
    setError(null); setGone(false);
    getJson<Item>(`/api/storefront/items/${id}`)
      .then(i => { if (live) setItem(ownPictures(i)); })
      .catch((e: Error) => { if (!live) return; if (e instanceof NotFoundError) setGone(true); else setError(e.message); });
    return () => { live = false; };
  }, [id]);

  const shown = item ?? cached;
  return { item: shown, error, gone, loading: !shown && !error && !gone };
}
