import { describe, expect, it } from 'vitest';
import type { Item } from './api';
import { applyFilters, emptyFilters, facets } from './filters';
import { memory, money, priceText, ptaLabel, ptaStatuses, titleCase } from './format';
import { cameraLayout, colorSlug, finishColor, frontStyle, isIphone, kindOf, modelLabel, parseModel, phonePhoto } from './iphone';
import { phonePhotos } from '../data/phonePhotos';
import { buyMessage, waLink } from './whatsapp';

const item = (p: Partial<Item>): Item => ({
  id: 1, name: 'Phone', slug: null, brand: 'Apple', model: null, category: null, description: null, price: 1000, inStock: 1,
  images: [], warranty: null, addedAt: '2026-12-01T00:00:00', isPhone: true, ramGb: null, storageGb: null, chipset: null,
  cpuCores: null, operatingSystem: null, displaySize: null, displayResolution: null, refreshRateHz: null, rearCamera: null,
  frontCamera: null, batteryCapacityMah: null, network: null, conditions: [], colors: [], units: [], ...p,
});

describe('iphone', () => {
  it('keeps iPhones only', () => {
    expect(isIphone(item({ name: 'Apple iPhone 13 128GB' }))).toBe(true);
    expect(isIphone(item({ name: 'iPhone 12', brand: null }))).toBe(true);
    expect(isIphone(item({ name: 'Vivo V2409 4GB/128GB', brand: 'vivo', model: 'V2409' }))).toBe(false);
    expect(isIphone(item({ name: 'Apple 20W charger', isPhone: false }))).toBe(false);
  });
  it('reads the model from the name or from Apple\'s identifier', () => {
    expect(modelLabel(item({ name: 'Apple iPhone 13 Pro Max 256GB' }))).toBe('iPhone 13 Pro Max');
    expect(modelLabel(item({ name: 'Apple iPhone14,5 128GB', model: 'iPhone14,5' }))).toBe('iPhone 13');
    expect(modelLabel(item({ name: 'Apple iPhone18,3 256GB', model: 'iPhone18,3' }))).toBe('iPhone 17');
    expect(modelLabel(item({ name: 'Apple iPhone18,1 256GB', model: 'iPhone18,1' }))).toBe('iPhone 17 Pro');
    expect(modelLabel(item({ name: 'Apple iPhone18,4 256GB', model: 'iPhone18,4' }))).toBe('iPhone Air');
    expect(modelLabel(item({ name: 'iphone xs max 64gb' }))).toBe('iPhone XS Max');
    expect(modelLabel(item({ name: 'iPhone 16e 128GB' }))).toBe('iPhone 16e');
    expect(parseModel(item({ name: 'iPhone 15 Pro' }))!.rank).toBeGreaterThan(parseModel(item({ name: 'iPhone 15 Plus' }))!.rank);
  });
  it('draws the right camera and front for the model', () => {
    const l = (n: string) => cameraLayout(parseModel(item({ name: n })));
    expect(l('iPhone 15 Pro')).toBe('pro');
    expect(l('iPhone 13')).toBe('square-diagonal');
    expect(l('iPhone 11')).toBe('square-vertical');
    expect(l('iPhone 16')).toBe('pill-16');
    expect(l('iPhone XR')).toBe('single');
    expect(frontStyle(parseModel(item({ name: 'iPhone 14 Pro' })))).toBe('island');
    expect(frontStyle(parseModel(item({ name: 'iPhone 14' })))).toBe('notch');
    expect(frontStyle(parseModel(item({ name: 'iPhone SE' })))).toBe('home');
  });
  it('knows Apple finish names', () => {
    expect(finishColor('Natural Titanium')).toBe('#bdb6aa');
    expect(finishColor('midnight')).toBe('#232a31');
    expect(finishColor('Midnight Green')).toBe('#4e5851');
    expect(finishColor('Unknown')).toBeNull();
  });
});

describe('format', () => {
  it('title-cases and shows memory and money', () => {
    expect(titleCase('SPACE black')).toBe('Space Black');
    expect(titleCase('iPhone')).toBe('iPhone');
    expect(memory({ ramGb: 6, storageGb: 128 })).toBe('6GB / 128GB');
    expect(money(149000)).toBe('Rs 149,000');
  });
});

describe('whatsapp', () => {
  it('builds a wa.me link with the message encoded', () => {
    expect(waLink('Hi & bye', '+92 300-1234567')).toBe('https://wa.me/923001234567?text=Hi%20%26%20bye');
  });
  it('the buy message names the iPhone, the chosen unit and the price', () => {
    const m = buyMessage(item({ name: 'Apple iPhone 13 128GB', storageGb: 128, price: 142000 }),
      { id: 5, condition: 'Used', color: 'midnight', batteryHealthPercent: 91, osVersion: null, ptaStatus: 'JV' }, 'https://x/item/1');
    expect(m).toContain('*iPhone 13 128GB*');
    expect(m).toContain('Condition: Used');
    expect(m).toContain('Color: Midnight');
    expect(m).toContain('Battery health: 91%');
    expect(m).toContain('PTA: JV');
    expect(m).toContain('Price: Rs 142,000');
    expect(m).toContain('https://x/item/1');
  });
});

describe('filters', () => {
  const u = (condition: string, h: number | null) => ({ id: Math.random(), condition, color: null, batteryHealthPercent: h, osVersion: null });
  const items = [
    item({ id: 1, name: 'Apple iPhone 13 128GB', storageGb: 128, price: 142000, conditions: ['Used'], units: [u('Used', 88)], addedAt: '2026-12-02' }),
    item({ id: 2, name: 'Apple iPhone 15 Pro 256GB', storageGb: 256, price: 330000, conditions: ['Used'], units: [u('Used', 96)], addedAt: '2026-12-01' }),
    item({ id: 3, name: 'Apple iPhone 13 Pro 128GB', storageGb: 128, price: 190000, conditions: ['New'], units: [u('New', null)], addedAt: '2026-12-03' }),
  ];
  it('filters by model, variant, storage, condition and battery', () => {
    expect(applyFilters(items, { ...emptyFilters, gen: '13' }).map(i => i.id)).toEqual([3, 1]);
    expect(applyFilters(items, { ...emptyFilters, gen: '13', variant: 'base' }).map(i => i.id)).toEqual([1]);
    expect(applyFilters(items, { ...emptyFilters, variant: 'Pro' }).map(i => i.id)).toEqual([3, 2]);
    expect(applyFilters(items, { ...emptyFilters, battery: '90' }).map(i => i.id)).toEqual([3, 2]);   // new phones count as 100%
    expect(applyFilters(items, { ...emptyFilters, q: '13 pro' }).map(i => i.id)).toEqual([3]);
    expect(applyFilters(items, { ...emptyFilters, sort: 'model' }).map(i => i.id)).toEqual([2, 3, 1]);
  });
  it('offers only what is in stock, newest model first', () => {
    expect(facets(items)).toEqual({ kinds: ['iphone'], gens: ['15', '13'], variants: ['base', 'Pro'], brands: [], conditions: ['New', 'Used'], storages: [128, 256] });
  });
  it('lists iPhones first, then other phones, then accessories', () => {
    const mixed = [
      item({ id: 10, name: 'Anker charger', brand: 'Anker', isPhone: false, addedAt: '2026-12-09' }),
      item({ id: 11, name: 'vivo V2310', brand: 'vivo', addedAt: '2026-12-08' }),
      ...items,
    ];
    expect(mixed.map(kindOf)).toEqual(['accessory', 'phone', 'iphone', 'iphone', 'iphone']);
    expect(applyFilters(mixed, emptyFilters).map(i => i.id)).toEqual([3, 1, 2, 11, 10]);
    expect(applyFilters(mixed, { ...emptyFilters, kind: 'accessory' }).map(i => i.id)).toEqual([10]);
    expect(applyFilters(mixed, { ...emptyFilters, kind: 'phone', brand: 'Vivo' }).map(i => i.id)).toEqual([11]);
    expect(facets(mixed).kinds).toEqual(['iphone', 'phone', 'accessory']);
    expect(facets(mixed).brands).toEqual(['Anker', 'Vivo']);
  });
});

describe('hidden price', () => {
  it('asks for the price instead of showing one', () => {
    const hidden = item({ id: 30, name: 'iPhone 13', model: 'iPhone 13', price: null });
    expect(priceText(null)).toBe('Ask for price');
    expect(priceText(0)).toBe('Ask for price');
    expect(priceText(125000)).toBe(money(125000));
    expect(buyMessage(hidden, null)).toContain('What is the price?');
    expect(buyMessage(hidden, null)).not.toContain('Price:');
    const priced = [item({ id: 31, name: 'iPhone 12', model: 'iPhone 12', price: 90000 }), hidden, item({ id: 32, name: 'iPhone 11', model: 'iPhone 11', price: 60000 })];
    expect(applyFilters(priced, { ...emptyFilters, sort: 'price-asc' }).map(i => i.id)).toEqual([32, 31, 30]);
    expect(applyFilters(priced, { ...emptyFilters, sort: 'price-desc' }).map(i => i.id)).toEqual([31, 32, 30]);
  });
});

describe('phonePhoto', () => {
  const photo = (name: string, color?: string | null) => phonePhoto(parseModel({ name, model: null }), color);
  it('gives a phone the real photo of its design in its own colour', () => {
    expect(photo('Apple iPhone 17 256GB', 'Sage')).toBe('/phones/iphone-17--sage.webp');
    expect(photo('Apple iPhone 15 Pro Max 256GB', 'Natural Titanium')).toBe('/phones/iphone-15-pro--natural-titanium.webp');
    expect(photo('iPhone 16 Pro', 'Natural')).toBe('/phones/iphone-16-pro--natural-titanium.webp');
    expect(photo('iPhone 13 mini', '(PRODUCT)RED')).toBe('/phones/iphone-13--product-red.webp');
    expect(photo('iPhone 11 Pro Max', 'Space Grey')).toBe('/phones/iphone-11-pro--space-gray.webp');
    expect(photo('iPhone XS Max', 'Space Gray')).toBe('/phones/iphone-xs--space-gray.webp');
  });
  it('never shows a photo in another colour: a colour without a photo, or none, is drawn', () => {
    expect(photo('iPhone 17', 'Mist Blue')).toBeNull();
    expect(photo('iPhone 17', null)).toBeNull();
  });
  it('a showcase without a colour gets any photo of the model', () => {
    expect(photo('iPhone 17 Pro')).toMatch(/^\/phones\/iphone-17-pro--.+\.webp$/);
  });
  it('reads the iPhone Air', () => {
    expect(parseModel({ name: 'Apple iPhone Air 512GB', model: null })?.label).toBe('iPhone Air');
  });
  it('has no photo for a model it does not know, so a drawing is shown', () => {
    expect(photo('iPhone 8')).toBeNull();
    expect(phonePhoto(null)).toBeNull();
  });
  it('every photo has its file name from its design and colour', () => {
    for (const p of phonePhotos) expect(p.key).toBe(`${p.design}--${colorSlug(p.color)}`);
  });
});

describe('PTA status', () => {
  it('names PTA as approved and leaves the others as they are', () => {
    expect(ptaLabel('PTA')).toBe('PTA approved');
    expect(ptaLabel('Non-PTA')).toBe('Non-PTA');
    expect(ptaLabel('JV')).toBe('JV');
    expect(ptaLabel(null)).toBeNull();
    expect(ptaLabel(' ')).toBeNull();
  });
  it('lists each status of the phones in stock once, PTA first', () => {
    const units = ['Non-PTA', 'JV', null, 'PTA', 'JV'].map(ptaStatus => ({ ptaStatus }));
    expect(ptaStatuses({ units })).toEqual(['PTA', 'JV', 'Non-PTA']);
    expect(ptaStatuses({ units: [{}] })).toEqual([]);
  });
});
