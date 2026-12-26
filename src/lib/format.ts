import { site } from '../config/site';
import type { Item } from './api';

export function money(n: number): string {
  return `${site.currency} ${Math.round(n).toLocaleString('en-PK')}`;
}

/** The price, or "Ask for price" when the shop hides it on the website (the API then sends none) */
export function priceText(n: number | null | undefined): string {
  return n != null && n > 0 ? money(n) : 'Ask for price';
}

/** "vivo" / "VIVO" → "Vivo"; "iPhone" and other mixed-case names are kept */
export function titleCase(s: string | null | undefined): string {
  if (!s) return '';
  return s.split(/\s+/).map(w => (w === w.toLowerCase() || w === w.toUpperCase()) && w.length > 1
    ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w).join(' ');
}

/** "6GB / 128GB" */
export function memory(i: Pick<Item, 'ramGb' | 'storageGb'>): string {
  return [i.ramGb ? `${i.ramGb}GB` : '', i.storageGb ? storage(i.storageGb) : ''].filter(Boolean).join(' / ');
}

export function storage(gb: number): string {
  return gb >= 1024 && gb % 1024 === 0 ? `${gb / 1024}TB` : `${gb}GB`;
}

export function isNew(i: Pick<Item, 'addedAt'>, days = 7): boolean {
  return Date.now() - new Date(i.addedAt).getTime() < days * 86_400_000;
}

/** Best battery health of the phones in stock, if any phone reported it */
export function bestBattery(i: Pick<Item, 'units'>): number | null {
  const v = i.units.map(u => u.batteryHealthPercent).filter((x): x is number => x != null);
  return v.length ? Math.max(...v) : null;
}

/** How the website names a PTA status: "PTA approved", "Non-PTA" or "JV" */
export function ptaLabel(status: string | null | undefined): string | null {
  if (!status?.trim()) return null;
  return status === 'PTA' ? 'PTA approved' : status;
}

/** The PTA statuses of the item's phones in stock, each once, PTA first */
export function ptaStatuses(item: { units: { ptaStatus?: string | null }[] }): string[] {
  const order = ['PTA', 'JV', 'Non-PTA'];
  const all = [...new Set(item.units.map(u => u.ptaStatus?.trim()).filter((s): s is string => !!s))];
  return all.sort((a, b) => (order.indexOf(a) + 1 || 9) - (order.indexOf(b) + 1 || 9));
}
