/* =====================================================================
   CREATIVE-GENERATOR · HERO GmbH · Mechatroniker (m/w/d)
   ---------------------------------------------------------------------
   Rendert alle Meta-Creatives aus einer Config: 3 Motive × 3 Formate
   plus Facebook-Profilbild und -Titelbild.

     node creatives/build.mjs

   Stil: angelehnt an den Fachkräfte Kompass (dunkler Grund, feine
   Kreislinien, Frage + Antwort in der Überschrift, Foto im Rahmen mit
   schwebenden Karten, Häkchen-Zeile, heller Button) – in den Farben
   und der Schrift der HERO-Karriereseite (gleiche Werte wie :root in
   index.html, Schrift Jost lokal eingebettet).

   Fotos: aus bilder/ (Website hero-hpi.de). Logo: bilder/hero-logo.png,
   unverändert auf weißer Fläche (nicht eingefärbt, nicht verzerrt).

   Formate
     story  1080 × 1920  (9:16)   oben 250 px / unten 270 px ohne Text und
                                  Logo (Story-Einblendungen von Meta)
     post   1080 × 1350  (4:5)    Feed
     quer   1200 × 628   (1,91:1) Feed-Querformat, rechte Spalte, Audience Network
   ===================================================================== */

import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import { readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const TMP  = join(HERE, '.render.html');

/* ---------- CI ---------- */
const CI = {
  bg:      '#111d28',   // Blaugrau, noch dunkler als --brand-900 (#1c2833)
  bg2:     '#1c2833',
  brand:   '#0074bf',   // HERO-Blau aus dem Logo
  light:   '#85bde0',   // helles HERO-Blau – Akzent auf Dunkel
  ink:     '#1c2833',
  ok:      '#3ddc97'
};

const fontFace = (style, file) =>
  `@font-face{font-family:Jost;font-style:${style};font-weight:300 900;font-display:block;` +
  `src:url(data:font/woff2;base64,${readFileSync(join(HERE, 'fonts', file)).toString('base64')}) format('woff2')}`;
const FONTS = fontFace('normal', 'jost-latin-var.woff2') + fontFace('italic', 'jost-latin-italic-var.woff2');

const LOGO = '../bilder/hero-logo.png';
for (const f of ['bilder/hero-logo.png']) if (!existsSync(join(ROOT, f))) throw new Error('fehlt: ' + f);

/* ---------- Icons (Linien, 24er Raster) ---------- */
const ICON = {
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="m7.8 12.3 2.8 2.8 5.6-5.8"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  timer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V10M9.5 2.8h5M12 2.8V6M18.4 7.1l1.4-1.4"/></svg>'
};

/* ---------- Motive ----------
   Jede Variante hat einen eigenen Grund, sich zu bewerben (Frage = Schmerz
   im jetzigen Job, Antwort = Benefit aus der Stellenbeschreibung). Alle
   Aussagen stehen so in der Stellenbeschreibung bzw. auf der Karriereseite. */
const MOTIVE = [
  {
    key: 'v1-projekte',
    foto: 'bilder/website-schaltschrank-original.jpg',
    pos:  { story: '72% 40%', post: '70% 38%', quer: '68% 40%' },
    frage: 'Nur Störungen beheben?',
    antwort: 'Bei HERO bringst du ganze Anlagen zum Laufen.',
    checks: ['Eigene Projekte', 'Fast freie Hand', 'Bis zur Projektleitung'],
    chip: { lbl: 'Dein nächstes Projekt', val: 'Sondermaschine · SPS · EPLAN' }
  },
  {
    key: 'v2-zeit',
    foto: 'bilder/website-cnc-halle.jpg',
    pos:  { story: '43% 45%', post: '42% 45%', quer: '42% 45%' },
    frage: 'Urlaub wird ständig verschoben?',
    antwort: 'Bei HERO kannst du fest damit planen.',
    checks: ['Flexible Arbeitszeiten', 'Verlässlicher Urlaub', 'Kaffee & Obst gratis'],
    chip: { lbl: 'Flexible Arbeitszeiten', val: 'Mechatroniker · Laucherthal' }
  },
  {
    key: 'v3-sicherheit',
    foto: 'bilder/website-firmengebaeude.jpg',
    pos:  { story: '40% 50%', post: '38% 52%', quer: '36% 52%' },
    frage: 'Viel Einsatz, wenig zurück?',
    antwort: 'Bei HERO zahlt sich deine Leistung aus.',
    checks: ['Leistungsgerechte Vergütung', 'Sicherer Arbeitsplatz', 'Inhabergeführt seit 1987'],
    chip: { lbl: 'Dein Arbeitsplatz', val: 'Laucherthal bei Sigmaringen' }
  }
];
for (const m of MOTIVE) if (!existsSync(join(ROOT, m.foto))) throw new Error('Foto fehlt: ' + m.foto);

/* Gleiche Karte auf allen Motiven: senkt die Hürde (stimmt mit dem Formular überein). */
const KARTE = { titel: 'In 60 Sekunden beworben', text: '5 kurze Fragen · ohne Lebenslauf' };
const EYEBROW = 'Mechatroniker (m/w/d) gesucht';
const CTA = 'Jetzt in 60 Sek. bewerben';

/* ---------- gemeinsames CSS ---------- */
const BASE_CSS = `
${FONTS}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:${CI.bg}}
.c{position:relative;overflow:hidden;font-family:Jost,sans-serif;color:#fff;background:
  radial-gradient(70% 55% at 100% 0%, rgba(0,116,191,.30) 0%, rgba(0,116,191,0) 70%),
  radial-gradient(60% 45% at 0% 100%, rgba(0,116,191,.16) 0%, rgba(0,116,191,0) 70%),
  linear-gradient(180deg, ${CI.bg} 0%, #0e1822 100%);
  -webkit-font-smoothing:antialiased}
.rings{position:absolute;pointer-events:none}
.rings circle{fill:none;stroke:rgba(133,189,224,.13);stroke-width:2}
.col{position:absolute;display:flex;flex-direction:column}
.logo{align-self:flex-start;background:#fff;display:inline-flex;align-items:center;box-shadow:0 10px 30px rgba(0,0,0,.25)}
.logo img{display:block}
.eyebrow{align-self:flex-start;display:inline-flex;align-items:center;border:2px solid rgba(133,189,224,.45);
  background:rgba(133,189,224,.08);border-radius:999px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:#d3e7f6;white-space:nowrap}
.eyebrow i{border-radius:50%;background:${CI.light};box-shadow:0 0 0 5px rgba(133,189,224,.18)}
h1{font-weight:700;letter-spacing:-.022em;line-height:1.0;text-wrap:balance}
h1 span{display:block}
h1 .a{color:${CI.light}}
.checks{display:flex;flex-wrap:wrap}
.check{display:flex;align-items:center;font-weight:500;color:#eef5fb;white-space:nowrap}
.check svg{color:${CI.light};flex:none}
.photo{position:relative;flex:1 1 auto;min-height:0}
.photo .out{position:absolute;border:2px solid rgba(133,189,224,.22)}
.photo .img{position:absolute;inset:0;overflow:hidden;border:2px solid rgba(133,189,224,.38);background:#22313f}
.photo .img img{width:100%;height:100%;object-fit:cover;display:block}
.photo .img::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(17,29,40,0) 55%,rgba(17,29,40,.35) 100%)}
.chip{position:absolute;background:rgba(17,29,40,.93);border:2px solid rgba(133,189,224,.42);box-shadow:0 18px 40px rgba(0,0,0,.35)}
.chip .lbl{display:flex;align-items:center;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:${CI.light};white-space:nowrap}
.chip .lbl i{border-radius:50%;background:${CI.ok};box-shadow:0 0 0 5px rgba(61,220,151,.2);flex:none}
.chip .val{font-weight:600;color:#fff;white-space:nowrap}
.card{position:absolute;display:flex;align-items:center;background:#fff;color:${CI.ink};box-shadow:0 26px 60px rgba(0,0,0,.40)}
.card .ico{flex:none;display:grid;place-items:center;background:${CI.brand};color:#fff}
.card b{display:block;font-weight:700;white-space:nowrap;letter-spacing:-.005em}
.card small{display:block;color:#5a6876;font-weight:500;white-space:nowrap}
.cta{display:flex;align-items:center;justify-content:center;background:${CI.light};color:#0e1822;font-weight:700;letter-spacing:-.005em;
  box-shadow:0 14px 34px rgba(133,189,224,.25)}
.cta svg{flex:none}
`;

const rings = (cx, cy, radii, w, h) =>
  `<svg class="rings" style="left:0;top:0" width="${w}" height="${h}">${radii.map(r => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`).join('')}</svg>`;

const checksHtml = (m, s) =>
  `<div class="checks" style="gap:${s.gapY}px ${s.gapX}px">${m.checks.map(t =>
    `<div class="check" style="font-size:${s.fs}px;gap:${s.ig}px"><span style="width:${s.ic}px;height:${s.ic}px;display:block">${ICON.check}</span>${t}</div>`).join('')}</div>`;

const chipHtml = (m, s) =>
  `<div class="chip" style="${s.place};border-radius:${s.r}px;padding:${s.py}px ${s.px}px">
     <div class="lbl" style="font-size:${s.lfs}px;gap:${s.dot + 6}px"><i style="width:${s.dot}px;height:${s.dot}px"></i>${m.chip.lbl}</div>
     <div class="val" style="font-size:${s.vfs}px;margin-top:${s.gap}px">${m.chip.val}</div></div>`;

const cardHtml = (s) =>
  `<div class="card" style="${s.place};border-radius:${s.r}px;padding:${s.py}px ${s.px}px ${s.py}px ${s.py}px;gap:${s.gap}px">
     <div class="ico" style="width:${s.ico}px;height:${s.ico}px;border-radius:${Math.round(s.ico * .26)}px"><span style="width:${s.ico * .52}px;height:${s.ico * .52}px;display:block">${ICON.timer}</span></div>
     <div><b style="font-size:${s.bfs}px">${KARTE.titel}</b><small style="font-size:${s.sfs}px;margin-top:${s.sgap}px">${KARTE.text}</small></div></div>`;

const photoHtml = (m, fmt, s) =>
  `<div class="photo" style="${s.style || ''}">
     <div class="out" style="inset:${s.outInset};border-radius:${s.r + 8}px"></div>
     <div class="img" style="border-radius:${s.r}px"><img src="../${m.foto}" style="object-position:${m.pos[fmt]}"></div>
     ${chipHtml(m, s.chip)}
     ${cardHtml(s.card)}
   </div>`;

const logoHtml = (s) =>
  `<div class="logo" style="padding:${s.py}px ${s.px}px;border-radius:${s.r}px"><img src="${LOGO}" style="height:${s.h}px"></div>`;
const eyebrowHtml = (s) =>
  `<div class="eyebrow" style="font-size:${s.fs}px;padding:${s.py}px ${s.px}px;gap:${s.dot + 8}px"><i style="width:${s.dot}px;height:${s.dot}px"></i>${EYEBROW}</div>`;
const h1Html = (m, s) =>
  `<h1 style="font-size:${s.fs}px"><span>${m.frage}</span><span class="a" style="margin-top:${s.gap}px">${m.antwort}</span></h1>`;
const ctaHtml = (s) =>
  `<div class="cta" style="height:${s.h}px;border-radius:${s.r}px;font-size:${s.fs}px;gap:${s.gap}px;${s.style || ''}">${CTA}<span style="width:${s.ic}px;height:${s.ic}px;display:block">${ICON.arrow}</span></div>`;

/* ---------- Layouts ---------- */
const LAYOUT = {
  story: { w: 1080, h: 1920, html: (m) => `
    <div class="c" style="width:1080px;height:1920px">
      ${rings(1020, 760, [260, 420, 600, 800], 1080, 1920)}
      <div class="col" style="left:84px;right:84px;top:250px;bottom:270px">
        ${logoHtml({ h: 58, py: 18, px: 26, r: 18 })}
        <div style="height:26px"></div>
        ${eyebrowHtml({ fs: 25, py: 13, px: 26, dot: 12 })}
        <div style="height:30px"></div>
        ${h1Html(m, { fs: 90, gap: 12 })}
        <div style="height:32px"></div>
        ${checksHtml(m, { fs: 31, ic: 36, ig: 12, gapX: 30, gapY: 14 })}
        <div style="height:62px"></div>
        ${photoHtml(m, 'story', { r: 34, outInset: '-14px 14px 14px -14px',
            chip: { place: 'top:-34px;right:-22px', r: 20, py: 16, px: 24, lfs: 19, vfs: 27, dot: 11, gap: 6 },
            card: { place: 'bottom:-30px;left:-22px', r: 22, py: 18, px: 30, ico: 66, gap: 20, bfs: 29, sfs: 21, sgap: 2 } })}
        <div style="height:54px"></div>
        ${ctaHtml({ h: 96, r: 20, fs: 35, gap: 14, ic: 34 })}
      </div>
    </div>` },

  post: { w: 1080, h: 1350, html: (m) => `
    <div class="c" style="width:1080px;height:1350px">
      ${rings(1040, 560, [230, 380, 540, 720], 1080, 1350)}
      <div class="col" style="left:68px;right:68px;top:62px;bottom:62px">
        <div style="display:flex;align-items:center;justify-content:space-between">
          ${logoHtml({ h: 46, py: 15, px: 22, r: 16 })}
          ${eyebrowHtml({ fs: 21, py: 11, px: 22, dot: 11 })}
        </div>
        <div style="height:40px"></div>
        ${h1Html(m, { fs: 80, gap: 10 })}
        <div style="height:28px"></div>
        ${checksHtml(m, { fs: 28, ic: 32, ig: 11, gapX: 26, gapY: 12 })}
        <div style="height:52px"></div>
        ${photoHtml(m, 'post', { r: 30, outInset: '-12px 12px 12px -12px',
            chip: { place: 'top:-28px;right:-18px', r: 18, py: 14, px: 22, lfs: 17, vfs: 24, dot: 10, gap: 5 },
            card: { place: 'bottom:-26px;left:-18px', r: 20, py: 16, px: 26, ico: 58, gap: 18, bfs: 26, sfs: 19, sgap: 2 } })}
        <div style="height:50px"></div>
        ${ctaHtml({ h: 84, r: 18, fs: 31, gap: 12, ic: 30 })}
      </div>
    </div>` },

  quer: { w: 1200, h: 628, html: (m) => `
    <div class="c" style="width:1200px;height:628px">
      ${rings(1010, 300, [190, 300, 430, 580], 1200, 628)}
      <div class="col" style="left:52px;width:610px;top:44px;bottom:44px">
        <div style="display:flex;align-items:center;gap:16px">
          ${logoHtml({ h: 30, py: 11, px: 16, r: 12 })}
          ${eyebrowHtml({ fs: 14, py: 8, px: 15, dot: 8 })}
        </div>
        <div style="flex:1 1 auto"></div>
        ${h1Html(m, { fs: 49, gap: 6 })}
        <div style="height:20px"></div>
        ${checksHtml(m, { fs: 18.5, ic: 22, ig: 8, gapX: 18, gapY: 8 })}
        <div style="flex:1 1 auto"></div>
        ${ctaHtml({ h: 58, r: 14, fs: 21, gap: 10, ic: 20, style: 'align-self:flex-start;padding:0 30px' })}
      </div>
      <div class="col" style="left:722px;right:56px;top:56px;bottom:56px">
        ${photoHtml(m, 'quer', { r: 24, outInset: '-10px 10px 10px -10px',
            chip: { place: 'top:-20px;right:-16px', r: 14, py: 10, px: 16, lfs: 11.5, vfs: 16, dot: 7, gap: 3 },
            card: { place: 'bottom:-18px;left:-34px', r: 16, py: 12, px: 18, ico: 42, gap: 12, bfs: 17.5, sfs: 13, sgap: 1 } })}
      </div>
    </div>` }
};

/* ---------- Facebook ---------- */
const PROFIL = { w: 1080, h: 1080, html: () => `
  <div style="width:1080px;height:1080px;background:#fff;display:grid;place-items:center">
    <img src="${LOGO}" style="width:700px;height:auto;display:block">
  </div>` };

/* Titelbild: alles Wichtige in der mittleren Schutzzone 1092 × 616
   (x 274–1366, y 120–736); unten rechts bleibt frei. */
const TITEL = { w: 1640, h: 856, html: () => {
  const m = MOTIVE[0];
  return `
  <div class="c" style="width:1640px;height:856px">
    ${rings(1180, 330, [200, 330, 480, 650, 840], 1640, 856)}
    <div class="col" style="left:296px;width:560px;top:150px;bottom:180px">
      ${logoHtml({ h: 40, py: 13, px: 20, r: 14 })}
      <div style="height:26px"></div>
      ${eyebrowHtml({ fs: 17, py: 9, px: 18, dot: 9 }).replace(EYEBROW, 'Karriere bei HERO')}
      <div style="height:22px"></div>
      <h1 style="font-size:58px"><span>Technik, die bewegt.</span><span class="a" style="margin-top:6px">Ein Job, der dich weiterbringt.</span></h1>
      <div style="height:24px"></div>
      ${checksHtml({ checks: ['Eigene Projekte', 'Flexible Zeiten', 'Seit 1987'] }, { fs: 21, ic: 24, ig: 9, gapX: 22, gapY: 8 })}
    </div>
    <div class="col" style="left:930px;width:420px;top:150px;height:440px">
      ${photoHtml(m, 'quer', { r: 26, outInset: '-10px 10px 10px -10px',
          chip: { place: 'top:-22px;right:-16px', r: 14, py: 11, px: 18, lfs: 12.5, vfs: 18, dot: 8, gap: 3 },
          card: { place: 'bottom:-20px;left:-40px', r: 16, py: 13, px: 20, ico: 44, gap: 13, bfs: 18.5, sfs: 14, sgap: 1 } })
        .replace(m.chip.lbl, 'Wir stellen ein').replace(m.chip.val, 'Mechatroniker (m/w/d)')}
    </div>
  </div>`; } };

/* ---------- Rendern ---------- */
const JOBS = [];
for (const m of MOTIVE) for (const [fmt, L] of Object.entries(LAYOUT)) {
  const name = { story: '9x16', post: '4x5', quer: '1200x628' }[fmt];
  JOBS.push({ file: `hero-${m.key}-${name}.png`, w: L.w, h: L.h, html: L.html(m) });
}
JOBS.push({ file: 'facebook-profilbild-1080x1080.png', w: PROFIL.w, h: PROFIL.h, html: PROFIL.html() });
JOBS.push({ file: 'facebook-titelbild-1640x856.png', w: TITEL.w, h: TITEL.h, html: TITEL.html() });

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
const probleme = [];
for (const j of JOBS) {
  await page.setViewportSize({ width: j.w, height: j.h });
  writeFileSync(TMP, `<!doctype html><html lang="de"><head><meta charset="utf-8"><style>${BASE_CSS}</style></head><body>${j.html}</body></html>`);
  await page.goto('file://' + TMP);
  await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); });
  /* Kontrolle: Bilder geladen, nichts ragt aus dem Bild, Foto groß genug */
  const check = await page.evaluate(([W, H]) => {
    const out = [];
    for (const i of document.images) if (!i.naturalWidth) out.push('Bild nicht geladen: ' + i.src);
    for (const el of document.querySelectorAll('h1,.check,.chip,.card,.cta,.eyebrow,.logo')) {
      const r = el.getBoundingClientRect();
      if (r.left < 0 || r.top < 0 || r.right > W || r.bottom > H) out.push(`ragt heraus: ${el.className || el.tagName} (${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.right)},${Math.round(r.bottom)})`);
      if (el.scrollWidth > el.clientWidth + 1) out.push('Text abgeschnitten: ' + el.className);
    }
    const p = document.querySelector('.photo');
    const ph = p ? Math.round(p.getBoundingClientRect().height) : null;
    return { out, ph };
  }, [j.w, j.h]);
  if (check.ph !== null && check.ph < 240) check.out.push('Foto zu klein: ' + check.ph + ' px hoch');
  await page.screenshot({ path: join(HERE, j.file), clip: { x: 0, y: 0, width: j.w, height: j.h } });
  console.log(`${j.file.padEnd(40)} ${j.w}×${j.h}${check.ph ? `  Foto ${check.ph} px hoch` : ''}`);
  for (const o of check.out) { console.log('   ! ' + o); probleme.push(j.file + ': ' + o); }
}
await browser.close();
rmSync(TMP, { force: true });
if (probleme.length) { console.error(`\n${probleme.length} Problem(e)`); process.exitCode = 1; } else console.log('\nalles im Rahmen');
