/* Shared content for both scenarios. Replace placeholders here once real data is approved. */

/* Upcoming offerings. Times are relative to page load (hours) so the board never looks stale.
   h: opens in h hours (negative = already open) · closeH: closes this many hours after opening.
   Company names stay masked until the investor enters a code. PLACEHOLDER rows until real data is approved. */
export const ROWS = [
  { h: -72, closeH: 100, f: 'TEO 101', sector: 'Fintech', round: 'Series A', w: '8em' },
  { h: -20, closeH: 420, f: 'TEO 102', sector: 'Healthtech', round: 'Seed', w: '10em' },
  { h: 5.2, closeH: 336, f: 'TEO 103', sector: 'Logistics', round: 'Series A', w: '7em' },
  { h: 70, closeH: 336, f: 'TEO 104', sector: 'AI infra', round: 'Series B', w: '9em' },
  { h: 190, closeH: 336, f: 'TEO 105', sector: 'Proptech', round: 'Seed', w: '6.5em' },
  { h: 400, closeH: 336, f: 'TEO 106', sector: 'Consumer', round: 'Series A', w: '8.5em' }
];

const fmt = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short' });
const pad = n => String(n).padStart(2, '0');
export function countdown(ms) {
  const t = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(t / 86400), h = Math.floor(t % 86400 / 3600), m = Math.floor(t % 3600 / 60), s = t % 60;
  return (d ? d + 'd ' : '') + pad(h) + ':' + pad(m) + ':' + pad(s);
}

/* Builds the rows and keeps them live: the next offering to open shows the same countdown as the
   header clock ([data-countdown]); when it reaches zero the row opens and the clock moves to the next one. */
export function buildBoard(board, rows = ROWS, { clock } = {}) {
  const t0 = Date.now();
  const items = rows.map((r, i) => {
    const open = t0 + r.h * 36e5, close = open + r.closeH * 36e5;
    const row = document.createElement('div');
    row.className = 'brow'; row.setAttribute('role', 'row');
    row.innerHTML = `<span role="cell" data-flap data-flap-delay="${i * 120}">${fmt.format(new Date(open)).toUpperCase()}</span>
      <span role="cell" data-flap data-flap-delay="${i * 120 + 60}">${r.f}</span>
      <span role="cell"><span class="mask" style="--w:${r.w}" role="img" aria-label="Company name hidden until you enter your code"></span></span>
      <span role="cell">${r.sector}</span>
      <span role="cell">${r.round}</span>
      <span role="cell"><span class="pill st"></span></span>`;
    board.appendChild(row);
    return { row, pill: row.querySelector('.pill'), open, close };
  });
  const cd = clock && clock.querySelector('[data-countdown]'), lbl = clock && clock.querySelector('[data-next-label]');
  const tick = () => {
    const now = Date.now();
    const next = items.filter(it => it.open > now).sort((a, b) => a.open - b.open)[0];
    items.forEach(it => {
      let st, cls;
      if (it === next) { st = 'OPENS ' + countdown(it.open - now); cls = 'or next'; }
      else if (now < it.open) { st = 'UPCOMING'; cls = ''; }
      else if (now >= it.close) { st = 'CLOSED'; cls = 'off'; }
      else if (it.close - now < 48 * 36e5) { st = 'CLOSING SOON'; cls = 'or'; }
      else { st = 'OPEN'; cls = 'or live'; }
      it.row.classList.toggle('is-next', it === next);
      if (it.pill.textContent !== st) it.pill.textContent = st;
      it.pill.className = 'pill st ' + cls;
    });
    if (cd) { cd.textContent = next ? countdown(next.open - now) : 'Open now'; if (lbl) lbl.textContent = next ? 'Next offering opens in' : 'All offerings open'; }
  };
  tick(); setInterval(tick, 1000);
  return { tick };
}

/* What we offer. PLACEHOLDER list: confirm the services and wording before launch. */
export const SERVICES = [
  ['Tokenised equity offerings', '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 12h6M12 9v6"/>'],
  ['Investor onboarding & KYC', '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>'],
  ['Deal rooms & due diligence', '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h4"/>'],
  ['Licensed custody', '<path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6z"/><path d="m9 12 2 2 4-4"/>'],
  ['Onchain cap table', '<path d="M4 20h16M6 16v-5M10 16V8M14 16v-6M18 16V5"/>'],
  ['Founder pitch events', '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4"/>'],
  ['Portfolio dashboard', '<path d="M4 17l5-5 4 4 7-7"/><path d="M15 9h5v5"/>'],
  ['Share transfers', '<path d="M5 8h13l-3-3M19 16H6l3 3"/>'],
  ['Company tokenisation', '<path d="M12 3 4 7.5v9L12 21l8-4.5v-9z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>'],
  ['Investor updates & reporting', '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>']
];
export const PARTNERS = SERVICES;
const logo = ([n, ic]) => `<span class="plogo"><i class="pl-ic" aria-hidden="true"><svg viewBox="0 0 24 24">${ic}</svg></i>${n}</span>`;
export function buildPartners(rows) {
  rows.forEach((mq, k) => {
    const list = k % 2 ? SERVICES.slice(5).concat(SERVICES.slice(0, 5)) : SERVICES;
    const set = list.map(logo).join('');
    mq.querySelector('.mq-t').innerHTML = `<div class="mq-g">${set}</div><div class="mq-g" aria-hidden="true">${set}</div>`;
  });
}

/* The four stops (from the Instagram carousel, told from the investor's seat) */
export const STOPS = [
  { k: 'Check-in', code: 'CHK', h: 'Get verified, once.', p: 'Complete KYC and AML checks in a few minutes. Your verified profile works for every offering on board.', st: 'Open', cls: 'or live' },
  { k: 'Security', code: 'SEC', h: 'Every company is cleared.', p: 'Each issuer passes legal, regulatory and technical vetting before it can list. No clearance, no departure.', st: 'Cleared', cls: 'ok' },
  { k: 'Gate', code: 'GTE', h: 'Meet the founders.', p: 'Join the launch on TheBlock. Street. Read the deal room, ask questions and choose your ticket size.', st: 'Gate open', cls: 'or live' },
  { k: 'Take-off', code: 'TKO', h: 'Own real equity.', p: 'Your shares are tokenised and recorded onchain, held with licensed custody. Welcome to the cap table.', st: 'Departed', cls: '' }
];

/* split text into word spans (for scroll-greyed paragraphs) */
export function words(el) {
  const out = [];
  const walk = node => [...node.childNodes].forEach(c => {
    if (c.nodeType === 3) {
      const f = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(p => { if (!p) return; if (/^\s+$/.test(p)) f.appendChild(document.createTextNode(p)); else { const s = document.createElement('span'); s.className = 'w'; s.textContent = p; f.appendChild(s); out.push(s); } });
      c.replaceWith(f);
    } else if (c.nodeType === 1) walk(c);
  });
  walk(el);
  return out;
}

export const has3D = (() => {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
})() && !(navigator.connection && navigator.connection.saveData);
