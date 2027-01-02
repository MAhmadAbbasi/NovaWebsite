import { useId } from 'react';
import { cameraLayout, finishColor, frontStyle, isLight, phonePhoto, type IphoneModel } from '../lib/iphone';

/* Drawn iPhones (SVG): the right camera layout for the model and the right finish for the color, so a listing
   without a photo still looks like the phone it is. Coordinates: 200 x 412, about an iPhone's proportions. */

const W = 200, H = 412, R = 34;

function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c + amt * 255)));
  return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map(c => f(c).toString(16).padStart(2, '0')).join('')}`;
}

function Lens({ x, y, r, body, id }: { x: number; y: number; r: number; body: string; id: string }) {
  return (
    <g>
      <circle cx={x} cy={y + 1.2} r={r + 1.5} fill="rgba(0,0,0,.35)" />
      <circle cx={x} cy={y} r={r} fill={`url(#${id}-ring)`} />
      <circle cx={x} cy={y} r={r * 0.82} fill={shade(body, -0.35)} />
      <circle cx={x} cy={y} r={r * 0.68} fill={`url(#${id}-glass)`} />
      <circle cx={x} cy={y} r={r * 0.34} fill="#05060a" />
      <circle cx={x - r * 0.25} cy={y - r * 0.28} r={r * 0.16} fill="rgba(160,190,255,.55)" />
      <circle cx={x + r * 0.2} cy={y + r * 0.22} r={r * 0.07} fill="rgba(255,255,255,.35)" />
    </g>
  );
}

function Dot({ x, y, r, fill }: { x: number; y: number; r: number; fill: string }) {
  return <circle cx={x} cy={y} r={r} fill={fill} stroke="rgba(0,0,0,.25)" strokeWidth=".8" />;
}

type Layout = ReturnType<typeof cameraLayout> | 'android';

function Camera({ layout, body, id }: { layout: Layout; body: string; id: string }) {
  const bump = shade(body, isLight(body) ? -0.06 : 0.05);
  const flash = '#f3ecd6';
  const plate = (x: number, y: number, w: number, h: number, rx: number) => (
    <g>
      <rect x={x} y={y + 1.5} width={w} height={h} rx={rx} fill="rgba(0,0,0,.28)" />
      <rect x={x} y={y} width={w} height={h} rx={rx} fill={bump} stroke="rgba(255,255,255,.18)" strokeWidth="1" />
      <rect x={x} y={y} width={w} height={h} rx={rx} fill={`url(#${id}-sheen)`} opacity=".7" />
    </g>
  );
  switch (layout) {
    case 'pro':
      return (<g>{plate(14, 14, 98, 98, 26)}
        <Lens x={39} y={39} r={18} body={body} id={id} /><Lens x={39} y={87} r={18} body={body} id={id} /><Lens x={84} y={63} r={18} body={body} id={id} />
        <Dot x={86} y={29} r={6} fill={flash} /><Dot x={86} y={97} r={6} fill="#14161c" /></g>);
    case 'square-vertical':
      return (<g>{plate(14, 14, 74, 94, 22)}
        <Lens x={38} y={38} r={15.5} body={body} id={id} /><Lens x={38} y={84} r={15.5} body={body} id={id} />
        <Dot x={70} y={61} r={5.5} fill={flash} /></g>);
    case 'square-diagonal':
      return (<g>{plate(14, 14, 88, 88, 24)}
        <Lens x={38} y={38} r={16} body={body} id={id} /><Lens x={78} y={78} r={16} body={body} id={id} />
        <Dot x={80} y={34} r={5.5} fill={flash} /></g>);
    case 'vertical-pill':
      return (<g>{plate(16, 16, 44, 104, 22)}
        <Lens x={38} y={39} r={15} body={body} id={id} /><Lens x={38} y={97} r={15} body={body} id={id} />
        <Dot x={38} y={68} r={4.5} fill={flash} /></g>);
    case 'pill-16':
      return (<g>{plate(16, 16, 46, 108, 23)}
        <Lens x={39} y={40} r={16} body={body} id={id} /><Lens x={39} y={100} r={16} body={body} id={id} />
        <Dot x={76} y={42} r={5.5} fill={flash} /></g>);
    case 'android':
      return (<g>{plate(14, 14, 62, 128, 28)}
        <Lens x={45} y={44} r={17} body={body} id={id} /><Lens x={45} y={84} r={14} body={body} id={id} /><Lens x={45} y={118} r={10} body={body} id={id} />
        <Dot x={92} y={30} r={5.5} fill="#f3ecd6" /></g>);
    default:
      return (<g>{plate(16, 16, 40, 40, 20)}<Lens x={36} y={36} r={14} body={body} id={id} /><Dot x={70} y={34} r={4.5} fill={flash} /></g>);
  }
}

function Defs({ id, body, matte }: { id: string; body: string; matte: boolean }) {
  return (
    <defs>
      <linearGradient id={`${id}-frame`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={shade(body, -0.25)} /><stop offset=".08" stopColor={shade(body, 0.18)} />
        <stop offset=".5" stopColor={shade(body, -0.05)} /><stop offset=".92" stopColor={shade(body, 0.18)} /><stop offset="1" stopColor={shade(body, -0.25)} />
      </linearGradient>
      <linearGradient id={`${id}-back`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={shade(body, 0.07)} /><stop offset=".55" stopColor={body} /><stop offset="1" stopColor={shade(body, -0.09)} />
      </linearGradient>
      <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity={matte ? 0.12 : 0.32} /><stop offset=".4" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <radialGradient id={`${id}-ring`}>
        <stop offset=".7" stopColor={shade(body, -0.2)} /><stop offset=".9" stopColor={shade(body, 0.25)} /><stop offset="1" stopColor={shade(body, -0.3)} />
      </radialGradient>
      <radialGradient id={`${id}-glass`} cx=".4" cy=".35">
        <stop offset="0" stopColor="#2b3550" /><stop offset=".6" stopColor="#0c0f18" /><stop offset="1" stopColor="#020306" />
      </radialGradient>
      <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={shade(body, isLight(body) ? -0.25 : 0.25)} /><stop offset=".55" stopColor="#1c1530" /><stop offset="1" stopColor="#05050a" />
      </linearGradient>
      <radialGradient id={`${id}-glow`} cx=".75" cy=".25" r=".7">
        <stop offset="0" stopColor={shade(body, isLight(body) ? -0.1 : 0.35)} stopOpacity=".9" /><stop offset="1" stopColor="#000" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

/** A real photo of the back of the model */
function PhonePhoto({ src, model, className = '' }: { src: string; model: IphoneModel | null; className?: string }) {
  return <img src={src} alt={`${model?.label ?? 'iPhone'}, back`} draggable={false} loading="lazy" decoding="async" className={`w-auto max-w-none select-none object-contain ${className}`} />;
}

/** The back of the iPhone: the real photo of its model in its colour, or a drawing in its camera layout and finish when there is none */
export function IPhoneBack({ model, color, className = '', android = false }: { model: IphoneModel | null; color?: string | null; className?: string; android?: boolean }) {
  const id = useId().replace(/:/g, '');
  const photo = android ? null : phonePhoto(model, color);
  if (photo) return <PhonePhoto src={photo} model={model} className={className} />;
  const body = finishColor(color) ?? '#2a2e36';
  const matte = model?.variant === 'Pro' || model?.variant === 'Pro Max';
  return (
    <svg viewBox={`-6 -6 ${W + 12} ${H + 14}`} className={className} role="img" aria-label={`${android ? 'Phone' : model?.label ?? 'iPhone'}${color ? `, ${color}` : ''}, back`}>
      <Defs id={id} body={body} matte={matte} />
      <rect x="0" y="6" width={W} height={H} rx={R} fill="rgba(0,0,0,.45)" filter="blur(6px)" />
      <rect x="0" y="0" width={W} height={H} rx={R} fill={`url(#${id}-frame)`} />
      <rect x="3.5" y="3.5" width={W - 7} height={H - 7} rx={R - 3} fill={`url(#${id}-back)`} />
      <rect x="3.5" y="3.5" width={W - 7} height={H - 7} rx={R - 3} fill={`url(#${id}-sheen)`} />
      <Camera layout={android ? 'android' : cameraLayout(model)} body={body} id={id} />
      {/* side buttons */}
      <rect x={W - 1} y="120" width="2.5" height="46" rx="1.2" fill={shade(body, -0.2)} />
      <rect x="-1.5" y="92" width="2.5" height="18" rx="1.2" fill={shade(body, -0.2)} />
      <rect x="-1.5" y="126" width="2.5" height="30" rx="1.2" fill={shade(body, -0.2)} />
      <rect x="-1.5" y="164" width="2.5" height="30" rx="1.2" fill={shade(body, -0.2)} />
    </svg>
  );
}

/** The front: screen on, with the notch, Dynamic Island or home button of the model */
export function IPhoneFront({ model, color, className = '', android = false }: { model: IphoneModel | null; color?: string | null; className?: string; android?: boolean }) {
  const id = useId().replace(/:/g, '');
  const body = finishColor(color) ?? '#2a2e36';
  const style = android ? 'punch' : frontStyle(model);
  const home = style === 'home';
  const top = home ? 62 : 10, bottom = home ? 62 : 10, side = home ? 12 : 10;
  const sx = side, sy = top, sw = W - side * 2, sh = H - top - bottom, srx = home ? 2 : R - 9;
  return (
    <svg viewBox={`-6 -6 ${W + 12} ${H + 14}`} className={className} role="img" aria-label={`${android ? 'Phone' : model?.label ?? 'iPhone'}, front`}>
      <Defs id={id} body={body} matte={false} />
      <rect x="0" y="6" width={W} height={H} rx={R} fill="rgba(0,0,0,.45)" filter="blur(6px)" />
      <rect x="0" y="0" width={W} height={H} rx={R} fill={`url(#${id}-frame)`} />
      <rect x="3" y="3" width={W - 6} height={H - 6} rx={R - 3} fill={home ? (isLight(body) ? '#f2f2f0' : '#0b0b0d') : '#050507'} />
      <rect x={sx} y={sy} width={sw} height={sh} rx={srx} fill={`url(#${id}-wall)`} />
      <rect x={sx} y={sy} width={sw} height={sh} rx={srx} fill={`url(#${id}-glow)`} />
      {/* clock */}
      <text x={W / 2} y={sy + (home ? 70 : 92)} textAnchor="middle" fill="rgba(255,255,255,.92)" fontFamily="Inter, system-ui" fontSize="46" fontWeight="300">9:41</text>
      <text x={W / 2} y={sy + (home ? 34 : 56)} textAnchor="middle" fill="rgba(255,255,255,.7)" fontFamily="Inter, system-ui" fontSize="10" fontWeight="500">Monday, 9 June</text>
      {/* dock */}
      <rect x={sx + 12} y={sy + sh - 52} width={sw - 24} height="40" rx="14" fill="rgba(255,255,255,.14)" />
      {[0, 1, 2, 3].map(n => <rect key={n} x={sx + 22 + n * ((sw - 44 - 28) / 3)} y={sy + sh - 46} width="28" height="28" rx="7" fill={['#34c759', '#0a84ff', '#ff9f0a', '#ff375f'][n]} opacity=".9" />)}
      {style === 'island' && <rect x={W / 2 - 30} y="18" width="60" height="17" rx="8.5" fill="#000" />}
      {style === 'notch' && <path d={`M${W / 2 - 42} ${sy} h84 v4 a14 14 0 0 1 -14 14 h-56 a14 14 0 0 1 -14 -14 z`} fill="#000" />}
      {style === 'punch' && <circle cx={W / 2} cy="24" r="6.5" fill="#000" />}
      {home && <><circle cx={W / 2} cy={H - 31} r="15" fill="none" stroke={isLight(body) ? '#bbb' : '#333'} strokeWidth="2" /><rect x={W / 2 - 16} y="30" width="32" height="4" rx="2" fill={isLight(body) ? '#bbb' : '#222'} /></>}
      <rect x={sx} y={sy} width={sw} height={sh} rx={srx} fill={`url(#${id}-sheen)`} opacity=".35" />
    </svg>
  );
}

/** The phone as on a product page: the real photo of the back when there is one, otherwise the front and back drawn */
export function IPhonePair({ model, color, className = '', android = false }: { model: IphoneModel | null; color?: string | null; className?: string; android?: boolean }) {
  const photo = android ? null : phonePhoto(model, color);
  if (photo) return (
    <div className={`relative h-full w-full ${className}`}>
      <img src={photo} alt={`${model?.label ?? 'iPhone'}, back`} draggable={false} loading="lazy" decoding="async"
        className="absolute inset-0 m-auto h-[94%] w-full select-none object-contain drop-shadow-[0_18px_24px_rgba(23,21,15,.28)]" />
    </div>
  );
  return (
    <div className={`relative aspect-[1/1] ${className}`}>
      <IPhoneFront model={model} color={color} android={android} className="absolute left-[14%] top-[6%] h-[88%] -rotate-[4deg] drop-shadow-2xl" />
      <IPhoneBack model={model} color={color} android={android} className="absolute right-[12%] top-[4%] h-[88%] rotate-[5deg] drop-shadow-2xl" />
    </div>
  );
}
