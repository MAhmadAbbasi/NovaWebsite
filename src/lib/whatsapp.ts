import { site } from '../config/site';
import type { Item, StockUnit } from './api';
import { money, storage, titleCase } from './format';
import { isIphone, modelLabel } from './iphone';

/** A wa.me link that opens a chat with the shop with the message typed in */
export function waLink(message: string, number = site.whatsappNumber): string {
  const digits = number.replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/** The message for "Buy on WhatsApp": what the customer wants, so the shop knows at once */
export function buyMessage(item: Item, unit?: StockUnit | null, pageUrl?: string): string {
  const lines = [
    `Hi ${site.name}! I'd like to buy this:`,
    ``,
    `*${isIphone(item) ? `${modelLabel(item)}${item.storageGb ? ` ${storage(item.storageGb)}` : ''}` : item.name}*`,
  ];
  if (unit) {
    lines.push(`Condition: ${unit.condition}`);
    if (unit.color) lines.push(`Color: ${titleCase(unit.color)}`);
    if (unit.ptaStatus?.trim()) lines.push(`PTA: ${unit.ptaStatus.trim()}`);
    if (unit.batteryHealthPercent != null) lines.push(`Battery health: ${unit.batteryHealthPercent}%`);
  }
  lines.push(item.price != null && item.price > 0 ? `Price: ${money(item.price)}` : `What is the price?`);
  if (pageUrl) lines.push(``, pageUrl);
  lines.push(``, `Is it available?`);
  return lines.join('\n');
}

export function contactMessage(name: string, message: string): string {
  return [`Hi ${site.name}!`, ``, message.trim(), ...(name.trim() ? [``, `— ${name.trim()}`] : [])].join('\n');
}
