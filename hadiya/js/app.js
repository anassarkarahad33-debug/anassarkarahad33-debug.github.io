/*
  Hadiya prototype: a single-page app with hash routes and no backend.
  Cart, orders and sender details are kept in this browser (localStorage) only.
  Store content lives in js/data.js; interface text lives in js/i18n.js.
*/
{
const S = window.STORE, I = window.I18N;
let lang = 'en'; // when Arabic is added to i18n.js, set this to 'ar' (e.g. from a language switch)

/* ---------- helpers ---------- */
const D = () => I[lang] || I.en;
const t = (k, v = {}) => String(D()[k] ?? I.en[k] ?? k).replace(/\{(\w+)\}/g, (_, n) => v[n] ?? '');
const L = o => o == null ? '' : typeof o === 'string' ? o : (o[lang] ?? o.en ?? '');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => t('money', { n: Math.round(n).toLocaleString(D()._locale) });
const pad = n => String(n).padStart(2, '0');
const isoDay = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const parseDay = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
const fmtDay = s => s ? parseDay(s).toLocaleDateString(D()._locale, { weekday: 'short', day: 'numeric', month: 'short' }) : '';
const fmtStamp = ms => new Date(ms).toLocaleString(D()._locale, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const rid = () => Math.random().toString(36).slice(2, 9);
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

/* ---------- storage (falls back to memory if localStorage is unavailable) ---------- */
const KEY = 'hadiya:', mem = {};
const load = (k, d) => { try { const v = localStorage.getItem(KEY + k); if (v) return JSON.parse(v); } catch (e) {} return mem[k] ?? d; };
const save = (k, v) => { mem[k] = v; try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) {} };
let cart = load('cart', []);
const orders = load('orders', {});
const blobs = {}; // uploaded video previews (object URLs), kept in memory only

/* ---------- catalogue helpers ---------- */
const P = id => S.products.find(p => p.id === id);
const defaults = p => Object.fromEntries((p.options || []).map(o => [o.id, o.choices[0].id]));
const choice = (p, oid, cid) => p.options?.find(o => o.id === oid)?.choices.find(c => c.id === cid);
const unitPrice = (p, opts) => p.price + (p.options || []).reduce((s, o) => s + (choice(p, o.id, opts[o.id])?.add || 0), 0);
const fromPrice = p => (p.options || []).some(o => o.choices.some(c => c.add));
const optSummary = (p, opts) => (p.options || []).map(o => L(choice(p, o.id, opts[o.id])?.label)).filter(Boolean).join(' · ');
const colorOf = (p, opts) => choice(p, 'color', opts.color)?.hex;
const limitSec = (p, opts) => choice(p, 'length', opts.length)?.seconds || 120;
const viewsOf = p => p.video === 'screen' ? ['open', 'closed', 'screen'] : ['main', 'detail', 'card'];
const cityName = id => L(S.cities.find(c => c.id === id)?.name);
const slotName = id => L(S.timeSlots.find(s => s.id === id)?.label);
const presetOf = id => S.presets.find(x => x.id === id);
const defPreset = g => S.occasions.find(o => o.id === g.occasion)?.preset || S.presets[0].id;
const totals = items => {
  let sub = 0, ship = 0;
  for (const i of items) {
    const line = unitPrice(P(i.productId), i.opts) * i.qty;
    sub += line;
    if (line < S.pricing.freeDeliveryFrom) ship += S.pricing.deliveryFee;
  }
  const total = sub + ship;
  return { sub, ship, total, vat: total * S.pricing.vatRate / (1 + S.pricing.vatRate) };
};

/* ---------- demo order so tracking can be tried straight away ---------- */
const DEMO = 'HD-100245';
if (!orders[DEMO]) {
  const now = Date.now(), H = 3600e3;
  orders[DEMO] = {
    num: DEMO, demo: true, placedAt: now - 30 * H, stage: 2, history: [now - 30 * H, now - 26 * H, now - 4 * H],
    sender: { name: 'Faisal', phone: '0500000000', email: 'sender@example.com' },
    payment: { method: 'mada', last4: '4242' },
    items: [{ id: 'demo1', productId: 'velvet-video-box', qty: 1, opts: { size: 'classic', length: '60', color: 'emerald' },
      gift: { done: true, name: 'Noura', phone: '0500000001', city: 'riyadh', district: 'Al Olaya', street: 'King Fahd Road, building 12',
        date: isoDay(new Date()), slot: 'evening', surprise: true, occasion: 'birthday',
        message: 'Happy birthday! Open the lid, there is something I want to tell you.', from: 'Faisal', video: { type: 'preset', id: 'birthday' } } }]
  };
  orders[DEMO].totals = totals(orders[DEMO].items);
  save('orders', orders);
}

/* ---------- icons ---------- */
const ICONS = {
  cake: '<path d="M6 27h20M8 27V17h16v10M8 21.5c2.7 2 5.3 2 8 0s5.3-2 8 0M16 17v-5"/><path d="M16 9c-1.3-1.4-1.3-2.8 0-4.5 1.3 1.7 1.3 3.1 0 4.5z"/>',
  heart: '<path d="M16 27S5 20.5 5 12.5A5.5 5.5 0 0 1 16 10a5.5 5.5 0 0 1 11 2.5C27 20.5 16 27 16 27z"/>',
  moon: '<path d="M20 5.5a11 11 0 1 0 7 17.5A9 9 0 0 1 20 5.5z"/><path d="M24 7l.9 2 2.1.3-1.5 1.5.4 2.1-1.9-1-1.9 1 .4-2.1-1.5-1.5 2.1-.3z"/>',
  rings: '<circle cx="12" cy="19" r="7"/><circle cx="20" cy="19" r="7"/><path d="M9.5 9.5L12 6l2.5 3.5L12 12z"/>',
  flower: '<circle cx="16" cy="12" r="3"/><path d="M16 9c-1-4 3-5 3-1 4-1 4 4 0 4 2 3-2 6-3 3-1 3-5 0-3-3-4 0-4-5 0-4 0-4 4-3 3 1"/><path d="M16 17v11M16 23c-3 0-5-2-5-4 3 0 5 2 5 4z"/>',
  bag: '<path d="M7 11h18l-1.5 16h-15z"/><path d="M12 14V9.5a4 4 0 0 1 8 0V14"/>',
  gift: '<rect x="5" y="11" width="22" height="6" rx="1"/><path d="M7 17v10h18V17M16 11v16M16 11c-3-6-9-5-7-1 1 2 7 1 7 1zm0 0c3-6 9-5 7-1-1 2-7 1-7 1z"/>',
  video: '<rect x="4" y="9" width="17" height="14" rx="2.5"/><path d="M21 14l7-4v12l-7-4z"/>',
  truck: '<path d="M3 8h15v14H3zM18 12h6l4 5v5H18z"/><circle cx="9" cy="24" r="2.5"/><circle cx="23" cy="24" r="2.5"/>',
  play: '<path d="M11 8l14 8-14 8z"/>',
  check: '<path d="M7 16.5l6 6L25 10"/>',
  upload: '<path d="M16 21V6M10 12l6-6 6 6M6 21v5h20v-5"/>',
  lock: '<rect x="7" y="14" width="18" height="13" rx="2"/><path d="M11 14v-4a5 5 0 0 1 10 0v4"/>',
  menu: '<path d="M5 9h22M5 16h22M5 23h22"/>',
  calendar: '<rect x="5" y="7" width="22" height="20" rx="2"/><path d="M5 13h22M11 4v6M21 4v6"/>',
  box: '<path d="M4 10l12-5 12 5v13l-12 5-12-5z"/><path d="M4 10l12 5 12-5M16 15v13"/>',
  spark: '<path d="M16 4l2.5 8.5L27 16l-8.5 2.5L16 27l-2.5-8.5L5 16l8.5-2.5z"/>'
};
const icon = n => `<svg class="ic" viewBox="0 0 32 32" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const logo = () => '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 16h22v11H5z"/><path d="M6.5 16l2-10.5h15l2 10.5"/><rect x="11" y="8" width="10" height="5.5" rx="1"/></svg>';

/* ---------- placeholder illustrations (inline SVG) ---------- */
let uid = 0;
const shade = (hex, p) => {
  const n = parseInt(hex.slice(1), 16), to = p < 0 ? 0 : 255, a = Math.abs(p);
  const ch = s => Math.round(((n >> s) & 255) + (to - ((n >> s) & 255)) * a);
  return '#' + ((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1);
};
const svg = (vb, inner) => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
const goldDef = id => `<linearGradient id="${id}gd" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9c7a38"/><stop offset=".5" stop-color="#ead08f"/><stop offset="1" stop-color="#a8843f"/></linearGradient>`;

function boxArt({ color = '#1f5a3f', view = 'open', filling = 'tissue', rose = '#a3172b', line1 = '', line2 = '', msgs = null } = {}) {
  const id = 'b' + (++uid), gold = '#c9a45c';
  const defs = `<defs>${goldDef(id)}
    <linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(color, .14)}"/><stop offset="1" stop-color="${shade(color, -.38)}"/></linearGradient>
    <linearGradient id="${id}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(color, -.28)}"/><stop offset="1" stop-color="${shade(color, .06)}"/></linearGradient>
    <linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".32" stop-color="#fff" stop-opacity=".12"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <radialGradient id="${id}g" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#21402f"/><stop offset="1" stop-color="#040706"/></radialGradient>
    <filter id="${id}n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
  </defs>`;
  const vel = (d, fill) => `<path d="${d}" fill="${fill}"/><path d="${d}" fill="#000" filter="url(#${id}n)" opacity=".5"/>`;
  const shadow = '<ellipse cx="200" cy="338" rx="156" ry="13" fill="#000" opacity=".22"/>';

  if (view === 'closed') {
    return svg('0 0 400 360', defs + shadow +
      vel('M70 196H330V332H70Z', `url(#${id}f)`) +
      vel('M86 118H314L338 150H62Z', shade(color, .1)) +
      vel('M62 150H338V200H62Z', `url(#${id}f)`) +
      `<path d="M62 150H338V200H62Z" fill="url(#${id}s)"/>
      <path d="M62 200H338" stroke="${gold}" stroke-width="3"/>
      <path d="M86 118H314L338 150H62Z" fill="none" stroke="${gold}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M193 118h14l3 32h-20z" fill="url(#${id}gd)"/>
      <rect x="190" y="150" width="20" height="182" fill="url(#${id}gd)"/>
      <path d="M200 120c-28-30-60-12-46 4 9 10 30 2 46-4zm0 0c28-30 60-12 46 4-9 10-30 2-46-4z" fill="url(#${id}gd)" stroke="#8a6a2e" stroke-width="1"/>
      <circle cx="200" cy="120" r="8" fill="url(#${id}gd)" stroke="#8a6a2e" stroke-width="1"/>`);
  }

  const scr = (a, b, cls, delay) => {
    const fs = Math.min(24, 300 / Math.max(String(b).length, 8));
    return `<g class="msg ${cls}"${delay != null ? ` style="animation-delay:${delay}s"` : ''}>
      <text x="200" y="104" text-anchor="middle" class="sv-s1">${esc(a)}</text>
      <text x="200" y="132" text-anchor="middle" class="sv-s2" font-size="${fs.toFixed(1)}">${esc(b)}</text></g>`;
  };
  const screen = msgs ? msgs.map((m, i) => scr(m[0], m[1], 'm' + i, i * 4)).join('') : scr(line1, line2, 'm0');
  const sparkles = [[136, 80, 1.6, 0], [268, 84, 1.3, .8], [150, 150, 1.2, 1.4], [258, 146, 1.6, .4], [232, 76, 1, 1.9]]
    .map(([x, y, r, d]) => `<circle class="tw" cx="${x}" cy="${y}" r="${r}" fill="#e9cf91" style="animation-delay:${d}s"/>`).join('');
  let inside = '';
  if (filling === 'roses') {
    const dk = shade(rose, -.4), row = (y, r, n, x0, x1) => Array.from({ length: n }, (_, i) => {
      const x = x0 + (x1 - x0) * i / (n - 1);
      return `<g transform="translate(${x.toFixed(1)} ${y})"><circle r="${r}" fill="${rose}"/><circle r="${r}" fill="${dk}" opacity=".18"/><path d="M${-r * .62} ${r * .1}a${r * .62} ${r * .62} 0 1 1 ${r * .7} ${r * .55}M${-r * .25} ${-r * .1}a${r * .3} ${r * .3} 0 1 1 ${r * .35} ${r * .3}" fill="none" stroke="${dk}" stroke-width="1.6" stroke-linecap="round"/></g>`;
    }).join('');
    inside = row(206, 13, 8, 104, 296) + row(219, 15, 8, 90, 310);
  } else {
    inside = `<path d="M98 201H302L322 226H78Z" fill="#efe1c2"/><path d="M130 201l-24 25M200 201v25M270 201l24 25" stroke="#d6c193" stroke-width="1.4"/>`;
  }
  const vb = view === 'screen' ? '96 36 208 166' : '0 0 400 360';
  // What plays on the lid screen. When animated (hero), it is drawn as a separate light
  // layer on top, so the textured box underneath never has to repaint while it plays.
  const play = `${sparkles}${screen}
    <path d="M128 160l6 4-6 4z" fill="#e9cf91"/>
    <rect x="140" y="162.5" width="128" height="3" rx="1.5" fill="#fff" opacity=".16"/>
    <rect class="prog" x="140" y="162.5" width="${msgs ? 128 : 52}" height="3" rx="1.5" fill="#e9cf91"/>`;
  const base = svg(vb, defs + shadow +
    vel('M92 40H308L316 198H84Z', `url(#${id}l)`) +
    `<path d="M92 40H308L316 198H84Z" fill="none" stroke="${gold}" stroke-width="3" stroke-linejoin="round"/>
    <rect x="111" y="57" width="178" height="124" rx="9" fill="#0a0c0b" stroke="${gold}" stroke-opacity=".7" stroke-width="1.5"/>
    <rect x="118" y="64" width="164" height="110" rx="4" fill="url(#${id}g)"/>
    ${msgs ? '' : play}
    <path d="M118 64h164v24c-60 10-110 4-164 16z" fill="#fff" opacity=".04"/>
    <path d="M84 198H316L338 228H62Z" fill="${shade(color, -.62)}"/>
    ${inside}` +
    vel('M62 228H338V332H62Z', `url(#${id}f)`) +
    `<path d="M62 228H338V332H62Z" fill="url(#${id}s)"/>
    <path d="M62 228H338" stroke="${gold}" stroke-width="3"/>
    <circle cx="200" cy="281" r="19" fill="none" stroke="${gold}" stroke-width="1.5"/>
    <text x="200" y="289" text-anchor="middle" font-size="22" fill="${gold}" class="sv-serif">${esc(S.brand.monogram)}</text>`);
  return msgs ? `<div class="layers">${base}${svg(vb, play)}</div>` : base;
}

function perfumeArt(id) {
  return `<defs>${goldDef(id)}
    <linearGradient id="${id}a" x1="0" x2="1"><stop offset="0" stop-color="#5e3a12"/><stop offset=".45" stop-color="#c8913f"/><stop offset="1" stop-color="#553510"/></linearGradient>
    <linearGradient id="${id}b" x1="0" x2="1"><stop offset="0" stop-color="#6a2b37"/><stop offset=".45" stop-color="#d0959c"/><stop offset="1" stop-color="#5a2330"/></linearGradient></defs>
  <ellipse cx="205" cy="330" rx="150" ry="12" fill="#000" opacity=".18"/>
  <ellipse cx="88" cy="318" rx="15" ry="7" fill="#a3172b" transform="rotate(-20 88 318)"/><ellipse cx="108" cy="326" rx="12" ry="6" fill="#c0283e" transform="rotate(25 108 326)"/><ellipse cx="338" cy="322" rx="13" ry="6" fill="#a3172b" transform="rotate(15 338 322)"/>
  <rect x="160" y="102" width="34" height="32" fill="url(#${id}gd)"/>
  <rect x="146" y="50" width="62" height="56" rx="8" fill="url(#${id}gd)"/>
  <rect x="108" y="132" width="138" height="196" rx="22" fill="url(#${id}a)"/>
  <rect x="120" y="146" width="13" height="168" rx="6.5" fill="#fff" opacity=".2"/>
  <rect x="140" y="198" width="74" height="72" rx="4" fill="#f6efde" stroke="#c9a45c" stroke-width="2"/>
  <text x="177" y="236" text-anchor="middle" class="sv-serif" font-size="24" fill="#15402e">Oud</text>
  <text x="177" y="256" text-anchor="middle" class="sv-sans" font-size="9" fill="#7a6a4a">${esc(S.brand.name)}</text>
  <rect x="274" y="186" width="26" height="22" fill="url(#${id}gd)"/>
  <rect x="266" y="156" width="42" height="34" rx="6" fill="url(#${id}gd)"/>
  <rect x="248" y="206" width="78" height="122" rx="16" fill="url(#${id}b)"/>
  <rect x="258" y="216" width="8" height="100" rx="4" fill="#fff" opacity=".22"/>
  <rect x="262" y="250" width="50" height="34" rx="3" fill="#f6efde" stroke="#c9a45c" stroke-width="1.5"/>
  <text x="287" y="272" text-anchor="middle" class="sv-serif" font-size="15" fill="#5a2330">Rose</text>`;
}

function datesArt(id) {
  const cx = 200, cy = 232, ds = [];
  const ring = (rx, ry, n, off) => { for (let i = 0; i < n; i++) { const a = off + i * 2 * Math.PI / n; ds.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a), Math.atan2(ry * Math.cos(a), -rx * Math.sin(a)) * 180 / Math.PI]); } };
  ring(118, 40, 13, 0); ring(62, 20, 7, .4); ds.push([cx, cy, 0]);
  ds.sort((a, b) => a[1] - b[1]);
  return `<defs>${goldDef(id)}<radialGradient id="${id}d" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#9a5a2c"/><stop offset="1" stop-color="#43200e"/></radialGradient></defs>
  <path d="M310 96c-6-8 6-12 0-22M326 96c-6-8 6-12 0-22" stroke="#c9a45c" fill="none" stroke-width="1.8" opacity=".6" stroke-linecap="round"/>
  <ellipse cx="318" cy="150" rx="36" ry="8" fill="#e9dcc0" stroke="#c9a45c" stroke-width="1.5"/>
  <path d="M296 106h44l-6 40h-32z" fill="#fbf6ea" stroke="#c9a45c" stroke-width="2"/>
  <ellipse cx="318" cy="106" rx="22" ry="5" fill="#7a4520" stroke="#c9a45c" stroke-width="1.5"/>
  <ellipse cx="200" cy="304" rx="176" ry="20" fill="#000" opacity=".15"/>
  <ellipse cx="${cx}" cy="${cy + 10}" rx="174" ry="70" fill="#8a6a2e"/>
  <ellipse cx="${cx}" cy="${cy}" rx="174" ry="68" fill="url(#${id}gd)"/>
  <ellipse cx="${cx}" cy="${cy}" rx="158" ry="56" fill="#15402e"/>
  ${ds.map(([x, y, a]) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)})"><ellipse rx="17" ry="9" fill="url(#${id}d)"/><ellipse cx="-4" cy="-3" rx="6" ry="2.2" fill="#fff" opacity=".22"/></g>`).join('')}`;
}

function chocArt(id) {
  const bl = [92, 118], br = [308, 118], fl = [52, 290], fr = [348, 290], lerp = (a, b, k) => a + (b - a) * k;
  const cols = ['#5b3420', '#3a1e12', '#efe4cf', '#7a4526'];
  let pcs = '';
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    const u = (i + .5) / 4, v = (j + .5) / 4;
    const x = lerp(lerp(bl[0], br[0], u), lerp(fl[0], fr[0], u), v), y = lerp(bl[1], fl[1], v), k = .72 + .4 * v, c = cols[(i + j * 3) % 4];
    const deco = (i + j) % 3 === 0 ? '<circle r="2.8" cy="-4" fill="#e3c98d"/>'
      : (i + j) % 3 === 1 ? `<path d="M-12 -4q6 -5 12 0t12 0" stroke="${c === '#efe4cf' ? '#5b3420' : '#efe4cf'}" stroke-width="1.6" fill="none"/>` : '';
    pcs += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(2)})"><ellipse rx="27" ry="17" fill="#a8843f"/><ellipse rx="22" ry="13.5" cy="-3" fill="${c}"/><ellipse rx="10" ry="3.5" cx="-5" cy="-8" fill="#fff" opacity=".18"/>${deco}</g>`;
  }
  return `<defs>${goldDef(id)}</defs>
  <path d="M100 26H300L310 118H90Z" fill="#15402e"/><path d="M100 26H300L310 118H90Z" fill="none" stroke="#c9a45c" stroke-width="3"/>
  <circle cx="200" cy="72" r="20" fill="none" stroke="#c9a45c" stroke-width="1.5"/><text x="200" y="80" text-anchor="middle" font-size="22" fill="#c9a45c" class="sv-serif">${esc(S.brand.monogram)}</text>
  <ellipse cx="200" cy="324" rx="172" ry="12" fill="#000" opacity=".18"/>
  <path d="M92 118H308L348 290H52Z" fill="#2a1810" stroke="#c9a45c" stroke-width="3" stroke-linejoin="round"/>
  <path d="M52 290H348V316H52Z" fill="#1c100a"/><path d="M52 303H348" stroke="url(#${id}gd)" stroke-width="6"/>
  ${pcs}`;
}

function flowerArt(id, c) {
  const pal = [c, shade(c, .3), shade(c, -.16)], ink = shade(c, -.4);
  const blooms = [[200, 88, 32], [148, 112, 30], [252, 110, 30], [116, 152, 24], [284, 150, 24], [172, 146, 30], [230, 146, 30], [200, 178, 24]];
  const leaves = [[116, 112, -40], [284, 110, 40], [146, 186, -20], [256, 186, 20], [200, 52, 0], [96, 176, -60], [304, 176, 60]];
  return `<defs>${goldDef(id)}</defs>
  <ellipse cx="200" cy="336" rx="96" ry="10" fill="#000" opacity=".15"/>
  <path d="M112 150L288 150L228 330H172Z" fill="#d6c39b"/>
  ${leaves.map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="30" fill="#2f5d3f" transform="rotate(${a} ${x} ${y})"/>`).join('')}
  ${blooms.map(([x, y, r], i) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="${pal[i % 3]}"/><circle r="${(r * .68).toFixed(1)}" fill="none" stroke="${ink}" stroke-opacity=".35" stroke-width="2"/><circle r="${(r * .36).toFixed(1)}" fill="none" stroke="${ink}" stroke-opacity=".45" stroke-width="2"/><circle r="${(r * .12).toFixed(1)}" fill="${ink}" opacity=".5"/></g>`).join('')}
  <path d="M98 170L176 330H224L302 170Q200 214 98 170Z" fill="#f1e6cc" stroke="#c9a45c" stroke-width="2"/>
  <path d="M150 190L190 330M250 190L210 330" stroke="#d9c79f" stroke-width="1.5"/>
  <path d="M196 266l-14 34M204 266l14 34" stroke="url(#${id}gd)" stroke-width="5" stroke-linecap="round"/>
  <path d="M200 262c-24-20-48-8-36 4 8 9 24 2 36-4zm0 0c24-20 48-8 36 4-8 9-24 2-36-4z" fill="url(#${id}gd)"/><circle cx="200" cy="262" r="6.5" fill="url(#${id}gd)"/>`;
}

function qrCard(line) {
  const n = 21, s = 120 / n, x0 = 140, y0 = 128;
  let seed = 11, d = '';
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const inF = (x < 8 && y < 8) || (x >= 13 && y < 8) || (x < 8 && y >= 13);
    let on;
    if (inF) { const fx = x >= 13 ? x - 14 : x, fy = y >= 13 ? y - 14 : y; on = fx >= 0 && fy >= 0 && fx < 7 && fy < 7 && (fx === 0 || fx === 6 || fy === 0 || fy === 6 || (fx > 1 && fx < 5 && fy > 1 && fy < 5)); }
    else on = rnd() > .5;
    if (on) d += `M${(x0 + x * s).toFixed(2)} ${(y0 + y * s).toFixed(2)}h${s.toFixed(2)}v${s.toFixed(2)}h-${s.toFixed(2)}z`;
  }
  return svg('0 0 400 360', `<ellipse cx="200" cy="338" rx="130" ry="10" fill="#000" opacity=".15"/>
  <g transform="rotate(-4 200 190)">
    <rect x="90" y="40" width="220" height="290" rx="10" fill="#fbf6ea" stroke="#c9a45c" stroke-width="2"/>
    <rect x="100" y="50" width="200" height="270" rx="6" fill="none" stroke="#c9a45c" stroke-opacity=".5"/>
    <text x="200" y="88" text-anchor="middle" class="sv-serif" font-size="24" fill="#15402e">${esc(S.brand.name)}</text>
    <text x="200" y="110" text-anchor="middle" class="sv-sans" font-size="10" fill="#6b6b5a">${esc(t('scanToWatch'))}</text>
    <path d="${d}" fill="#15402e"/>
    <text x="200" y="286" text-anchor="middle" class="sv-serif" font-style="italic" font-size="18" fill="#15402e">${esc(line || t('sampleFor'))}</text>
  </g>`);
}

function art(p, opts = {}, view, x = {}) {
  view = view || viewsOf(p)[0];
  const color = colorOf(p, opts) || '#1f5a3f';
  if (view === 'card') return qrCard(x.line1);
  if (p.art === 'box' || p.art === 'roses') return boxArt({ color, view, filling: p.art === 'roses' ? 'roses' : 'tissue', rose: choice(p, 'rose', opts.rose)?.hex, line1: x.line1 ?? t('sampleFor'), line2: x.line2 ?? t('sampleMsg') });
  const fn = { perfume: perfumeArt, dates: datesArt, chocolate: chocArt, flowers: flowerArt }[p.art];
  const crop = { perfume: '96 96 210 210', dates: '96 140 210 170', chocolate: '96 110 210 190', flowers: '96 46 210 210' }[p.art];
  return svg(view === 'detail' ? crop : '0 0 400 360', fn('a' + (++uid), color));
}

/* ---------- shared pieces ---------- */
const field = (id, label, control, hint = '', optional = false) =>
  `<div class="field"><label for="${id}">${label}${optional ? ` <span class="opt-tag">${t('optional')}</span>` : ''}</label>${control}${hint ? `<span class="hint">${hint}</span>` : ''}<span class="err" id="${id}-err" aria-live="polite"></span></div>`;

const card = p => `<a class="card" href="#product-${p.id}">
  <div class="card-art">${art(p, defaults(p))}${p.badge ? `<span class="tag">${esc(L(p.badge))}</span>` : ''}</div>
  <div class="card-body"><h3>${esc(L(p.name))}</h3><p>${esc(L(p.short))}</p>
    <div class="card-foot"><span class="price">${fromPrice(p) ? t('from') + ' ' : ''}${money(p.price)}</span><span class="vid">${icon('play')}${p.video === 'screen' ? t('videoInLid') : t('videoCard')}</span></div></div></a>`;

const giftLine = g => `${t('toName', { name: esc(g.name) })} · ${esc(cityName(g.city))} · ${fmtDay(g.date)}`;

const orderItem = it => {
  const p = P(it.productId);
  return `<div class="line"><div class="line-art">${art(p, it.opts)}</div><div>
    <h3>${esc(L(p.name))}${it.qty > 1 ? ` × ${it.qty}` : ''}</h3><p class="meta">${esc(optSummary(p, it.opts))}</p>
    <p class="gift-sum">${icon('gift')}<span>${giftLine(it.gift)}</span></p></div></div>`;
};

const summary = (T, cta, items) => `<aside class="panel summary"><h2>${t('summary')}</h2>
  ${items ? `<div class="sum-items">${items.map(i => `<div class="sum-row"><span>${esc(L(P(i.productId).name))}${i.qty > 1 ? ` × ${i.qty}` : ''}</span><span>${money(unitPrice(P(i.productId), i.opts) * i.qty)}</span></div>`).join('')}</div>` : ''}
  <div class="sum-row"><span>${t('subtotal')}</span><span>${money(T.sub)}</span></div>
  <div class="sum-row"><span>${t('delivery')}</span><span>${T.ship ? money(T.ship) : t('free')}</span></div>
  <div class="sum-row sum-total"><span>${t('total')}</span><span>${money(T.total)}</span></div>
  <p class="small muted">${t('vatIncl', { vat: money(T.vat) })} ${t('deliveryNote', { n: money(S.pricing.freeDeliveryFrom) })}</p>
  ${cta}</aside>`;

/* ---------- layout ---------- */
function header() {
  return `<div class="demo-bar">${t('demoBar')}</div>
  <header class="top" id="top"><div class="wrap top-in">
    <a class="logo" href="#home">${logo()}<span>${esc(S.brand.name)}</span></a>
    <nav class="nav" id="nav" aria-label="${t('navLabel')}">
      <a href="#shop" data-nav="shop">${t('navShop')}</a><a href="#occasions" data-nav="occasions">${t('navOccasions')}</a><a href="#how" data-nav="how">${t('navHow')}</a><a href="#track" data-nav="track">${t('navTrack')}</a>
    </nav>
    <a class="cart-btn" href="#cart" aria-label="${t('navCart')}">${icon('bag')}<span class="badge" id="badge" hidden></span></a>
    <button class="menu-btn" type="button" data-act="menu" aria-expanded="false" aria-controls="nav" aria-label="${t('menu')}">${icon('menu')}</button>
  </div></header>`;
}

function footer() {
  return `<footer class="foot"><div class="wrap foot-in">
    <div class="col"><a class="logo" href="#home">${logo()}<span>${esc(S.brand.name)}</span></a><p>${t('footLine')}</p></div>
    <nav aria-label="${t('navShop')}"><strong>${t('navShop')}</strong><a href="#shop">${t('all')}</a>${S.occasions.map(o => `<a href="#shop-${o.id}">${esc(L(o.name))}</a>`).join('')}</nav>
    <nav aria-label="${t('footHelp')}"><strong>${t('footHelp')}</strong><a href="#track">${t('navTrack')}</a><a href="#how">${t('navHow')}</a><span>${esc(S.brand.supportEmail)}</span></nav>
    <div class="col"><strong>${t('footPay')}</strong><span>Mada · Visa · Mastercard · Apple Pay · STC Pay</span></div>
  </div><div class="wrap foot-base">© 2026 ${esc(S.brand.name)} · ${t('footProto')}</div></footer>`;
}

const updateBadge = () => {
  const b = document.getElementById('badge'); if (!b) return;
  const n = cart.reduce((s, i) => s + i.qty, 0);
  b.textContent = n; b.hidden = !n;
};

let toastTimer;
const toast = msg => {
  const el = document.getElementById('toast');
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
};

/* ---------- views ---------- */
function home() {
  const sig = P('velvet-video-box');
  const msgs = [[t('heroM1a'), t('heroM1b')], [t('heroM2a'), t('heroM2b')], [t('heroM3a'), t('heroM3b')]];
  return `
<section class="hero velvet"><div class="wrap hero-in">
  <div class="hero-copy">
    <p class="kicker">${t('heroKicker')}</p>
    <h1>${t('heroTitle')}</h1>
    <p class="lead">${t('heroLead')}</p>
    <div class="cta-row"><a class="btn btn-lg" href="#product-${sig.id}">${icon('gift')}${t('heroCta', { price: money(sig.price) })}</a><a class="btn btn-ghost btn-lg" href="#how">${t('navHow')}</a></div>
    <ul class="hero-points">${[['truck', 'pt1'], ['play', 'pt2'], ['calendar', 'pt3']].map(([i, k]) => `<li>${icon(i)}${t(k)}</li>`).join('')}</ul>
  </div>
  <div class="hero-art anim">${boxArt({ msgs })}</div>
</div></section>

<section class="sec" id="occasions-sec"><div class="wrap">
  <div class="sec-head"><h2>${t('occTitle')}</h2><p>${t('occLead')}</p></div>
  <div class="occ-grid">${S.occasions.map(o => `<a class="occ" href="#shop-${o.id}"><span class="occ-ic">${icon(o.icon)}</span><strong>${esc(L(o.name))}</strong><small>${esc(L(o.blurb))}</small></a>`).join('')}</div>
</div></section>

<section class="sec sec-alt"><div class="wrap">
  <div class="sec-head"><h2>${t('featTitle')}</h2><a class="link-arrow" href="#shop">${t('viewAll')}</a></div>
  <div class="grid">${S.products.filter(p => p.featured).map(card).join('')}</div>
</div></section>

<section class="feature velvet"><div class="wrap feature-in">
  <div class="feature-art">${boxArt({ view: 'closed' })}</div>
  <div><p class="kicker">${t('sigKicker')}</p><h2>${t('sigTitle')}</h2><p class="lead">${t('sigLead')}</p>
    <ul class="specs">${['s1', 's2', 's3', 's4'].map((k, i) => `<li><span class="spec-ic">${icon(['video', 'spark', 'heart', 'box'][i])}</span><div><strong>${t(k + 't')}</strong><p>${t(k + 'd')}</p></div></li>`).join('')}</ul>
    <a class="btn" href="#product-${sig.id}">${t('sigCta', { price: money(sig.price) })}</a>
    <p class="small dim">${t('sampleSpecs')}</p></div>
</div></section>

<section class="sec" id="how-sec"><div class="wrap">
  <div class="sec-head"><h2>${t('howTitle')}</h2><p>${t('howLead')}</p></div>
  <ol class="steps">${[['gift', 'h1'], ['video', 'h2'], ['truck', 'h3']].map(([i, k], n) => `<li class="step"><span class="step-ic">${icon(i)}</span><small>${t('stepN', { n: n + 1 })}</small><h3>${t(k + 't')}</h3><p>${t(k + 'd')}</p></li>`).join('')}</ol>
</div></section>

<section class="band velvet"><div class="wrap"><h2>${t('bandTitle')}</h2><p class="lead">${t('bandLead')}</p><div class="cta-row center"><a class="btn btn-lg" href="#product-${sig.id}">${t('bandCta')}</a></div></div></section>`;
}

function shop(occ) {
  const o = S.occasions.find(x => x.id === occ);
  const list = o ? S.products.filter(p => p.occasions.includes(o.id)) : S.products;
  return `<section class="shop-head velvet"><div class="wrap"><h1>${o ? t('shopOcc', { occ: esc(L(o.name)) }) : t('shopAll')}</h1><p class="lead">${o ? esc(L(o.blurb)) : t('shopLead')}</p></div></section>
  <section class="wrap page">
    <nav class="filters scroll" aria-label="${t('navOccasions')}">${[['', t('all')], ...S.occasions.map(x => [x.id, esc(L(x.name))])].map(([id, n]) => `<a class="fchip${(occ || '') === id ? ' on' : ''}" href="#shop${id ? '-' + id : ''}"${(occ || '') === id ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>
    <div class="grid">${list.map(card).join('')}</div>
  </section>`;
}

let pv = {};
const sample = () => ({ line1: t('sampleFor'), line2: t('sampleMsg') });
const gallery = p => {
  const views = viewsOf(p);
  return `<div class="g-main">${art(p, pv.opts, views[pv.view], sample())}</div>
  <div class="g-thumbs">${views.map((v, i) => `<button type="button" class="g-th${i === pv.view ? ' on' : ''}" data-act="view" data-i="${i}" aria-label="${t('view_' + v)}" aria-pressed="${i === pv.view}">${art(p, pv.opts, v, sample())}</button>`).join('')}</div>
  <p class="small muted">${t('placeholderImg')}</p>`;
};
const optionGroup = (p, o) => {
  const sw = o.type === 'swatches';
  return `<fieldset class="opt"><legend>${esc(L(o.label))}${sw ? `: <span class="opt-val" data-for="${o.id}">${esc(L(choice(p, o.id, pv.opts[o.id])?.label))}</span>` : ''}</legend>
  <div class="${sw ? 'swatches' : 'chips'}">${o.choices.map(c => `<label class="${sw ? 'sw' : 'chip'}"${sw ? ` title="${esc(L(c.label))}${c.add ? ' +' + money(c.add) : ''}"` : ''}><input type="radio" name="opt-${o.id}" value="${c.id}"${pv.opts[o.id] === c.id ? ' checked' : ''}>${sw
    ? `<span class="dot" style="--c:${c.hex}"></span><span class="sr">${esc(L(c.label))}</span>`
    : `<span>${esc(L(c.label))}${c.add ? `<em>+${money(c.add)}</em>` : ''}</span>`}</label>`).join('')}</div></fieldset>`;
};

function product(id) {
  const p = P(id); if (!p) return notFound();
  if (pv.id !== id) pv = { id, opts: defaults(p), qty: 1, view: 0 };
  const occ = p.occasions.map(o => L(S.occasions.find(x => x.id === o)?.name)).join(', ');
  return `<nav class="wrap crumbs" aria-label="${t('crumbs')}"><a href="#home">${t('home')}</a><span>/</span><a href="#shop">${t('navShop')}</a><span>/</span><span aria-current="page">${esc(L(p.name))}</span></nav>
<section class="wrap pdp">
  <div class="gallery" id="gallery">${gallery(p)}</div>
  <div class="pdp-info">
    ${p.badge ? `<span class="tag static">${esc(L(p.badge))}</span>` : ''}
    <h1>${esc(L(p.name))}</h1>
    <p class="pdp-price"><span id="price">${money(unitPrice(p, pv.opts))}</span> <small>${t('inclVat')}</small></p>
    <p class="lead">${esc(L(p.description))}</p>
    <p class="occ-line small">${icon('heart')}${t('greatFor', { list: esc(occ) })}</p>
    <form id="addForm" novalidate>
      ${(p.options || []).map(o => optionGroup(p, o)).join('')}
      <div class="buy-row">
        <div class="qty" role="group" aria-label="${t('qty')}"><button type="button" data-act="qty" data-d="-1" aria-label="${t('less')}">−</button><output id="qty">${pv.qty}</output><button type="button" data-act="qty" data-d="1" aria-label="${t('more')}">+</button></div>
        <button class="btn btn-lg" type="submit">${icon('gift')}${t('addToCart')}</button>
      </div>
      <p class="small muted">${t('addNote')}</p>
    </form>
    <div class="perks">${[['video', p.video === 'screen' ? 'perkScreen' : 'perkCard'], ['truck', 'perkDelivery'], ['lock', 'perkPay']].map(([i, k]) => `<div>${icon(i)}<span>${t(k)}</span></div>`).join('')}</div>
    <div class="includes"><h2 class="h3">${t('inTheBox')}</h2><ul>${p.includes.map(x => `<li>${icon('check')}<span>${esc(L(x))}</span></li>`).join('')}</ul></div>
  </div>
</section>
<section class="sec sec-alt"><div class="wrap"><div class="sec-head"><h2>${t('pairWith')}</h2></div><div class="grid">${S.products.filter(x => x.id !== p.id).slice(0, 3).map(card).join('')}</div></div></section>`;
}
const refreshPdp = () => {
  const p = P(pv.id); if (!p) return;
  document.getElementById('price').textContent = money(unitPrice(p, pv.opts));
  document.getElementById('gallery').innerHTML = gallery(p);
  document.querySelectorAll('.opt-val').forEach(el => { el.textContent = L(choice(p, el.dataset.for, pv.opts[el.dataset.for])?.label); });
};

/* --- gift personalization flow --- */
const STEPS = ['recipient', 'delivery', 'message', 'video', 'review'];
let gs = {};

function giftPreview(it) {
  const p = P(it.productId), g = it.gift, v = g.video || {};
  const title = v.type === 'upload' ? t('yourVideo') : L(presetOf(v.type === 'preset' ? v.id : defPreset(g))?.title);
  const line1 = g.name ? t('forName', { name: g.name }) : t('forSomeone');
  const pic = p.video === 'screen' ? art(p, it.opts, 'open', { line1, line2: title }) : qrCard(line1);
  return `<div class="preview"><p class="lbl">${t('livePreview')}</p><div class="pv-art">${pic}</div>
    <div class="note-card"><p class="nc-to">${esc(line1)}</p><p class="nc-msg">${g.message ? esc(g.message) : `<span class="muted">${t('msgPlaceholderPreview')}</span>`}</p><p class="nc-from">${g.from ? '— ' + esc(g.from) : ''}</p></div>
    <p class="small muted">${p.video === 'screen' ? t('previewNoteScreen') : t('previewNoteCard')}</p></div>`;
}

function uploadUI(it, lim) {
  const v = it.gift.video;
  if (gs.uploading) return `<div class="upl"><div><p><strong>${esc(gs.uploading)}</strong></p><div class="bar"><i></i></div><p class="small muted">${t('vUploading')}</p></div></div>`;
  const has = v?.type === 'upload';
  return `${has ? `<div class="upl"><span class="ok">${icon('check')}</span><div><p><strong>${esc(v.name)}</strong></p>
      <p class="small muted">${(v.size / 1048576).toFixed(1)} MB${v.dur ? ` · ${Math.round(v.dur)} s` : ''} · ${t('vUploadedMock')}</p>
      ${v.dur && v.dur > lim + 0.5 ? `<p class="small warn">${t('vTooLong', { s: lim })}</p>` : ''}</div>
      <button type="button" class="link" data-act="vclear">${t('remove')}</button></div>
    ${blobs[it.id] ? `<video class="pv-video" src="${blobs[it.id]}" controls playsinline preload="metadata"></video>` : `<p class="small muted">${t('vNoPreview')}</p>`}` : ''}
  <label class="drop" id="drop">${icon('upload')}<strong>${has ? t('vReplace') : t('vChoose')}</strong><span class="small muted">${t('vLimits', { s: lim })}</span><input type="file" id="vfile" accept="video/*"></label>`;
}

function giftStep(it, p) {
  const g = it.gift, st = STEPS[gs.step];
  if (st === 'recipient') return `
    ${field('name', t('fRecipName'), `<input type="text" id="name" name="name" required maxlength="40" autocomplete="off" value="${esc(g.name)}">`)}
    ${field('phone', t('fRecipPhone'), `<input type="tel" id="phone" name="phone" required inputmode="tel" autocomplete="off" placeholder="05X XXX XXXX" data-v="phone" value="${esc(g.phone)}">`, t('hRecipPhone'))}
    <div class="row2">
      ${field('city', t('fCity'), `<select id="city" name="city" required><option value="">${t('choose')}</option>${S.cities.map(c => `<option value="${c.id}"${g.city === c.id ? ' selected' : ''}>${esc(L(c.name))}</option>`).join('')}</select>`)}
      ${field('district', t('fDistrict'), `<input type="text" id="district" name="district" required autocomplete="off" value="${esc(g.district)}">`)}
    </div>
    ${field('street', t('fStreet'), `<input type="text" id="street" name="street" required autocomplete="off" placeholder="${t('pStreet')}" value="${esc(g.street)}">`)}
    ${field('notes', t('fNotes'), `<input type="text" id="notes" name="notes" autocomplete="off" placeholder="${t('pNotes')}" value="${esc(g.notes)}">`, '', true)}`;

  if (st === 'delivery') {
    const now = new Date();
    return `${field('date', t('fDate'), `<input type="date" id="date" name="date" required data-v="date" min="${isoDay(addDays(now, 1))}" max="${isoDay(addDays(now, 60))}" value="${esc(g.date)}">`, t('hDate'))}
    <fieldset class="opt"><legend>${t('fSlot')}</legend><div class="chips">${S.timeSlots.map(s => `<label class="chip"><input type="radio" name="slot" value="${s.id}"${(g.slot || 'afternoon') === s.id ? ' checked' : ''}><span>${esc(L(s.label))}</span></label>`).join('')}</div></fieldset>
    <label class="check"><input type="checkbox" name="surprise"${g.surprise !== false ? ' checked' : ''}><span><strong>${t('fSurprise')}</strong><br><small>${t('hSurprise')}</small></span></label>`;
  }

  if (st === 'message') return `
    ${field('occasion', t('fOccasion'), `<select id="occasion" name="occasion">${S.occasions.map(o => `<option value="${o.id}"${(g.occasion || 'birthday') === o.id ? ' selected' : ''}>${esc(L(o.name))}</option>`).join('')}</select>`)}
    ${field('message', t('fMessage'), `<textarea id="message" name="message" required maxlength="250" placeholder="${t('pMessage')}">${esc(g.message)}</textarea>`, `<span id="count">${(g.message || '').length}</span>/250. ${t('hMessage')}`)}
    ${field('from', t('fFrom'), `<input type="text" id="from" name="from" required maxlength="40" autocomplete="off" placeholder="${t('pFrom')}" value="${esc(g.from)}">`)}`;

  if (st === 'video') {
    const v = g.video || {}, tab = gs.vtab || (v.type === 'upload' ? 'upload' : 'preset'), sel = v.type === 'preset' ? v.id : defPreset(g);
    return `<p class="muted">${p.video === 'screen' ? t('vScreenNote', { s: limitSec(p, it.opts) }) : t('vCardNote')}</p>
    <div class="tabs" role="tablist"><button type="button" role="tab" aria-selected="${tab === 'preset'}" data-act="vtab" data-tab="preset">${t('vTabPreset')}</button><button type="button" role="tab" aria-selected="${tab === 'upload'}" data-act="vtab" data-tab="upload">${t('vTabUpload')}</button></div>
    ${tab === 'preset'
      ? `<div class="presets" role="radiogroup" aria-label="${t('vTabPreset')}">${S.presets.map(x => `<label class="preset"><input type="radio" name="preset" value="${x.id}"${sel === x.id ? ' checked' : ''}><span class="scr">${esc(L(x.title))}</span><small>${esc(L(x.sub))}</small></label>`).join('')}</div>`
      : uploadUI(it, limitSec(p, it.opts))}`;
  }

  // review
  const v = g.video || {};
  const vtxt = v.type === 'upload' ? t('vUploadedName', { name: esc(v.name) }) : `${esc(L(presetOf(v.id)?.title))} (${t('vAnimated')})`;
  const rows = [
    [t('rGift'), `${esc(L(p.name))}${it.qty > 1 ? ` × ${it.qty}` : ''}<br><span class="small muted">${esc(optSummary(p, it.opts))}</span>`, null],
    [t('rRecipient'), `${esc(g.name)}, ${esc(g.phone)}`, 0],
    [t('rAddress'), `${esc(g.street)}, ${esc(g.district)}, ${esc(cityName(g.city))}${g.notes ? `<br><span class="small muted">${esc(g.notes)}</span>` : ''}`, 0],
    [t('rDelivery'), `${fmtDay(g.date)}, ${esc(slotName(g.slot))}${g.surprise ? `<br><span class="small muted">${t('fSurprise')}</span>` : ''}`, 1],
    [t('rMessage'), `“${esc(g.message)}”<br><span class="small muted">${t('fromName', { name: esc(g.from) })}</span>`, 2],
    [t('rVideo'), vtxt, 3]
  ];
  return `<dl class="review">${rows.map(([k, val, s]) => `<div><dt>${k}</dt><dd>${val}</dd>${s != null ? `<button type="button" class="link" data-act="goto" data-s="${s}">${t('edit')}</button>` : ''}</div>`).join('')}</dl>
  ${v.type === 'upload' && blobs[it.id] ? `<p class="lbl sub-h">${t('yourVideo')}</p><video class="pv-video" src="${blobs[it.id]}" controls playsinline preload="metadata"></video>` : ''}`;
}

function gift(itemId) {
  const it = cart.find(i => i.id === itemId);
  if (!it) return `<section class="wrap empty"><h1>${t('giftGone')}</h1><a class="btn" href="#cart">${t('goCart')}</a></section>`;
  if (gs.id !== itemId) gs = { id: itemId, step: it.gift.done ? 4 : 0 };
  const p = P(it.productId), st = STEPS[gs.step];
  return `<section class="wrap flow">
    <p class="kicker">${t('personalizeKicker', { name: esc(L(p.name)) })}</p>
    <h1>${t('stepTitle_' + st)}</h1>
    <ol class="stepper" aria-label="${t('progress')}">${STEPS.map((s, i) => `<li class="${i < gs.step ? 'done' : i === gs.step ? 'on' : ''}"${i === gs.step ? ' aria-current="step"' : ''}><em>${t('step_' + s)}</em></li>`).join('')}</ol>
    <p class="step-count">${t('stepOf', { n: gs.step + 1, total: STEPS.length, name: t('step_' + st) })}</p>
    <div class="flow-grid">
      <form id="giftForm" class="panel" novalidate>
        <p class="muted">${t('stepLead_' + st)}</p>
        ${giftStep(it, p)}
        <div class="flow-nav">${gs.step > 0 ? `<button type="button" class="link" data-act="back">${t('back')}</button>` : `<a class="link" href="#product-${p.id}">${t('backToProduct')}</a>`}
          <button class="btn" type="submit">${st === 'review' ? icon('check') + t('saveGift') : t('continue')}</button></div>
      </form>
      <aside class="flow-aside" id="aside">${giftPreview(it)}</aside>
    </div></section>`;
}

/* --- cart & checkout --- */
function cartView() {
  if (!cart.length) return `<section class="wrap empty"><div class="empty-art">${boxArt({ view: 'closed' })}</div><h1>${t('cartEmpty')}</h1><p class="muted">${t('cartEmptyLead')}</p><a class="btn" href="#shop">${t('browseGifts')}</a></section>`;
  const T = totals(cart), ready = cart.every(i => i.gift.done);
  const lines = cart.map(it => {
    const p = P(it.productId), g = it.gift;
    return `<article class="line"><a class="line-art" href="#product-${p.id}" aria-label="${esc(L(p.name))}">${art(p, it.opts)}</a><div>
      <h3>${esc(L(p.name))}</h3><p class="meta">${esc(optSummary(p, it.opts))}</p>
      ${g.done
        ? `<p class="gift-sum">${icon('gift')}<span>${giftLine(g)}<br><a href="#gift-${it.id}">${t('editGift')}</a></span></p>`
        : `<p class="gift-sum warn">${icon('gift')}<span>${t('giftMissing')} <a href="#gift-${it.id}">${t('personalizeNow')}</a></span></p>`}
      <div class="line-foot">
        <div class="qty qty-sm" role="group" aria-label="${t('qty')}"><button type="button" data-act="cqty" data-id="${it.id}" data-d="-1" aria-label="${t('less')}">−</button><output>${it.qty}</output><button type="button" data-act="cqty" data-id="${it.id}" data-d="1" aria-label="${t('more')}">+</button></div>
        <strong>${money(unitPrice(p, it.opts) * it.qty)}</strong>
      </div>
      <button type="button" class="link small" data-act="remove" data-id="${it.id}">${t('remove')}</button>
    </div></article>`;
  }).join('');
  return `<section class="wrap page"><h1>${t('cartTitle')}</h1><div class="cart-layout">
    <div class="panel">${lines}</div>
    ${summary(T, ready
      ? `<a class="btn btn-lg btn-block" href="#checkout">${icon('lock')}${t('toCheckout')}</a>`
      : `<button class="btn btn-lg btn-block" type="button" disabled>${t('toCheckout')}</button><p class="small warn">${t('needGift')}</p>`)}
    <p class="small"><a href="#shop">${t('keepShopping')}</a></p>
  </div></section>`;
}

function checkout() {
  if (!cart.length || !cart.every(i => i.gift.done)) return cartView();
  const s = load('sender', {}), T = totals(cart);
  return `<section class="wrap page"><h1>${t('checkoutTitle')}</h1>
  <form id="payForm" class="cart-layout" data-method="card" novalidate>
    <div class="stack">
      <div class="panel"><h2 class="h3">${t('yourDetails')}</h2><p class="small muted">${t('yourDetailsLead')}</p>
        ${field('sname', t('fYourName'), `<input type="text" id="sname" name="sname" required autocomplete="name" value="${esc(s.name)}">`)}
        <div class="row2">
          ${field('sphone', t('fYourPhone'), `<input type="tel" id="sphone" name="sphone" required autocomplete="tel" inputmode="tel" data-v="phone" placeholder="05X XXX XXXX" value="${esc(s.phone)}">`)}
          ${field('semail', t('fYourEmail'), `<input type="email" id="semail" name="semail" required autocomplete="email" data-v="email" value="${esc(s.email)}">`)}
        </div></div>
      <div class="panel"><h2 class="h3">${t('deliveryDetails')}</h2>
        ${cart.map(it => { const p = P(it.productId), g = it.gift; return `<div class="dcard"><div class="line-art">${art(p, it.opts)}</div><div>
          <strong>${t('toName', { name: esc(g.name) })}</strong> <span class="small muted">· ${esc(L(p.name))}</span>
          <p class="small">${esc(g.street)}, ${esc(g.district)}, ${esc(cityName(g.city))}<br>${fmtDay(g.date)}, ${esc(slotName(g.slot))}</p>
          <a class="small" href="#gift-${it.id}">${t('edit')}</a></div></div>`; }).join('')}</div>
      <div class="panel"><h2 class="h3">${t('payment')}</h2>
        <div class="demo-note">${icon('lock')}<span>${t('payDemo')}</span></div>
        <div class="methods" role="radiogroup" aria-label="${t('payment')}">${['card', 'mada', 'applepay', 'stcpay'].map((m, i) => `<label class="method"><input type="radio" name="method" value="${m}"${i ? '' : ' checked'}><span>${t('pm_' + m)}</span></label>`).join('')}</div>
        <div class="card-fields">
          ${field('cnum', t('fCardNum'), `<input type="text" id="cnum" required inputmode="numeric" autocomplete="off" data-v="card" placeholder="4242 4242 4242 4242" maxlength="23">`)}
          ${field('cname', t('fCardName'), `<input type="text" id="cname" required autocomplete="off">`)}
          <div class="row2">
            ${field('cexp', t('fExp'), `<input type="text" id="cexp" required inputmode="numeric" autocomplete="off" data-v="exp" placeholder="MM/YY" maxlength="5">`)}
            ${field('ccvc', t('fCvc'), `<input type="text" id="ccvc" required inputmode="numeric" autocomplete="off" data-v="cvc" placeholder="123" maxlength="4">`)}
          </div>
          <button type="button" class="link" data-act="testcard">${t('useTestCard')}</button>
        </div>
        <p class="wallet-note">${t('walletNote')}</p>
      </div>
    </div>
    ${summary(T, `<button class="btn btn-lg btn-block" type="submit" id="payBtn">${icon('lock')}${t('payNow', { total: money(T.total) })}</button>`, cart)}
  </form></section>`;
}

function confirmation(num) {
  const o = orders[num]; if (!o) return notFound();
  const names = [...new Set(o.items.map(i => i.gift.name))].map(esc).join(', ');
  const pay = t('pm_' + o.payment.method) + (o.payment.last4 ? ` ${t('endingIn', { n: esc(o.payment.last4) })}` : '');
  return `<section class="confirm velvet"><div class="wrap narrow">
    <div class="check-badge">${icon('check')}</div>
    <p class="kicker">${t('thanks', { name: esc(o.sender.name.split(' ')[0]) })}</p>
    <h1>${t(o.items.length > 1 ? 'confirmTitleN' : 'confirmTitle', { names })}</h1>
    <p class="lead">${t('confirmLead', { email: esc(o.sender.email) })}</p>
    <p class="order-label">${t('orderNumber')}</p><p class="order-no">${esc(o.num)}</p>
    <div class="cta-row center"><a class="btn" href="#track-${esc(o.num)}">${t('trackThis')}</a><a class="btn btn-ghost" href="#shop">${t('keepShopping')}</a></div>
  </div></section>
  <section class="wrap page"><div class="cart-layout">
    <div class="panel"><h2 class="h3">${t('whatNext')}</h2><ol class="next"><li>${t('next1')}</li><li>${t('next2')}</li><li>${t('next3')}</li></ol>
      <h2 class="h3">${t('inThisOrder')}</h2>${o.items.map(orderItem).join('')}</div>
    ${summary(o.totals, `<p class="small">${t('paidWith', { m: pay })}</p>`)}
  </div></section>`;
}

const STAGES = ['ordered', 'preparing', 'shipped', 'delivered'];
function track(num) {
  const n = (num || '').toUpperCase(), o = n ? orders[n] : null;
  const known = Object.values(orders).sort((a, b) => b.placedAt - a.placedAt).slice(0, 5);
  let body = '';
  if (n && !o) body = `<div class="panel notice"><p>${t('noOrder', { num: esc(n) })}</p></div>`;
  if (o) {
    const g = o.items[0].gift;
    body = `<div class="panel">
      <div class="track-head"><div><p class="small muted">${t('orderNumber')}</p><p class="h3">${esc(o.num)}</p></div>
        <div><p class="small muted">${t('deliveryOn')}</p><p class="h3">${fmtDay(g.date)}</p></div>
        <span class="pill">${t('st_' + STAGES[o.stage])}</span></div>
      <ol class="timeline">${STAGES.map((s, i) => `<li class="${i < o.stage ? 'done' : i === o.stage ? 'cur' : ''}"${i === o.stage ? ' aria-current="step"' : ''}>
        <span class="tdot">${icon(i < o.stage ? 'check' : ['bag', 'gift', 'truck', 'heart'][i])}</span>
        <div><strong>${t('st_' + s)}</strong><p class="small muted">${i <= o.stage ? fmtStamp(o.history[i]) : t('pending')}</p>${i <= o.stage ? `<p class="small">${t('sd_' + s, { name: esc(g.name) })}</p>` : ''}</div></li>`).join('')}</ol>
      ${o.stage < 3 ? `<p><button type="button" class="btn btn-ghost btn-sm" data-act="advance" data-num="${esc(o.num)}">${t('simulate')}</button></p><p class="small muted">${t('simulateNote')}</p>` : ''}
      <h2 class="h3 sub-h">${t('inThisOrder')}</h2>${o.items.map(orderItem).join('')}
    </div>`;
  }
  return `<section class="wrap page narrow"><h1>${t('trackTitle')}</h1><p class="muted">${t('trackLead')}</p>
    <form id="trackForm" class="track-form" novalidate><label class="sr" for="tnum">${t('orderNumber')}</label>
      <input type="text" id="tnum" name="tnum" required autocomplete="off" placeholder="${DEMO}" value="${esc(n)}"><button class="btn" type="submit">${t('trackBtn')}</button></form>
    ${o ? '' : `<p class="small muted">${t('trackTry')} ${known.map(x => `<a href="#track-${esc(x.num)}">${esc(x.num)}</a>`).join(', ')}</p>`}
    ${body}</section>`;
}

const notFound = () => `<section class="wrap empty"><h1>${t('nfTitle')}</h1><p class="muted">${t('nfLead')}</p><a class="btn" href="#home">${t('backHome')}</a></section>`;

/* ---------- validation ---------- */
const luhn = n => { if (n.length < 13 || n.length > 19) return false; let s = 0; for (let i = 0; i < n.length; i++) { let d = +n[n.length - 1 - i]; if (i % 2) { d *= 2; if (d > 9) d -= 9; } s += d; } return s % 10 === 0; };
const check = el => {
  const v = el.value.trim();
  if (el.required && !v) return t('errRequired');
  if (!v) return '';
  switch (el.dataset.v) {
    case 'phone': return /^(\+?966|0)?5\d{8}$/.test(v.replace(/[\s-]/g, '')) ? '' : t('errPhone');
    case 'email': return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : t('errEmail');
    case 'date': return v >= el.min && v <= el.max ? '' : t('errDate');
    case 'card': return luhn(v.replace(/\D/g, '')) ? '' : t('errCard');
    case 'exp': { const m = v.match(/^(\d{2})\/(\d{2})$/); if (!m || +m[1] < 1 || +m[1] > 12) return t('errExp'); return new Date(2000 + +m[2], +m[1], 1) > new Date() ? '' : t('errExp'); }
    case 'cvc': return /^\d{3,4}$/.test(v) ? '' : t('errCvc');
  }
  return '';
};
function validate(f) {
  let first = null;
  for (const el of f.querySelectorAll('input:not([type=radio]):not([type=checkbox]):not([type=file]),select,textarea')) {
    if (el.offsetParent === null) continue; // hidden fields (e.g. card fields when paying by wallet)
    const msg = check(el), fld = el.closest('.field');
    if (fld) { fld.classList.toggle('bad', !!msg); fld.querySelector('.err').textContent = msg; }
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (msg && !first) first = el;
  }
  if (first) first.focus();
  return !first;
}

/* ---------- router ---------- */
const routes = [
  [/^(home)?$/, () => home()],
  [/^how$/, () => home(), 'how-sec'],
  [/^occasions$/, () => home(), 'occasions-sec'],
  [/^shop(?:-([a-z]+))?$/, shop],
  [/^product-([\w-]+)$/, product],
  [/^gift-(\w+)$/, gift],
  [/^cart$/, cartView],
  [/^checkout$/, checkout],
  [/^order-([\w-]+)$/, confirmation],
  [/^track(?:-([\w-]+))?$/, track]
];
const main = document.getElementById('main');
function render(o = {}) {
  const h = decodeURIComponent(location.hash.slice(1));
  let html = null, anchor = null;
  for (const [re, fn, a] of routes) { const m = h.match(re); if (m) { html = fn(...m.slice(1)); anchor = a; break; } }
  main.innerHTML = html ?? notFound();
  const top = document.getElementById('top');
  top.classList.remove('open'); top.querySelector('.menu-btn').setAttribute('aria-expanded', 'false');
  const base = h.split('-')[0] || 'home';
  document.querySelectorAll('[data-nav]').forEach(a => { const on = a.dataset.nav === base; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  updateBadge();
  if (o.keep) return;
  document.title = `${main.querySelector('h1')?.textContent || ''} · ${S.brand.name}`;
  if (anchor) document.getElementById(anchor)?.scrollIntoView();
  else window.scrollTo(0, 0);
  main.focus({ preventScroll: true });
}

/* ---------- actions ---------- */
const curItem = () => cart.find(i => i.id === gs.id);
const collect = (f, it) => {
  for (const el of f.elements) {
    if (!el.name || el.name === 'preset') continue;
    if (el.type === 'checkbox') it.gift[el.name] = el.checked;
    else if (el.type === 'radio') { if (el.checked) it.gift[el.name] = el.value; }
    else it.gift[el.name] = el.value.trim();
  }
};
const refreshAside = it => { const a = document.getElementById('aside'); if (a) a.innerHTML = giftPreview(it); };

function onFile(file) {
  const it = curItem(); if (!it) return;
  if (!file.type.startsWith('video/')) { toast(t('vNotVideo')); return; }
  if (file.size > 500 * 1048576) { toast(t('vTooBig')); return; }
  if (blobs[it.id]) URL.revokeObjectURL(blobs[it.id]);
  const url = URL.createObjectURL(file);
  blobs[it.id] = url;
  it.gift.video = { type: 'upload', name: file.name, size: file.size };
  save('cart', cart);
  gs.uploading = file.name; render({ keep: true });
  const probe = document.createElement('video');
  probe.preload = 'metadata';
  probe.onloadedmetadata = () => { if (isFinite(probe.duration) && it.gift.video?.type === 'upload') { it.gift.video.dur = probe.duration; save('cart', cart); if (!gs.uploading && location.hash === '#gift-' + it.id) render({ keep: true }); } };
  probe.src = url;
  setTimeout(() => { gs.uploading = null; if (location.hash === '#gift-' + it.id) { render({ keep: true }); refreshAside(it); } }, 1300);
}

const acts = {
  menu: b => { const top = document.getElementById('top'), open = top.classList.toggle('open'); b.setAttribute('aria-expanded', open); },
  view: b => { pv.view = +b.dataset.i; refreshPdp(); },
  qty: b => { pv.qty = clamp(pv.qty + +b.dataset.d, 1, 10); document.getElementById('qty').textContent = pv.qty; },
  cqty: b => { const it = cart.find(i => i.id === b.dataset.id); if (!it) return; it.qty = clamp(it.qty + +b.dataset.d, 1, 10); save('cart', cart); render({ keep: true }); },
  remove: b => {
    const id = b.dataset.id;
    if (blobs[id]) { URL.revokeObjectURL(blobs[id]); delete blobs[id]; }
    cart = cart.filter(i => i.id !== id); save('cart', cart); render({ keep: true }); toast(t('removed'));
  },
  back: () => { const f = document.getElementById('giftForm'), it = curItem(); if (f && it) { collect(f, it); save('cart', cart); } gs.step = Math.max(0, gs.step - 1); gs.vtab = null; render(); },
  goto: b => { gs.step = +b.dataset.s; gs.vtab = null; render(); },
  vtab: b => { gs.vtab = b.dataset.tab; render({ keep: true }); },
  vclear: () => { const it = curItem(); if (!it) return; if (blobs[it.id]) { URL.revokeObjectURL(blobs[it.id]); delete blobs[it.id]; } delete it.gift.video; save('cart', cart); render({ keep: true }); refreshAside(it); },
  testcard: () => {
    const y = (new Date().getFullYear() + 2) % 100, f = document.getElementById('payForm');
    Object.entries({ cnum: '4242 4242 4242 4242', cname: f.sname.value || 'Test Customer', cexp: '12/' + pad(y), ccvc: '123' }).forEach(([id, v]) => {
      const el = document.getElementById(id); el.value = v; el.removeAttribute('aria-invalid'); el.closest('.field').classList.remove('bad');
    });
  },
  advance: b => { const o = orders[b.dataset.num]; if (!o || o.stage >= 3) return; o.stage++; o.history[o.stage] = Date.now(); save('orders', orders); render({ keep: true }); toast(t('st_' + STAGES[o.stage])); }
};

const forms = {
  addForm: () => {
    const it = { id: rid(), productId: pv.id, opts: { ...pv.opts }, qty: pv.qty, gift: {} };
    cart.push(it); save('cart', cart);
    gs = { id: it.id, step: 0 };
    toast(t('added'));
    location.hash = '#gift-' + it.id;
  },
  giftForm: f => {
    const it = curItem(); if (!it) return;
    collect(f, it);
    if (!validate(f)) { save('cart', cart); return; }
    const st = STEPS[gs.step];
    if (st === 'video') {
      const tab = gs.vtab || (it.gift.video?.type === 'upload' ? 'upload' : 'preset');
      if (tab === 'upload') { if (it.gift.video?.type !== 'upload' || gs.uploading) { toast(t('vNeedUpload')); return; } }
      else { const sel = f.querySelector('[name=preset]:checked'); it.gift.video = { type: 'preset', id: sel ? sel.value : defPreset(it.gift) }; }
    }
    if (st === 'review') { it.gift.done = true; save('cart', cart); toast(t('giftSaved')); location.hash = '#cart'; return; }
    gs.step++; gs.vtab = null; save('cart', cart); render();
  },
  payForm: f => {
    if (!validate(f)) return;
    const m = f.querySelector('[name=method]:checked').value;
    const sender = { name: f.sname.value.trim(), phone: f.sphone.value.trim(), email: f.semail.value.trim() };
    save('sender', sender);
    const btn = document.getElementById('payBtn');
    btn.disabled = true; btn.innerHTML = `<span class="spin"></span>${t('processing')}`;
    setTimeout(() => {
      let num; do { num = 'HD-' + Math.floor(100000 + Math.random() * 900000); } while (orders[num]);
      const last4 = m === 'card' || m === 'mada' ? document.getElementById('cnum').value.replace(/\D/g, '').slice(-4) : '';
      orders[num] = { num, placedAt: Date.now(), stage: 0, history: [Date.now()], sender, payment: { method: m, last4 },
        items: cart.map(({ id, productId, qty, opts, gift }) => ({ id, productId, qty, opts, gift })), totals: totals(cart) };
      save('orders', orders);
      cart = []; save('cart', cart);
      location.hash = '#order-' + num;
    }, 1400);
  },
  trackForm: f => { const v = f.tnum.value.trim().toUpperCase().replace(/[^A-Z0-9-]/g, ''); if (v) location.hash = '#track-' + v; }
};

document.addEventListener('click', e => {
  const a = e.target.closest('[data-act]');
  if (a && acts[a.dataset.act]) { e.preventDefault(); acts[a.dataset.act](a); }
});
document.addEventListener('submit', e => {
  const fn = forms[e.target.id];
  if (fn) { e.preventDefault(); fn(e.target); }
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.name?.startsWith('opt-')) { pv.opts[el.name.slice(4)] = el.value; refreshPdp(); }
  else if (el.id === 'vfile' && el.files[0]) onFile(el.files[0]);
  else if (el.name === 'method') document.getElementById('payForm').dataset.method = el.value;
  else if (el.name === 'preset') { const it = curItem(); if (it) { it.gift.video = { type: 'preset', id: el.value }; save('cart', cart); refreshAside(it); } }
});
document.addEventListener('input', e => {
  const el = e.target;
  const fld = el.closest('.field.bad'); if (fld) { fld.classList.remove('bad'); el.removeAttribute('aria-invalid'); }
  if (el.form?.id === 'giftForm' && el.name && el.name !== 'preset') {
    const it = curItem(); if (it) { collect(el.form, it); save('cart', cart); refreshAside(it); }
    if (el.id === 'message') document.getElementById('count').textContent = el.value.length;
  }
  if (el.id === 'cnum') el.value = el.value.replace(/\D/g, '').slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ');
  if (el.id === 'cexp') { const d = el.value.replace(/\D/g, '').slice(0, 4); el.value = d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d; }
  if (el.id === 'ccvc') el.value = el.value.replace(/\D/g, '').slice(0, 4);
});
document.addEventListener('dragover', e => { const d = e.target.closest?.('#drop'); if (d) { e.preventDefault(); d.classList.add('over'); } });
document.addEventListener('dragleave', e => { e.target.closest?.('#drop')?.classList.remove('over'); });
document.addEventListener('drop', e => { const d = e.target.closest?.('#drop'); if (d) { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) onFile(f); } });

/* ---------- start ---------- */
document.documentElement.lang = lang;
document.documentElement.dir = D()._dir;
document.getElementById('hdr').innerHTML = header();
document.getElementById('ftr').innerHTML = footer();
window.addEventListener('hashchange', () => render());
render();
}
