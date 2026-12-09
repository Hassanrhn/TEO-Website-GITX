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
  ['Tokenised equity offerings', 'M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z'],
  ['Investor onboarding & KYC', 'M12 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm-8 19a8 8 0 0 1 16 0z'],
  ['Deal rooms & due diligence', 'M4 4h16v4H4zm0 6h10v4H4zm0 6h16v4H4z'],
  ['Licensed custody', 'M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5z'],
  ['Onchain cap table', 'M3 9 12 3l9 6v2H3zm2 3h2v7H5zm4 0h2v7H9zm4 0h2v7h-2zm4 0h2v7h-2z'],
  ['Founder pitch events', 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zm-6 8h1.5a4.5 4.5 0 0 0 9 0H18a6 6 0 0 1-5.2 6v3h-1.6v-3A6 6 0 0 1 6 11z'],
  ['Portfolio dashboard', 'M3 17l6-6 4 4 8-8v4h1V5h-6v1h4l-7 7-4-4-7 7z'],
  ['Share transfers', 'M7 7h11l-3-3 1-1 5 5-5 5-1-1 3-3H7zm10 10H6l3 3-1 1-5-5 5-5 1 1-3 3h11z'],
  ['Company tokenisation', 'M8 7 3 12l5 5 1-1-4-4 4-4zm8 0-1 1 4 4-4 4 1 1 5-5z'],
  ['Investor updates & reporting', 'M2 6h20v12H2zm0 3h20v2H2z']
];
export const PARTNERS = SERVICES;
const logo = ([n, d]) => `<span class="plogo"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>${n}</span>`;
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
