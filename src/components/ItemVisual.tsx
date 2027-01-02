import { BatteryCharging, Cable, Headphones, Package, Plug, Shield, Smartphone, Watch } from 'lucide-react';
import { useState } from 'react';
import { imageUrl, type Item } from '../lib/api';
import { kindOf, parseModel } from '../lib/iphone';
import { IPhoneBack, IPhonePair } from './IPhoneArt';

function accessoryIcon(name: string) {
  const n = name.toLowerCase();
  if (/cable|usb|lightning|type-?c/.test(n)) return Cable;
  if (/earbud|airpod|handsfree|headphone|headset|earphone|buds/.test(n)) return Headphones;
  if (/power ?bank/.test(n)) return BatteryCharging;
  if (/charger|adapter|plug/.test(n)) return Plug;
  if (/cover|case|protector|glass/.test(n)) return Shield;
  if (/watch|band/.test(n)) return Watch;
  if (/phone|mobile/.test(n)) return Smartphone;
  return Package;
}

/**
 * The listing's photo from the POS (Products → images) when it has one; otherwise a drawing: an iPhone in its
 * model's camera layout and finish, another phone, or an accessory's icon.
 */
export function ItemVisual({ item, className = '', index = 0, color, view = 'pair' }: {
  item: Item; className?: string; index?: number; color?: string | null; view?: 'pair' | 'back';
}) {
  const [failed, setFailed] = useState<Record<number, boolean>>({});
  const src = item.images[index];
  if (src && !failed[index]) {
    return (
      <img src={imageUrl(src)} alt={item.name} loading="lazy" onError={() => setFailed(f => ({ ...f, [index]: true }))}
        className={`h-full w-full object-contain ${className}`} />
    );
  }
  const kind = kindOf(item);
  if (kind === 'accessory') {
    const Icon = accessoryIcon(`${item.name} ${item.category ?? ''}`);
    return (
      <div className={`grid h-full w-full place-items-center ${className}`}>
        <div className="grid aspect-square w-[48%] place-items-center rounded-[28%] bg-white ring-1 ring-ink/10">
          <Icon className="h-1/2 w-1/2 text-ink/80" strokeWidth={1.3} />
        </div>
      </div>
    );
  }
  const android = kind === 'phone';
  const model = android ? null : parseModel(item);
  // a phone in stock: its own colour, or none (null: a drawing rather than a photo in another colour)
  const finish = color ?? item.units[0]?.color ?? item.colors[0] ?? null;
  return (
    <div className={`grid h-full w-full place-items-center ${className}`}>
      {view === 'back'
        ? <IPhoneBack model={model} color={finish} android={android} className="h-full drop-shadow-lg" />
        : <IPhonePair model={model} color={finish} android={android} className="h-full" />}
    </div>
  );
}
