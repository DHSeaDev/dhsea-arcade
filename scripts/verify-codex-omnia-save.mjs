/**
 * verify.mjs proves the chrome.storage SHIM round-trips a token it writes itself. It never
 * touches Codex Omnia's own save path (plain localStorage, key built in the emit), so a green
 * there says nothing about whether Codex Omnia's saves land in its namespace. Same reasoning
 * as verify-mosslight-save.mjs: a green from a test that never ran the code in question is
 * not evidence.
 *
 * Served under the PRODUCTION CSP parsed from public/_headers: the emit exists because the
 * itch CSP ('unsafe-inline') and this header intersect to "no script runs at all".
 *
 * Test hook: the game exposes window.__co only when window.__CO_TEST is set BEFORE load; this
 * gate sets it with an init script, so the real shipped bytes run, with only that flag added.
 *
 * Proven able to FAIL: CODEX_JS=<path> serves a different js/codex-omnia.js. The un-namespaced
 * itch-era script (bare key `codex_omnia_v1`) must go red on the namespacing checks and stay
 * green on the rest.
 */
import { chromium } from 'playwright';
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'dist');
const ALT_JS = process.env.CODEX_JS || '';
const PORT = 8098;
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml' };

const headers = await readFile(path.join(ROOT, 'public', '_headers'), 'utf8');
const CSP = (headers.match(/^\s*Content-Security-Policy:\s*(.+)$/m) || [])[1];
if (!CSP) { console.error('verify-codex-omnia-save: no CSP in public/_headers'); process.exit(1); }

const server = http.createServer(async (q, r) => {
  try {
    const u = decodeURIComponent(q.url.split('?')[0]);
    let f = path.join(OUT, u);
    if ((await stat(f).catch(() => null))?.isDirectory()) f = path.join(f, 'index.html');
    let body = await readFile(f);
    if (ALT_JS && u === '/games/codex-omnia/js/codex-omnia.js') body = await readFile(ALT_JS);
    r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream', 'Content-Security-Policy': CSP });
    r.end(body);
  } catch { r.writeHead(404); r.end(''); }
});
await new Promise(r => server.listen(PORT, r));
const URL = `http://localhost:${PORT}/games/codex-omnia/`;

const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const R = [];
const check = (name, ok, detail = '') => R.push([ok ? 'PASS' : 'FAIL', name, detail]);
const KEY = 'codex-omnia:codex_omnia_v1';

async function open(ctx, initScript) {
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error' && !/pixel\.wp\.com|ERR_(NAME|INTERNET|CONNECTION|ABORTED)|Failed to load resource/.test(m.text())) errs.push('console: ' + m.text()); });
  await p.addInitScript(() => { window.__CO_TEST = true; });
  if (initScript) await p.addInitScript(initScript.fn, initScript.arg);
  await p.goto(URL, { waitUntil: 'load' });
  // A status, never a throw: a boot that fails must print a FAIL line naming the page error.
  const booted = await p.waitForFunction(() => window.__co && __co.G && __co.G.s, null, { timeout: 8000 }).then(() => true, () => false);
  return { p, errs, booted };
}

/* ---- 1. the game's own save lands in its namespace and survives a reload ---- */
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const { p, errs, booted } = await open(ctx);
  check('boots under the production CSP', booted, errs.slice(0, 2).join(' | '));
  if (booted) {
    check('no inline script was needed (one external game script, zero inline)', await p.evaluate(() => [...document.scripts].every(s => s.src || s.type === 'application/ld+json')));
    // The game ADVANCES its own state after a save (Iri's auto-study took level 3 -> 5 and spent
    // shards inside 1.5 s, measured), so level/shards are the wrong thing to compare across a
    // reload. ctr.solves is only ever incremented by solving a puzzle; nothing runs on its own.
    await p.evaluate(() => { const s = __co.G.s; s.ctr.solves = 777; s.level.LEXICON = 3; __co.save(); });
    const keys = await p.evaluate(() => Object.keys(localStorage).sort());
    check('the live save is namespaced codex-omnia:', keys.includes(KEY), keys.join(' '));
    check('no bare codex_omnia_v1 key leaks onto the shared origin', !keys.includes('codex_omnia_v1'), keys.join(' '));
    check('the storage probe left nothing behind', !keys.some(k => /__co_probe/.test(k)), keys.join(' '));
    await p.reload({ waitUntil: 'load' });
    await p.waitForFunction(() => window.__co && __co.G && __co.G.s, null, { timeout: 8000 });
    const after = await p.evaluate(() => ({ sv: __co.G.s.ctr.solves, lv: __co.G.s.level.LEXICON }));
    check('solve counter survives reload (marker the game never advances itself)', after.sv === 777, 'solves ' + after.sv);
    check('level survives reload (never lower than saved)', after.lv >= 3, 'level ' + after.lv);
  }
  check('no page errors', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}

/* ---- 2. a sibling game's keys are untouched, and a bare legacy key is not adopted ---- */
{
  const seedCtx = await browser.newContext();
  const sd = await open(seedCtx);
  const seed = sd.booted ? await sd.p.evaluate(() => { __co.G.s.ctr.solves = 555; return __co.E.toJSON(__co.G); }) : '';
  await seedCtx.close();
  const ctx = await browser.newContext();
  const { p, errs, booted } = await open(ctx, { fn: raw => { try { if (!localStorage.getItem('bloom-rush:x')) localStorage.setItem('bloom-rush:x', '"sibling"'); if (!sessionStorage.getItem('seeded')) { localStorage.setItem('codex_omnia_v1', raw); sessionStorage.setItem('seeded', '1'); } } catch (e) {} }, arg: seed });
  const st = booted ? await p.evaluate(() => ({ sib: localStorage.getItem('bloom-rush:x'), sv: __co.G.s.ctr.solves })) : { sib: null, sv: -1 };
  check('seed save is a real save (guards a check that can never fail)', typeof seed === 'string' && seed.length > 50, 'seed ' + String(seed).length + ' B');
  check('sibling namespace untouched', st.sib === '"sibling"', String(st.sib));
  check('a bare itch-era key on the shared origin is NOT adopted as the save', st.sv !== 555, 'solves ' + st.sv);
  check('no page errors (sibling case)', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}

/* ---- 3. storage that throws: the game still boots and says it cannot save ---- */
{
  const ctx = await browser.newContext();
  const { p, errs, booted } = await open(ctx, { fn: () => { const th = () => { throw new DOMException('denied', 'SecurityError'); };
    try { Object.defineProperty(window, 'localStorage', { get: th, configurable: true }); } catch (e) {} } });
  check('boots with localStorage that throws', booted, errs.slice(0, 2).join(' | '));
  if (booted) {
    const warn = await p.evaluate(() => !!(__co.U && __co.U.storageOK === false) || /Download save/i.test(document.body.innerText));
    check('says it cannot save (storage-off notice)', warn);
  }
  await ctx.close();
}

await browser.close();
server.close();
let fail = 0;
for (const [s, n, d] of R) { if (s === 'FAIL') fail++; console.log(`  ${s}  ${n}${d && s === 'FAIL' ? '  — ' + d : ''}`); }
console.log(`\nverify-codex-omnia-save: ${R.length - fail}/${R.length} checks pass`);
process.exit(fail ? 1 : 0);
