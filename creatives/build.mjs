/* =====================================================================
   CREATIVE-GENERATOR · Mechatroniker (m/w/d) · Raum Sigmaringen
   ---------------------------------------------------------------------
   Rendert die Meta-Creatives aus einer Config: 3 Motive × 3 Formate.

     node creatives/build.mjs

   Stil und Farben: Fachkräfte Kompass (der-fachkraefte-kompass.com):
   Nacht #0F1B2D, Hellblau #7FA2F0, Blau #2B59C3, Schrift Plus Jakarta
   Sans ExtraBold, Kreisbahnen mit Punkt, Frage + Antwort in der
   Überschrift, Foto mit versetztem Rahmen, dunkle „Treffer“-Karte,
   weiße Karte, Häkchen-Zeile, hellblauer Button.

   ANONYM: kein Logo und kein Name des Arbeitgebers, nur Fotos von der
   Website des Arbeitgebers (bilder/). Fotos ohne Firmenschriftzug wählen.

   Formate
     story  1080 × 1920  (9:16)   oben 250 px / unten 270 px ohne Text
                                  (Story-Einblendungen von Meta)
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

/* ---------- Fachkräfte Kompass (Werte aus assets/marke.css der Website) ---------- */
const FK = {
  nacht:    '#0F1B2D',
  nacht2:   '#0B1220',
  flaeche:  '#121B2C',
  hellblau: '#7FA2F0',
  hell2:    '#9DB8F5',
  blau:     '#2B59C3',
  text:     '#0F1B2D',
  text2:    '#4A5568',
  fakten:   '#C9D3E3',
  eyebrow:  '#A9B4C4',
  ok:       '#3DDC97'
};

const FONT = `@font-face{font-family:"Plus Jakarta Sans";font-style:normal;font-weight:400 800;font-display:block;` +
  `src:url(data:font/woff2;base64,${readFileSync(join(HERE, 'fonts', 'plus-jakarta-sans-latin-var.woff2')).toString('base64')}) format('woff2')}`;

/* ---------- Icons ---------- */
const ICON = {
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="m7.8 12.3 2.8 2.8 5.6-5.8"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  timer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V10M9.5 2.8h5M12 2.8V6M18.4 7.1l1.4-1.4"/></svg>'
};

/* ---------- Motive ----------
   Jede Variante hat einen eigenen Grund, sich zu bewerben (Frage = Schmerz
   im jetzigen Job, Antwort = Benefit aus der Stellenbeschreibung). */
const MOTIVE = [
  {
    key: 'v1-projekte',
    foto: 'bilder/website-schaltschrank-original.jpg',
    pos:  { story: '72% 40%', post: '70% 38%', quer: '68% 40%' },
    frage: 'Zu schade für reine Fehlersuche?',
    antwort: 'Hier programmierst und startest du ganze Anlagen.',
    checks: ['Eigene Projekte', 'Fast freie Hand', 'Bis zur Projektleitung'],
    chip: { lbl: 'Dein nächstes Projekt', val: 'Sondermaschine · SPS · EPLAN' }
  },
  {
    key: 'v2-zeit',
    foto: 'bilder/website-cnc-halle.jpg',
    pos:  { story: '43% 45%', post: '42% 45%', quer: '42% 45%' },
    frage: 'Urlaub wird ständig verschoben?',
    antwort: 'Hier steht dein Urlaub fest.',
    checks: ['Flexible Arbeitszeiten', 'Fest planbarer Urlaub', 'Kaffee & Obst gratis'],
    chip: { lbl: 'Neuer Treffer', val: 'Mechatroniker · Raum Sigmaringen' }
  },
  {
    key: 'v3-leistung',
    foto: 'bilder/website-montage.jpg',
    pos:  { story: '30% 22%', post: '30% 22%', quer: '34% 20%' },
    frage: 'Mehr leisten, gleich verdienen?',
    antwort: 'Hier wird Leistung bezahlt.',
    checks: ['Leistungsgerechte Vergütung', 'Sicherer Arbeitsplatz', 'Moderner Arbeitsplatz'],
    chip: { lbl: 'Seit 1987', val: 'Inhabergeführt & zukunftsorientiert' }
  }
];
for (const m of MOTIVE) if (!existsSync(join(ROOT, m.foto))) throw new Error('Foto fehlt: ' + m.foto);

const KARTE = { titel: 'In 60 Sekunden beworben', text: '5 kurze Fragen · ohne Lebenslauf' };
const EYEBROW = 'Mechatroniker (m/w/d) · Raum Sigmaringen';
const CTA = 'Jetzt in 60 Sek. bewerben';

/* ---------- CSS ---------- */
const BASE_CSS = `
${FONT}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:${FK.nacht}}
.c{position:relative;overflow:hidden;font-family:"Plus Jakarta Sans",sans-serif;color:#fff;background:${FK.nacht};word-spacing:.04em;-webkit-font-smoothing:antialiased}
.bahnen{position:absolute;pointer-events:none;color:rgba(127,162,240,.22)}
.col{position:absolute;display:flex;flex-direction:column}
.eyebrow{align-self:flex-start;display:inline-flex;align-items:center;border:1.5px solid rgba(127,162,240,.40);
  background:rgba(127,162,240,.07);border-radius:999px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:${FK.fakten};white-space:nowrap}
.eyebrow i{border-radius:50%;background:${FK.hellblau}}
h1{font-weight:800;letter-spacing:-.025em;word-spacing:.08em;line-height:1.02;text-wrap:balance}
h1 span{display:block}
h1 .hl{color:${FK.hellblau}}
.fakten{display:flex;flex-wrap:wrap}
.fakt{display:flex;align-items:center;font-weight:500;color:${FK.fakten};white-space:nowrap}
.fakt svg{color:${FK.hellblau};flex:none}
.photo{position:relative;flex:1 1 auto;min-height:0}
.photo .out{position:absolute;border:1.5px solid rgba(127,162,240,.38)}
.photo .img{position:absolute;inset:0;overflow:hidden;border:1.5px solid rgba(127,162,240,.30);background:${FK.flaeche}}
.photo .img img{width:100%;height:100%;object-fit:cover;display:block}
.treffer{position:absolute;background:rgba(15,27,45,.94);border:1.5px solid rgba(127,162,240,.40);box-shadow:0 30px 70px -30px rgba(0,0,0,.7)}
.treffer .lbl{display:flex;align-items:center;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:${FK.hell2};white-space:nowrap}
.treffer .lbl i{border-radius:50%;background:${FK.ok};box-shadow:0 0 0 5px rgba(61,220,151,.18);flex:none}
.treffer .val{font-weight:700;color:#fff;white-space:nowrap;letter-spacing:-.01em}
.karte{position:absolute;display:flex;align-items:center;background:#fff;color:${FK.text};box-shadow:0 30px 70px -24px rgba(0,0,0,.65)}
.karte .ico{flex:none;display:grid;place-items:center;background:${FK.blau};color:#fff}
.karte b{display:block;font-weight:700;white-space:nowrap;letter-spacing:-.015em}
.karte small{display:block;color:${FK.text2};font-weight:500;white-space:nowrap}
.cta{display:flex;align-items:center;justify-content:center;background:${FK.hellblau};color:${FK.nacht};font-weight:700;letter-spacing:-.01em;
  box-shadow:0 18px 40px -18px ${FK.hellblau}}
.cta svg{flex:none}
`;

/* Kreisbahnen wie im Kopf der Website: drei Ringe, ein Punkt auf dem äußeren Ring, ein kleiner Punkt innen */
const bahnen = (cx, cy, s, w, h) => {
  const r = [170, 270, 375].map(x => x * s);
  const a = -Math.PI / 4;
  return `<svg class="bahnen" style="left:0;top:0" width="${w}" height="${h}">
    <g fill="none" stroke="currentColor" stroke-width="${Math.max(1.5, 1.6 * s)}">${r.map(x => `<circle cx="${cx}" cy="${cy}" r="${x}"/>`).join('')}</g>
    <circle cx="${cx + r[1] * Math.cos(a) * 1.0}" cy="${cy + r[1] * Math.sin(a)}" r="${9 * s}" fill="${FK.hellblau}"/>
    <circle cx="${cx - r[2] * 0.69}" cy="${cy + r[2] * 0.19}" r="${5 * s}" fill="currentColor"/></svg>`;
};

const faktenHtml = (m, s) =>
  `<div class="fakten" style="gap:${s.gapY}px ${s.gapX}px">${m.checks.map(t =>
    `<div class="fakt" style="font-size:${s.fs}px;gap:${s.ig}px"><span style="width:${s.ic}px;height:${s.ic}px;display:block">${ICON.check}</span>${t}</div>`).join('')}</div>`;

const trefferHtml = (m, s) =>
  `<div class="treffer" style="${s.place};border-radius:${s.r}px;padding:${s.py}px ${s.px}px">
     <div class="lbl" style="font-size:${s.lfs}px;gap:${s.dot + 6}px"><i style="width:${s.dot}px;height:${s.dot}px"></i>${m.chip.lbl}</div>
     <div class="val" style="font-size:${s.vfs}px;margin-top:${s.gap}px">${m.chip.val}</div></div>`;

const karteHtml = (s) =>
  `<div class="karte" style="${s.place};border-radius:${s.r}px;padding:${s.py}px ${s.px}px ${s.py}px ${s.py}px;gap:${s.gap}px">
     <div class="ico" style="width:${s.ico}px;height:${s.ico}px;border-radius:${Math.round(s.ico * .28)}px"><span style="width:${s.ico * .5}px;height:${s.ico * .5}px;display:block">${ICON.timer}</span></div>
     <div><b style="font-size:${s.bfs}px">${KARTE.titel}</b><small style="font-size:${s.sfs}px;margin-top:${s.sgap}px">${KARTE.text}</small></div></div>`;

/* Rahmen um das Foto: nach rechts unten versetzt (wie auf der Website) */
const photoHtml = (m, fmt, s) =>
  `<div class="photo">
     <div class="out" style="inset:${s.off}px ${-s.off}px ${-s.off}px ${s.off}px;border-radius:${s.r + 4}px"></div>
     <div class="img" style="border-radius:${s.r}px"><img src="../${m.foto}" style="object-position:${m.pos[fmt]}"></div>
     ${trefferHtml(m, s.chip)}
     ${karteHtml(s.card)}
   </div>`;

const eyebrowHtml = (s) =>
  `<div class="eyebrow" style="font-size:${s.fs}px;padding:${s.py}px ${s.px}px;gap:${s.dot + 8}px"><i style="width:${s.dot}px;height:${s.dot}px"></i>${EYEBROW}</div>`;
const h1Html = (m, s) =>
  `<h1 style="font-size:${s.fs}px"><span>${m.frage}</span><span class="hl" style="margin-top:${s.gap}px">${m.antwort}</span></h1>`;
const ctaHtml = (s) =>
  `<div class="cta" style="height:${s.h}px;border-radius:${s.r}px;font-size:${s.fs}px;gap:${s.gap}px;${s.style || ''}">${CTA}<span style="width:${s.ic}px;height:${s.ic}px;display:block">${ICON.arrow}</span></div>`;

/* ---------- Layouts ---------- */
const LAYOUT = {
  story: { w: 1080, h: 1920, html: (m) => `
    <div class="c" style="width:1080px;height:1920px">
      ${bahnen(980, 1180, 1.9, 1080, 1920)}
      <div class="col" style="left:84px;right:84px;top:250px;bottom:270px">
        ${eyebrowHtml({ fs: 25, py: 14, px: 26, dot: 11 })}
        <div style="height:40px"></div>
        ${h1Html(m, { fs: 94, gap: 10 })}
        <div style="height:38px"></div>
        ${faktenHtml(m, { fs: 31, ic: 36, ig: 12, gapX: 30, gapY: 14 })}
        <div style="height:70px"></div>
        ${photoHtml(m, 'story', { r: 30, off: 22,
            chip: { place: 'top:-36px;right:-26px', r: 18, py: 17, px: 24, lfs: 18, vfs: 27, dot: 11, gap: 6 },
            card: { place: 'bottom:-34px;left:-26px', r: 20, py: 18, px: 30, ico: 66, gap: 20, bfs: 28, sfs: 21, sgap: 3 } })}
        <div style="height:68px"></div>
        ${ctaHtml({ h: 98, r: 18, fs: 34, gap: 14, ic: 32 })}
      </div>
    </div>` },

  post: { w: 1080, h: 1350, html: (m) => `
    <div class="c" style="width:1080px;height:1350px">
      ${bahnen(1000, 860, 1.5, 1080, 1350)}
      <div class="col" style="left:68px;right:68px;top:66px;bottom:62px">
        ${eyebrowHtml({ fs: 21, py: 11, px: 22, dot: 10 })}
        <div style="height:30px"></div>
        ${h1Html(m, { fs: 80, gap: 8 })}
        <div style="height:28px"></div>
        ${faktenHtml(m, { fs: 27, ic: 31, ig: 11, gapX: 26, gapY: 12 })}
        <div style="height:56px"></div>
        ${photoHtml(m, 'post', { r: 26, off: 18,
            chip: { place: 'top:-30px;right:-22px', r: 16, py: 14, px: 22, lfs: 16, vfs: 23, dot: 10, gap: 5 },
            card: { place: 'bottom:-28px;left:-22px', r: 18, py: 16, px: 26, ico: 58, gap: 18, bfs: 25, sfs: 18.5, sgap: 2 } })}
        <div style="height:58px"></div>
        ${ctaHtml({ h: 84, r: 16, fs: 30, gap: 12, ic: 28 })}
      </div>
    </div>` },

  quer: { w: 1200, h: 628, html: (m) => `
    <div class="c" style="width:1200px;height:628px">
      ${bahnen(980, 330, 1.05, 1200, 628)}
      <div class="col" style="left:54px;width:612px;top:46px;bottom:46px">
        ${eyebrowHtml({ fs: 14, py: 8, px: 15, dot: 7 })}
        <div style="flex:1 1 auto"></div>
        ${h1Html(m, { fs: 49, gap: 4 })}
        <div style="height:20px"></div>
        ${faktenHtml(m, { fs: 18, ic: 21, ig: 8, gapX: 18, gapY: 8 })}
        <div style="flex:1 1 auto"></div>
        ${ctaHtml({ h: 58, r: 14, fs: 19.5, gap: 10, ic: 19, style: 'align-self:flex-start;padding:0 30px' })}
      </div>
      <div class="col" style="left:730px;right:62px;top:54px;bottom:62px">
        ${photoHtml(m, 'quer', { r: 22, off: 14,
            chip: { place: 'top:-22px;right:-20px', r: 13, py: 10, px: 16, lfs: 11, vfs: 15.5, dot: 7, gap: 3 },
            card: { place: 'bottom:-20px;left:-38px', r: 14, py: 12, px: 18, ico: 42, gap: 12, bfs: 16.5, sfs: 12.5, sgap: 1 } })}
      </div>
    </div>` }
};

/* ---------- Rendern ---------- */
const JOBS = [];
for (const m of MOTIVE) for (const [fmt, L] of Object.entries(LAYOUT)) {
  const name = { story: '9x16', post: '4x5', quer: '1200x628' }[fmt];
  JOBS.push({ file: `creative-${m.key}-${name}.png`, w: L.w, h: L.h, html: L.html(m) });
}

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
const probleme = [];
for (const j of JOBS) {
  await page.setViewportSize({ width: j.w, height: j.h });
  writeFileSync(TMP, `<!doctype html><html lang="de"><head><meta charset="utf-8"><style>${BASE_CSS}</style></head><body>${j.html}</body></html>`);
  await page.goto('file://' + TMP);
  await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); });
  /* Kontrolle: Bilder geladen, Schrift geladen, nichts ragt heraus, Foto groß genug */
  const check = await page.evaluate(([W, H]) => {
    const out = [];
    for (const i of document.images) if (!i.naturalWidth) out.push('Bild nicht geladen: ' + i.src);
    if (!document.fonts.check('800 40px "Plus Jakarta Sans"')) out.push('Schrift nicht geladen');
    for (const el of document.querySelectorAll('h1,.fakt,.treffer,.karte,.cta,.eyebrow')) {
      const r = el.getBoundingClientRect();
      if (r.left < 0 || r.top < 0 || r.right > W || r.bottom > H) out.push(`ragt heraus: ${el.className || el.tagName} (${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.right)},${Math.round(r.bottom)})`);
      if (el.scrollWidth > el.clientWidth + 1) out.push('Text abgeschnitten: ' + el.className);
    }
    const p = document.querySelector('.photo');
    return { out, ph: p ? Math.round(p.getBoundingClientRect().height) : null };
  }, [j.w, j.h]);
  if (check.ph !== null && check.ph < 240) check.out.push('Foto zu klein: ' + check.ph + ' px hoch');
  await page.screenshot({ path: join(HERE, j.file), clip: { x: 0, y: 0, width: j.w, height: j.h } });
  console.log(`${j.file.padEnd(36)} ${j.w}×${j.h}  Foto ${check.ph} px hoch`);
  for (const o of check.out) { console.log('   ! ' + o); probleme.push(j.file + ': ' + o); }
}
await browser.close();
rmSync(TMP, { force: true });
if (probleme.length) { console.error(`\n${probleme.length} Problem(e)`); process.exitCode = 1; } else console.log('\nalles im Rahmen');
