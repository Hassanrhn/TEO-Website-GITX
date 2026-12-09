/* Shared content for both scenarios. Replace placeholders here once real data is approved. */

/* Departures board. Dates are relative to today so the board never looks stale.
   Company names stay masked until the investor boards (open question: real or masked?). */
export const ROWS = [
  { d: 9, f: 'TBC 101', sector: 'Fintech', gate: 'A1', st: 'BOARDING', cls: 'or live', w: '8em' },
  { d: 16, f: 'TBC 102', sector: 'Healthtech', gate: 'A3', st: 'FINAL CALL', cls: 'or', w: '10em' },
  { d: 24, f: 'TBC 103', sector: 'Logistics', gate: 'B2', st: 'SCHEDULED', cls: '', w: '7em' },
  { d: 33, f: 'TBC 104', sector: 'AI infra', gate: 'B4', st: 'SCHEDULED', cls: '', w: '9em' },
  { d: 41, f: 'TBC 105', sector: 'Proptech', gate: 'C1', st: 'SCHEDULED', cls: '', w: '6.5em' },
  { d: 52, f: 'TBC 106', sector: 'Consumer', gate: 'C3', st: 'SCHEDULED', cls: '', w: '8.5em' }
];

const fmt = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short' });
export function buildBoard(board, rows = ROWS) {
  rows.forEach((r, i) => {
    const dt = new Date(Date.now() + r.d * 864e5);
    const row = document.createElement('div');
    row.className = 'brow'; row.setAttribute('role', 'row');
    row.innerHTML = `<span role="cell" data-flap data-flap-delay="${i * 120}">${fmt.format(dt).toUpperCase()}</span>
      <span role="cell" data-flap data-flap-delay="${i * 120 + 60}">${r.f}</span>
      <span role="cell"><span class="mask" style="--w:${r.w}" role="img" aria-label="Company name hidden until you board"></span></span>
      <span role="cell">${r.sector}</span>
      <span role="cell" data-flap data-flap-delay="${i * 120 + 120}">${r.gate}</span>
      <span role="cell"><span class="pill st ${r.cls}">${r.st}</span></span>`;
    board.appendChild(row);
  });
}

/* Commercial partners. PLACEHOLDERS: generic role marks until real logo files and permission arrive.
   To use real logos, replace each entry with { name, src } and render <img> in logo(). */
export const PARTNERS = [
  ['Custody partner', '#2B59C3', 'M4 6h16v12H4z'],
  ['Legal counsel', '#222222', 'M12 3 3 8h18zM5 10h2v8H5zm6 0h2v8h-2zm6 0h2v8h-2zM3 20h18v1H3z'],
  ['KYC provider', '#0F9D58', 'M12 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm-8 19a8 8 0 0 1 16 0z'],
  ['Audit firm', '#7A4FE0', 'M4 4h16v4H4zm0 6h10v4H4zm0 6h16v4H4z'],
  ['Banking partner', '#C25400', 'M3 9 12 3l9 6v2H3zm2 3h2v7H5zm4 0h2v7H9zm4 0h2v7h-2zm4 0h2v7h-2z'],
  ['Onchain registry', '#FF6F00', 'M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z'],
  ['Licensed broker', '#1C7C8C', 'M3 17l6-6 4 4 8-8v4h1V5h-6v1h4l-7 7-4-4-7 7z'],
  ['Tech partner', '#E0457B', 'M8 7 3 12l5 5 1-1-4-4 4-4zm8 0-1 1 4 4-4 4 1 1 5-5z'],
  ['Payments partner', '#0A84FF', 'M2 6h20v12H2zm0 3h20v2H2z'],
  ['Compliance', '#29A36A', 'M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5z']
];
const logo = ([n, c, d]) => `<span class="plogo" style="--c:${c}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>${n}</span>`;
export function buildPartners(rows) {
  rows.forEach((mq, k) => {
    const list = k % 2 ? PARTNERS.slice(5).concat(PARTNERS.slice(0, 5)) : PARTNERS;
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
