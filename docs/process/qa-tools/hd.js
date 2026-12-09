const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('file:///home/user/TEO-Website-GITX/preview/teo-v1-preview.html'); await p.waitForTimeout(3000);
const H = await p.evaluate(async () => { document.querySelectorAll('.rv,.fx').forEach(e=>e.classList.add('in')); document.querySelectorAll('.w').forEach(e=>e.classList.add('on'));
 const out=[]; for (const el of document.querySelectorAll('h1,h2,h3,.pitch,.sf-para,.tile b,.fd b,.ar-line1,.tk-route b,.pass-route b')) { const walk=[...el.querySelectorAll('*')].filter(x=>!x.children.length&&x.textContent.trim()); const leaves = walk.length?walk:[el];
 for (const l of leaves){const c=getComputedStyle(l); out.push([el.tagName+'.'+el.className.toString().slice(0,20), l.textContent.trim().slice(0,22), c.color, c.fontWeight].join(' | '));} } return out; });
console.log([...new Set(H)].join('\n')); await b.close(); })();
