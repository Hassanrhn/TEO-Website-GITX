/* Shared content for both scenarios. Replace placeholders here once real data is approved. */

/* Valuation board: two stops, static (no countdown). */
export const ROWS = [
  { when: 'NOW', f: 'FIN', stage: "Founder's Investment Network", access: 'By invitation', val: 'USD 49m pre-money', st: 'BOARDING', cls: 'or live' },
  { when: 'Q2 27', f: 'TEO', stage: 'Tokenised Equity Offering', access: 'Open offering', val: 'USD 125m target', st: 'SCHEDULED', cls: 'sch' }
];

export function buildBoard(board, rows = ROWS) {
  rows.forEach((r, i) => {
    const row = document.createElement('div');
    row.className = 'brow' + (i === 0 ? ' is-next' : ''); row.setAttribute('role', 'row');
    row.innerHTML = `<span role="cell" data-flap data-flap-delay="${i * 120}">${r.when}</span>
      <span role="cell" data-flap data-flap-delay="${i * 120 + 60}">${r.f}</span>
      <span role="cell" class="b-stage"><b>${r.stage}</b><small class="b-val">${r.val}</small></span>
      <span role="cell">${r.access}</span>
      <span role="cell" class="b-v">${r.val}</span>
      <span role="cell"><span class="pill st ${r.cls}">${r.st}</span></span>`;
    board.appendChild(row);
  });
}

/* What we do: the 13 services, each with a line icon (stroke, inherits the text colour). */
export const SERVICES = [
  ['End-to-end RWA tokenisation', '<path d="M12 3 4 7.5v9L12 21l8-4.5v-9z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>'],
  ['Structuring & technology', '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/><path d="M11 7.5h4.5a1 1 0 0 1 1 1V13M13 16.5H8.5a1 1 0 0 1-1-1V11"/>'],
  ['Issuance', '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 12h6M12 9v6"/>'],
  ['Post-launch support', '<path d="M4 13a8 8 0 0 1 16 0"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/>'],
  ['Secondary market & trading', '<path d="M5 8h13l-3-3M19 16H6l3 3"/>'],
  ['Development & integration', '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>'],
  ['Company setup & licensing advisory', '<path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6z"/><path d="m9 12 2 2 4-4"/>'],
  ['Platform / SaaS', '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>'],
  ['LaunchPad & BDaaS', '<path d="M12 3c3 2 5 5.5 5 9.5L15 17H9l-2-4.5C7 8.5 9 5 12 3z"/><circle cx="12" cy="10" r="1.8"/><path d="M9 17l-2 4M15 17l2 4"/>'],
  ['Capital raising', '<path d="M4 20h16M6 16v-5M10 16V8M14 16v-6M18 16V5"/>'],
  ['Ecosystem membership', '<circle cx="9" cy="9" r="3"/><circle cx="17" cy="10" r="2.4"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M14.5 19a4 4 0 0 1 6.5-3"/>'],
  ['Events & venue', '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4"/>'],
  ['Sponsorship & partnerships', '<path d="m3 11 4-4 3 1 2-2 3 1 4 4-3 3"/><path d="m7 11 5 5 2-2M10 14l2 2M12 9l3 3"/>']
];
export const PARTNERS = SERVICES;
const logo = ([n, ic]) => `<span class="plogo"><i class="pl-ic" aria-hidden="true"><svg viewBox="0 0 24 24">${ic}</svg></i>${n}</span>`;
export function buildPartners(rows) {
  rows.forEach((mq, k) => {
    const list = k % 2 ? SERVICES.slice(6).concat(SERVICES.slice(0, 6)) : SERVICES;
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
