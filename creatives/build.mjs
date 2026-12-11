/* =====================================================================
   CREATIVE-GENERATOR · Mechatroniker (m/w/d) · Raum Sigmaringen
   ---------------------------------------------------------------------
   Rendert die Meta-Creatives aus einer Config: 3 Motive × 3 Formate.

     node creatives/build.mjs

   Stil und Farben: Fachkräfte Kompass (der-fachkraefte-kompass.com):
   Nacht #0F1B2D, Hellblau #7FA2F0, Blau #2B59C3, Schrift Plus Jakarta
   Sans ExtraBold, Kreisbahnen mit Punkt, dunkle Karte mit grünem Punkt,
   hellblauer Button.

   Aufbau (Runde 4): STELLE und VORTEILE im Fokus.
     Foto oben (läuft in Nachtblau aus, Karte „Neue Stelle“)
     → „Wir suchen dich“ + Stellentitel groß („Mechatroniker“, (m/w/d))
     → Versprechen der Variante in Hellblau
     → 4 Vorteils-Kacheln mit Icon (die erste hervorgehoben)
     → Button „Jetzt in 60 Sek. bewerben“

   Nur Vorteile aus der Stellenbeschreibung (PDF) bzw. dem Kundengespräch.
   Bewusst NICHT: flexible Arbeitszeiten (Zeiteinteilung richtet sich nach
   Kunden und Serviceeinsätzen), Gehaltszahlen, Vollzeit, unbefristet.

   ANONYM: kein Logo und kein Name des Arbeitgebers, nur Fotos von der
   Website des Arbeitgebers (bilder/). Fotos ohne Firmenschriftzug wählen.

   Formate
     story  1080 × 1920  (9:16)   Text nur zwischen y 250 und y 1650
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
  hellblau: '#7FA2F0',
  hell2:    '#9DB8F5',
  blau:     '#2B59C3',
  fakten:   '#C9D3E3',
  eyebrow:  '#A9B4C4',
  ok:       '#3DDC97'
};

const FONT = `@font-face{font-family:"Plus Jakarta Sans";font-style:normal;font-weight:400 800;font-display:block;` +
  `src:url(data:font/woff2;base64,${readFileSync(join(HERE, 'fonts', 'plus-jakarta-sans-latin-var.woff2')).toString('base64')}) format('woff2')}`;

/* ---------- Icons (Linien-Icons, 24er Raster) ---------- */
const svg = (d, w = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICON = {
  geld:     svg('<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 12h.01M18 12h.01"/>'),
  schild:   svg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>'),
  kalender: svg('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="m9 16 2 2 4-4"/>'),
  kaffee:   svg('<path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><path d="M6 2v2M10 2v2M14 2v2"/>'),
  karriere: svg('<path d="m3 17 6-6 4 4 8-8"/><path d="M17 7h4v4"/>'),
  idee:     svg('<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1V17h6v-.2c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2z"/>'),
  wechsel:  svg('<path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="m15 15 6 6"/><path d="M4 4l5 5"/>'),
  ort:      svg('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>'),
  team:     svg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>'),
  arrow:    svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 2.5)
};

/* ---------- Vorteile (Quelle: PDF bzw. Kundengespräch) ---------- */
const V = {
  verguetung: { icon: 'geld',     t: 'Leistungsgerechte Vergütung', s: 'Was du leistest, zahlt sich aus' },
  sicher:     { icon: 'schild',   t: 'Sicherer Arbeitsplatz',       s: 'Inhabergeführt seit 1987' },
  urlaub:     { icon: 'kalender', t: 'Sichere Urlaubsplanung',      s: 'Darauf kannst du dich verlassen' },
  kaffee:     { icon: 'kaffee',   t: 'Kaffee, Tee & Obst',          s: 'Kostenlos für dich' },
  projekt:    { icon: 'karriere', t: 'Bis zur Projektleitung',      s: 'Wenn du willst, Schritt für Schritt' },
  freiehand:  { icon: 'idee',     t: 'Fast freie Hand',             s: 'Eigene Ideen sind erwünscht' },
  abwechslung:{ icon: 'wechsel',  t: 'Viel Abwechslung',            s: 'Wärme, Reinigung, Aufzüge, Textil' },
  wege:       { icon: 'ort',      t: 'Kurze Wege',                  s: 'Arbeitsplatz im Raum Sigmaringen' },
  team:       { icon: 'team',     t: 'Engagiertes Team',            s: 'Moderner Arbeitsplatz' }
};

/* ---------- Motive: je Variante ein Leit-Vorteil (erste Kachel, hervorgehoben) ---------- */
const MOTIVE = [
  {
    key: 'v1-verguetung',
    fotos: ['bilder/website-schaltschrank-original.jpg'],
    pos:   { story: ['66% 30%'], post: ['66% 32%'], quer: ['70% 36%'] },
    versprechen: 'Leistung, die sich auszahlt.',
    vorteile: ['verguetung', 'sicher', 'urlaub', 'kaffee']
  },
  {
    key: 'v2-perspektive',
    fotos: ['bilder/website-automation.jpg', 'bilder/website-cnc-halle.jpg', 'bilder/website-maschine.jpg'],
    pos:   { story: ['62% 50%', '44% 46%', '40% 40%'], post: ['62% 50%', '44% 46%', '40% 40%'], quer: ['62% 50%', '44% 46%', '40% 40%'] },
    versprechen: 'Freie Hand. Echte Perspektive.',
    vorteile: ['projekt', 'freiehand', 'abwechslung', 'verguetung']
  },
  {
    key: 'v3-sicherheit',
    fotos: ['bilder/website-montage.jpg'],
    pos:   { story: ['24% 26%'], post: ['26% 24%'], quer: ['30% 22%'] },
    versprechen: 'Sicherer Job. Kurze Wege.',
    vorteile: ['sicher', 'wege', 'verguetung', 'team']
  }
];
for (const m of MOTIVE) for (const f of m.fotos) if (!existsSync(join(ROOT, f))) throw new Error('Foto fehlt: ' + f);

const STELLE = 'Mechatroniker';
const STELLE_SUB = 'für Automation, Anlagen- & Maschinenbau';
const EYEBROW = 'Wir suchen dich · Raum Sigmaringen';
const CHIP = { lbl: 'Neue Stelle', val: 'Raum Sigmaringen' };
const CTA = 'Jetzt in 60 Sek. bewerben';
const CTA_SUB = '5 kurze Fragen · ohne Lebenslauf';

/* ---------- CSS ---------- */
const BASE_CSS = `
${FONT}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:${FK.nacht}}
.c{position:relative;overflow:hidden;font-family:"Plus Jakarta Sans",sans-serif;color:#fff;background:${FK.nacht};word-spacing:.04em;-webkit-font-smoothing:antialiased}
.bahnen{position:absolute;pointer-events:none;color:rgba(127,162,240,.18)}
.visual{position:absolute;overflow:hidden;background:${FK.nacht}}
.media{position:absolute;inset:0;display:grid}
.media img{width:100%;height:100%;object-fit:cover;display:block;min-height:0;min-width:0}
.fade{position:absolute;pointer-events:none}
.text{position:absolute;display:flex;flex-direction:column}
.text>*{flex-shrink:0}
.text>.sp{flex:1 1 auto}
.eyebrow{align-self:flex-start;display:inline-flex;align-items:center;border:1.5px solid rgba(127,162,240,.40);
  background:rgba(127,162,240,.07);border-radius:999px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:${FK.fakten};white-space:nowrap}
.eyebrow i{border-radius:50%;background:${FK.ok};box-shadow:0 0 0 4px rgba(61,220,151,.18)}
h1{font-weight:800;letter-spacing:-.03em;line-height:1;white-space:nowrap}
.stsub{font-weight:600;color:${FK.fakten};white-space:nowrap;letter-spacing:-.005em}
.stsub b{color:${FK.hellblau};font-weight:800}
h2{font-weight:800;letter-spacing:-.02em;word-spacing:.06em;line-height:1.08;color:${FK.hellblau};white-space:nowrap}
.tiles{display:grid;grid-template-columns:1fr 1fr}
.tile{display:flex;align-items:center;background:rgba(127,162,240,.08);border:1.5px solid rgba(127,162,240,.28)}
.tile .ic{flex:none;display:grid;place-items:center;border-radius:50%;background:rgba(127,162,240,.16);color:${FK.hellblau}}
.tile .ic svg{display:block}
.tile b{display:block;font-weight:800;letter-spacing:-.015em;line-height:1.15;color:#fff}
.tile small{display:block;font-weight:500;line-height:1.25;color:${FK.eyebrow}}
.tile.lead{background:${FK.hellblau};border-color:${FK.hellblau};box-shadow:0 22px 50px -26px ${FK.hellblau}}
.tile.lead .ic{background:${FK.nacht};color:${FK.hellblau}}
.tile.lead b{color:${FK.nacht}}
.tile.lead small{color:#1E3358}
.cta{display:flex;align-items:center;justify-content:center;background:#fff;color:${FK.nacht};font-weight:800;letter-spacing:-.01em;
  box-shadow:0 18px 44px -18px rgba(127,162,240,.9)}
.cta svg{flex:none;display:block}
.ctasub{color:${FK.eyebrow};font-weight:500;text-align:center}
.card{position:absolute;background:rgba(11,18,32,.93);border:1.5px solid rgba(127,162,240,.42);box-shadow:0 30px 80px -24px rgba(0,0,0,.75)}
.lbl{display:flex;align-items:center;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:${FK.hell2};white-space:nowrap}
.lbl i{border-radius:50%;background:${FK.ok};box-shadow:0 0 0 5px rgba(61,220,151,.18);flex:none}
.val{font-weight:700;color:#fff;white-space:nowrap;letter-spacing:-.01em}
`;

/* Kreisbahnen wie im Kopf der Website: drei Ringe, ein Punkt auf dem mittleren Ring, ein kleiner Punkt innen */
const bahnen = (cx, cy, s, w, h) => {
  const r = [170, 270, 375].map(x => x * s);
  const a = -Math.PI / 4;
  return `<svg class="bahnen" style="left:0;top:0" width="${w}" height="${h}">
    <g fill="none" stroke="currentColor" stroke-width="${Math.max(1.5, 1.6 * s)}">${r.map(x => `<circle cx="${cx}" cy="${cy}" r="${x}"/>`).join('')}</g>
    <circle cx="${cx + r[1] * Math.cos(a)}" cy="${cy + r[1] * Math.sin(a)}" r="${9 * s}" fill="${FK.hellblau}"/>
    <circle cx="${cx - r[2] * 0.69}" cy="${cy + r[2] * 0.19}" r="${5 * s}" fill="currentColor"/></svg>`;
};

/* ---------- Bausteine ---------- */
/* Foto oder Collage (3 Fotos: links groß, rechts zwei übereinander) */
const mediaHtml = (m, fmt, gap) => {
  const pos = m.pos[fmt];
  if (m.fotos.length === 1)
    return `<div class="media"><img src="../${m.fotos[0]}" style="object-position:${pos[0]}"></div>`;
  return `<div class="media" style="grid-template-columns:1.18fr 1fr;grid-template-rows:1fr 1fr;gap:${gap}px">
      <img src="../${m.fotos[0]}" style="grid-row:1 / span 2;object-position:${pos[0]}">
      <img src="../${m.fotos[1]}" style="object-position:${pos[1]}">
      <img src="../${m.fotos[2]}" style="object-position:${pos[2]}"></div>`;
};

const chipHtml = (s) =>
  `<div class="card" style="${s.place};border-radius:${s.r}px;padding:${s.py}px ${s.px}px">
     <div class="lbl" style="font-size:${s.lfs}px;gap:${s.dot + 6}px"><i style="width:${s.dot}px;height:${s.dot}px"></i>${CHIP.lbl}</div>
     <div class="val" style="font-size:${s.vfs}px;margin-top:${s.gap}px">${CHIP.val}</div></div>`;

const eyebrowHtml = (s) =>
  `<div class="eyebrow" style="font-size:${s.fs}px;padding:${s.py}px ${s.px}px;gap:${s.dot + 10}px"><i style="width:${s.dot}px;height:${s.dot}px"></i>${EYEBROW}</div>`;
const stelleHtml = (s) =>
  `<h1 style="font-size:${s.fs}px">${STELLE}</h1>
   <div class="stsub" style="font-size:${s.sfs}px;margin-top:${s.sgap}px"><b>(m/w/d)</b> ${STELLE_SUB}</div>`;
const versprechenHtml = (m, s) => `<h2 style="font-size:${s.fs}px">${m.versprechen}</h2>`;
const tilesHtml = (m, s) =>
  `<div class="tiles" style="gap:${s.gap}px">${m.vorteile.map((k, i) => {
    const v = V[k];
    return `<div class="tile${i === 0 ? ' lead' : ''}" style="border-radius:${s.r}px;padding:${s.py}px ${s.px}px;gap:${s.ig}px">
      <span class="ic" style="width:${s.ic}px;height:${s.ic}px"><span style="width:${s.ic * .5}px;height:${s.ic * .5}px;display:block">${ICON[v.icon]}</span></span>
      <span><b style="font-size:${s.tfs}px">${v.t}</b>${s.sfs ? `<small style="font-size:${s.sfs}px;margin-top:${s.sgap}px">${v.s}</small>` : ''}</span></div>`;
  }).join('')}</div>`;
const ctaHtml = (s) =>
  `<div class="cta" style="height:${s.h}px;border-radius:${s.r}px;font-size:${s.fs}px;gap:${s.gap}px;${s.style || ''}">${CTA}<span style="width:${s.ic}px;height:${s.ic}px;display:block">${ICON.arrow}</span></div>
   <div class="ctasub" style="font-size:${s.sfs}px;margin-top:${s.sgap}px;${s.subStyle || ''}">${CTA_SUB}</div>`;

/* ---------- Layouts ---------- */
const LAYOUT = {
  story: { w: 1080, h: 1920, html: (m) => `
    <div class="c" style="width:1080px;height:1920px">
      ${bahnen(990, 1250, 1.75, 1080, 1920)}
      <div class="visual" style="left:0;top:0;width:1080px;height:790px">
        ${mediaHtml(m, 'story', 10)}
        <div class="fade" style="left:0;right:0;bottom:0;height:330px;background:linear-gradient(to bottom,rgba(15,27,45,0),rgba(15,27,45,.85) 72%,${FK.nacht})"></div>
        ${chipHtml({ place: 'right:84px;top:290px', r: 20, py: 20, px: 28, lfs: 18, vfs: 30, dot: 11, gap: 7 })}
      </div>
      <div class="text" style="left:84px;right:84px;top:716px;bottom:270px">
        ${eyebrowHtml({ fs: 23, py: 13, px: 24, dot: 10 })}
        <div style="height:28px"></div>
        ${stelleHtml({ fs: 124, sfs: 31, sgap: 14 })}
        <div style="height:40px"></div>
        ${versprechenHtml(m, { fs: 58 })}
        <div style="height:34px"></div>
        ${tilesHtml(m, { gap: 18, r: 24, py: 26, px: 22, ic: 66, ig: 18, tfs: 29, sfs: 21, sgap: 6 })}
        <div class="sp" style="min-height:36px"></div>
        ${ctaHtml({ h: 104, r: 20, fs: 37, gap: 14, ic: 34, sfs: 23, sgap: 14 })}
      </div>
    </div>` },

  post: { w: 1080, h: 1350, html: (m) => `
    <div class="c" style="width:1080px;height:1350px">
      ${bahnen(1010, 900, 1.3, 1080, 1350)}
      <div class="visual" style="left:0;top:0;width:1080px;height:560px">
        ${mediaHtml(m, 'post', 8)}
        <div class="fade" style="left:0;right:0;bottom:0;height:230px;background:linear-gradient(to bottom,rgba(15,27,45,0),rgba(15,27,45,.85) 72%,${FK.nacht})"></div>
        ${chipHtml({ place: 'right:64px;top:52px', r: 17, py: 16, px: 23, lfs: 15, vfs: 24, dot: 9, gap: 5 })}
      </div>
      <div class="text" style="left:64px;right:64px;top:494px;bottom:50px">
        ${eyebrowHtml({ fs: 18, py: 10, px: 19, dot: 8 })}
        <div style="height:20px"></div>
        ${stelleHtml({ fs: 106, sfs: 26, sgap: 10 })}
        <div style="height:28px"></div>
        ${versprechenHtml(m, { fs: 47 })}
        <div style="height:24px"></div>
        ${tilesHtml(m, { gap: 16, r: 20, py: 22, px: 20, ic: 58, ig: 16, tfs: 25.5, sfs: 18, sgap: 4 })}
        <div class="sp" style="min-height:24px"></div>
        ${ctaHtml({ h: 84, r: 17, fs: 30, gap: 12, ic: 28, sfs: 18, sgap: 10 })}
      </div>
    </div>` },

  quer: { w: 1200, h: 628, html: (m) => `
    <div class="c" style="width:1200px;height:628px">
      ${bahnen(120, 640, 0.95, 1200, 628)}
      <div class="visual" style="left:640px;top:0;width:560px;height:628px">
        ${mediaHtml(m, 'quer', 6)}
        <div class="fade" style="left:0;top:0;bottom:0;width:140px;background:linear-gradient(to right,${FK.nacht},rgba(15,27,45,0))"></div>
        ${chipHtml({ place: 'right:28px;bottom:30px', r: 13, py: 11, px: 16, lfs: 10.5, vfs: 16, dot: 7, gap: 3 })}
      </div>
      <div class="text" style="left:48px;width:580px;top:36px;bottom:34px">
        ${eyebrowHtml({ fs: 12.5, py: 7, px: 13, dot: 6 })}
        <div class="sp"></div>
        ${stelleHtml({ fs: 70, sfs: 17, sgap: 6 })}
        <div style="height:16px"></div>
        ${versprechenHtml(m, { fs: 29 })}
        <div style="height:16px"></div>
        ${tilesHtml(m, { gap: 9, r: 12, py: 10, px: 11, ic: 34, ig: 10, tfs: 14.5, sfs: 0 })}
        <div class="sp"></div>
        ${ctaHtml({ h: 52, r: 13, fs: 18, gap: 10, ic: 17, sfs: 12.5, sgap: 7, style: 'align-self:flex-start;padding:0 26px', subStyle: 'text-align:left' })}
      </div>
    </div>` }
};

/* ---------- Rendern ---------- */
const JOBS = [];
for (const m of MOTIVE) for (const [fmt, L] of Object.entries(LAYOUT)) {
  const name = { story: '9x16', post: '4x5', quer: '1200x628' }[fmt];
  JOBS.push({ file: `creative-${m.key}-${name}.png`, fmt, w: L.w, h: L.h, html: L.html(m) });
}

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
const probleme = [];
for (const j of JOBS) {
  await page.setViewportSize({ width: j.w, height: j.h });
  writeFileSync(TMP, `<!doctype html><html lang="de"><head><meta charset="utf-8"><style>${BASE_CSS}</style></head><body>${j.html}</body></html>`);
  await page.goto('file://' + TMP);
  await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); });
  /* Kontrolle: Bilder und Schrift geladen, nichts ragt heraus oder wird abgeschnitten,
     Story-Text nur im sicheren Bereich, Karte auf dem Foto berührt den Text nicht */
  const check = await page.evaluate(([W, H, story]) => {
    const out = [];
    for (const i of document.images) if (!i.naturalWidth) out.push('Bild nicht geladen: ' + i.src);
    if (!document.fonts.check('800 40px "Plus Jakarta Sans"')) out.push('Schrift nicht geladen');
    const box = el => el.getBoundingClientRect();
    const name = el => el.className || el.tagName;
    const textCol = document.querySelector('.text');
    for (const el of document.querySelectorAll('h1,h2,.stsub,.tile,.tile b,.tile small,.card,.cta,.ctasub,.eyebrow')) {
      const r = box(el);
      if (r.left < 0 || r.top < 0 || r.right > W || r.bottom > H) out.push(`ragt heraus: ${name(el)} (${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.right)},${Math.round(r.bottom)})`);
      if (el.scrollWidth > el.clientWidth + 1 || (el.classList.contains('tile') && el.scrollHeight > el.clientHeight + 1)) out.push('Text abgeschnitten: ' + name(el) + ' „' + el.textContent.trim().slice(0, 30) + '“');
      if (story && (r.top < 250 || r.bottom > 1650)) out.push(`außerhalb Story-Bereich: ${name(el)} (${Math.round(r.top)}–${Math.round(r.bottom)})`);
      if (textCol.contains(el) && r.right > box(textCol).right + 1) out.push('breiter als die Textspalte: ' + name(el));
    }
    const card = box(document.querySelector('.card'));
    for (const el of textCol.children) {
      const b = box(el); if (!b.height) continue;
      if (!(card.bottom <= b.top || card.right <= b.left || card.left >= b.right || card.top >= b.bottom)) out.push('Karte überlappt ' + name(el));
    }
    const tiles = [...document.querySelectorAll('.tile b')].map(b => Math.round(box(b).height / parseFloat(getComputedStyle(b).fontSize) / 1.15));
    return { out, end: Math.round(box(document.querySelector('.ctasub')).bottom), zeilen: tiles.join('/') };
  }, [j.w, j.h, j.fmt === 'story']);
  await page.screenshot({ path: join(HERE, j.file), clip: { x: 0, y: 0, width: j.w, height: j.h } });
  console.log(`${j.file.padEnd(38)} ${j.w}×${j.h}  Textende y=${check.end}  Kachel-Zeilen ${check.zeilen}`);
  for (const o of check.out) { console.log('   ! ' + o); probleme.push(j.file + ': ' + o); }
}
await browser.close();
rmSync(TMP, { force: true });
if (probleme.length) { console.error(`\n${probleme.length} Problem(e)`); process.exitCode = 1; } else console.log('\nalles im Rahmen');
