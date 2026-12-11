/* =====================================================================
   CREATIVE-GENERATOR · Mechatroniker (m/w/d) · Raum Sigmaringen
   ---------------------------------------------------------------------
   Rendert die Meta-Creatives aus einer Config: 3 Motive × 3 Formate.

     node creatives/build.mjs

   Stil und Farben: Fachkräfte Kompass (der-fachkraefte-kompass.com):
   Nacht #0F1B2D, Hellblau #7FA2F0, Blau #2B59C3, Schrift Plus Jakarta
   Sans ExtraBold, Kreisbahnen mit Punkt, Frage + Antwort in der
   Überschrift, dunkle Karten mit grünem Punkt, hellblauer Button.

   Aufbau: Bild zuerst. Das Foto (bzw. die Bildcollage) nimmt rund die
   Hälfte der Fläche ein und läuft unten in Nachtblau aus, darauf liegt
   je Motiv ein eigenes Element (Code-Karte, Treffer-Karte, Projektverlauf).
   Darunter Überschrift, drei Fakten und der Button.

   Inhalte aus dem Kundengespräch: Muss schon selbst SPS programmiert
   haben, ganzer Projektverlauf vom Angebot bis zum Serviceeinsatz,
   Maschinen aus Wärme, Reinigung, Aufzüge, Textil, Fantasie erwünscht.
   Bewusst NICHT beworben: flexible Arbeitszeiten (Zeiteinteilung richtet
   sich nach Kunden und Serviceeinsätzen).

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
  flaeche:  '#121B2C',
  hellblau: '#7FA2F0',
  hell2:    '#9DB8F5',
  blau:     '#2B59C3',
  fakten:   '#C9D3E3',
  eyebrow:  '#A9B4C4',
  ok:       '#3DDC97'
};

const FONT = `@font-face{font-family:"Plus Jakarta Sans";font-style:normal;font-weight:400 800;font-display:block;` +
  `src:url(data:font/woff2;base64,${readFileSync(join(HERE, 'fonts', 'plus-jakarta-sans-latin-var.woff2')).toString('base64')}) format('woff2')}`;
/* Code-Karte: JetBrains Mono (lokal installiert, wird nur beim Rendern gebraucht) */
const MONO = '"JetBrains Mono","DejaVu Sans Mono",monospace';

/* ---------- Icons ---------- */
const ICON = {
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="m7.8 12.3 2.8 2.8 5.6-5.8"/></svg>',
  tick:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 12.5 4 4 8-9"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
};

/* ---------- Motive ----------
   Jede Variante hat einen eigenen Grund, sich zu bewerben. */
const MOTIVE = [
  {
    key: 'v1-programmiert',
    /* Filter + Stolz: nur wer schon selbst programmiert hat, fühlt sich angesprochen */
    fotos: ['bilder/website-schaltschrank-original.jpg'],
    pos:   { story: ['66% 30%'], post: ['66% 34%'], quer: ['70% 36%'] },
    frage: 'Schon selbst SPS programmiert?',
    antwort: 'Dann bau bei uns ganze Anlagen.',
    fakten: { art: 'checks', items: ['Eigene Programme', 'Fantasie erwünscht', 'Bis zur Projektleitung'] },
    overlay: 'code'
  },
  {
    key: 'v2-abwechslung',
    /* Abwechslung: konkrete Bereiche aus dem Kundengespräch */
    fotos: ['bilder/website-automation.jpg', 'bilder/website-cnc-halle.jpg', 'bilder/website-maschine.jpg'],
    pos:   { story: ['62% 50%', '44% 46%', '40% 40%'], post: ['62% 50%', '44% 46%', '40% 40%'], quer: ['62% 50%', '44% 46%', '40% 40%'] },
    frage: 'Heute Aufzug.',
    antwort: 'Morgen Textilmaschine.',
    fakten: { art: 'tags', items: ['Wärme', 'Reinigung', 'Aufzüge', 'Textil'] },
    overlay: 'treffer',
    chip: { lbl: 'Viel Abwechslung', val: 'Keine Anlage wie die andere' }
  },
  {
    key: 'v3-ganze-anlage',
    /* Ganzer Projektverlauf statt Teilaufgabe */
    fotos: ['bilder/website-montage.jpg'],
    pos:   { story: ['24% 30%'], post: ['26% 26%'], quer: ['30% 22%'] },
    frage: 'Immer nur ein kleines Stück?',
    antwort: 'Hier machst du die ganze Anlage.',
    fakten: { art: 'checks', items: ['Fast freie Hand', 'Leistungsgerechte Vergütung', 'Seit 1987 inhabergeführt'] },
    overlay: 'verlauf'
  }
];
for (const m of MOTIVE) for (const f of m.fotos) if (!existsSync(join(ROOT, f))) throw new Error('Foto fehlt: ' + f);

const EYEBROW = 'Mechatroniker (m/w/d) · Raum Sigmaringen';
const CTA = 'Jetzt in 60 Sek. bewerben';
const CTA_SUB = '5 kurze Fragen · ohne Lebenslauf';

/* Code-Karte (Variante 1): Strukturierter Text, wie ihn SPS-Programmierer kennen */
const CODE = [
  ['<k>IF</k> selbst_programmiert <k>THEN</k>'],
  ['    bewerben <o>:=</o> <k>TRUE</k>;'],
  ['<k>END_IF</k>;']
];
/* Projektverlauf (Variante 3): Schritte aus dem Kundengespräch */
const VERLAUF = [
  ['Angebot', 'done'], ['Elektroplan', 'done'], ['Schaltschrank', 'done'],
  ['Programmierung', 'now'], ['Inbetriebnahme', 'next'], ['Service', 'next']
];

/* ---------- CSS ---------- */
const BASE_CSS = `
${FONT}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:${FK.nacht}}
.c{position:relative;overflow:hidden;font-family:"Plus Jakarta Sans",sans-serif;color:#fff;background:${FK.nacht};word-spacing:.04em;-webkit-font-smoothing:antialiased}
.bahnen{position:absolute;pointer-events:none;color:rgba(127,162,240,.20)}
.visual{position:absolute;overflow:hidden;background:${FK.nacht}}
.media{position:absolute;inset:0;display:grid}
.media img{width:100%;height:100%;object-fit:cover;display:block;min-height:0;min-width:0}
.fade{position:absolute;pointer-events:none}
.text{position:absolute;display:flex;flex-direction:column}
.text>*{flex-shrink:0}
.text>.sp{flex:1 1 auto}
.eyebrow{align-self:flex-start;display:inline-flex;align-items:center;border:1.5px solid rgba(127,162,240,.40);
  background:rgba(127,162,240,.07);border-radius:999px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:${FK.fakten};white-space:nowrap}
.eyebrow i{border-radius:50%;background:${FK.hellblau}}
h1{font-weight:800;letter-spacing:-.025em;word-spacing:.08em;line-height:1.02;text-wrap:balance}
h1 span{display:block}
h1 .hl{color:${FK.hellblau}}
.fakten{display:flex;flex-wrap:wrap}
.fakt{display:flex;align-items:center;font-weight:500;color:${FK.fakten};white-space:nowrap}
.fakt svg{color:${FK.hellblau};flex:none}
.tag{display:inline-flex;align-items:center;border-radius:999px;background:rgba(127,162,240,.13);border:1.5px solid rgba(127,162,240,.45);
  color:#fff;font-weight:700;white-space:nowrap;letter-spacing:-.005em}
.cta{display:flex;align-items:center;justify-content:center;background:${FK.hellblau};color:${FK.nacht};font-weight:700;letter-spacing:-.01em;
  box-shadow:0 18px 40px -18px ${FK.hellblau}}
.cta svg{flex:none}
.ctasub{color:${FK.eyebrow};font-weight:500;text-align:center}
.card{position:absolute;background:rgba(11,18,32,.93);border:1.5px solid rgba(127,162,240,.42);box-shadow:0 30px 80px -24px rgba(0,0,0,.75)}
.lbl{display:flex;align-items:center;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:${FK.hell2};white-space:nowrap}
.lbl i{border-radius:50%;background:${FK.ok};box-shadow:0 0 0 5px rgba(61,220,151,.18);flex:none}
.val{font-weight:700;color:#fff;white-space:nowrap;letter-spacing:-.01em}
.code pre{font-family:${MONO};font-weight:600;color:#fff;white-space:pre;line-height:1.55}
.code pre .n{color:rgba(169,180,196,.55);display:inline-block}
.code k{color:${FK.hellblau}}
.code o{color:${FK.fakten}}
.step{display:flex;align-items:center;position:relative;white-space:nowrap;font-weight:600;color:${FK.fakten}}
.step .dot{flex:none;display:grid;place-items:center;border-radius:50%;position:relative;z-index:1}
.step.done .dot{background:${FK.hellblau};color:${FK.nacht}}
.step.now .dot{background:${FK.ok};box-shadow:0 0 0 6px rgba(61,220,151,.22)}
.step.next .dot{border:2px solid rgba(169,180,196,.55);background:${FK.nacht2}}
.step.now{color:#fff;font-weight:800}
.step.next{color:${FK.eyebrow};font-weight:500}
.step .now-tag{margin-left:auto;border-radius:999px;background:rgba(61,220,151,.16);color:${FK.ok};font-weight:700;letter-spacing:.06em;text-transform:uppercase}
.verlauf .line{position:absolute;background:rgba(127,162,240,.35)}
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

const codeHtml = (s) =>
  `<div class="card code" style="${s.place};border-radius:${s.r}px;padding:${s.py}px ${s.px}px">
     <div class="lbl" style="font-size:${s.lfs}px;gap:${s.dot + 6}px;margin-bottom:${s.gap}px"><i style="width:${s.dot}px;height:${s.dot}px"></i>SPS-Check</div>
     <pre style="font-size:${s.fs}px">${CODE.map((l, i) => `<span class="n" style="width:${s.fs * 1.6}px">${i + 1}</span>${l[0]}`).join('\n')}</pre></div>`;

const trefferHtml = (m, s) =>
  `<div class="card" style="${s.place};border-radius:${s.r}px;padding:${s.py}px ${s.px}px">
     <div class="lbl" style="font-size:${s.lfs}px;gap:${s.dot + 6}px"><i style="width:${s.dot}px;height:${s.dot}px"></i>${m.chip.lbl}</div>
     <div class="val" style="font-size:${s.vfs}px;margin-top:${s.gap}px">${m.chip.val}</div></div>`;

const verlaufHtml = (s) => {
  const lineX = s.px + s.dot / 2 - 1;
  return `<div class="card verlauf" style="${s.place};border-radius:${s.r}px;padding:${s.py}px ${s.px}px;width:${s.w}px">
     <div class="lbl" style="font-size:${s.lfs}px;gap:${s.ldot + 6}px;margin-bottom:${s.gap}px"><i style="width:${s.ldot}px;height:${s.ldot}px"></i>Dein Projekt</div>
     <div style="position:relative">
       <div class="line" style="left:${lineX - s.px}px;width:2px;top:${s.row / 2}px;bottom:${s.row / 2}px"></div>
       ${VERLAUF.map(([t, st]) => `<div class="step ${st}" style="height:${s.row}px;font-size:${s.fs}px;gap:${s.ig}px">
          <span class="dot" style="width:${s.dot}px;height:${s.dot}px">${st === 'done' ? `<span style="width:${s.dot * .72}px;height:${s.dot * .72}px;display:block">${ICON.tick}</span>` : ''}</span>${t}
          ${st === 'now' ? `<span class="now-tag" style="font-size:${s.tfs}px;padding:${s.tfs * .35}px ${s.tfs * .8}px">läuft</span>` : ''}</div>`).join('')}
     </div></div>`;
};

const overlayHtml = (m, s) =>
  m.overlay === 'code' ? codeHtml(s.code) : m.overlay === 'treffer' ? trefferHtml(m, s.treffer) : verlaufHtml(s.verlauf);

const eyebrowHtml = (s) =>
  `<div class="eyebrow" style="font-size:${s.fs}px;padding:${s.py}px ${s.px}px;gap:${s.dot + 8}px"><i style="width:${s.dot}px;height:${s.dot}px"></i>${EYEBROW}</div>`;
const h1Html = (m, s) =>
  `<h1 style="font-size:${s.fs}px"><span>${m.frage}</span><span class="hl" style="margin-top:${s.gap}px">${m.antwort}</span></h1>`;
const faktenHtml = (m, s) => m.fakten.art === 'tags'
  ? `<div class="fakten" style="gap:${s.tgap}px">${m.fakten.items.map(t =>
      `<span class="tag" style="font-size:${s.tfs}px;padding:${s.tpy}px ${s.tpx}px">${t}</span>`).join('')}</div>`
  : `<div class="fakten" style="gap:${s.gapY}px ${s.gapX}px">${m.fakten.items.map(t =>
      `<div class="fakt" style="font-size:${s.fs}px;gap:${s.ig}px"><span style="width:${s.ic}px;height:${s.ic}px;display:block">${ICON.check}</span>${t}</div>`).join('')}</div>`;
const ctaHtml = (s) =>
  `<div class="cta" style="height:${s.h}px;border-radius:${s.r}px;font-size:${s.fs}px;gap:${s.gap}px;${s.style || ''}">${CTA}<span style="width:${s.ic}px;height:${s.ic}px;display:block">${ICON.arrow}</span></div>
   <div class="ctasub" style="font-size:${s.sfs}px;margin-top:${s.sgap}px;${s.subStyle || ''}">${CTA_SUB}</div>`;

/* ---------- Layouts ----------
   visual = Bildfläche (oben bzw. rechts), text = Textspalte. Die Bildfläche
   läuft per Verlauf in Nachtblau aus, die Textspalte liegt am Rand darüber. */
const LAYOUT = {
  story: { w: 1080, h: 1920, html: (m) => `
    <div class="c" style="width:1080px;height:1920px">
      ${bahnen(990, 1460, 1.75, 1080, 1920)}
      <div class="visual" style="left:0;top:0;width:1080px;height:900px">
        ${mediaHtml(m, 'story', 10)}
        <div class="fade" style="left:0;right:0;bottom:0;height:420px;background:linear-gradient(to bottom,rgba(15,27,45,0),rgba(15,27,45,.82) 70%,${FK.nacht})"></div>
        ${overlayHtml(m, {
          code:    { place: 'left:84px;bottom:96px', r: 22, py: 26, px: 34, lfs: 19, dot: 11, gap: 16, fs: 33 },
          treffer: { place: 'left:84px;bottom:96px', r: 20, py: 22, px: 30, lfs: 19, vfs: 33, dot: 11, gap: 8 },
          verlauf: { place: 'right:72px;bottom:84px', r: 22, py: 26, px: 30, w: 450, lfs: 18, ldot: 11, gap: 14, row: 58, dot: 30, ig: 20, fs: 28, tfs: 15 }
        })}
      </div>
      <div class="text" style="left:84px;right:84px;top:874px;bottom:270px">
        ${eyebrowHtml({ fs: 24, py: 13, px: 24, dot: 10 })}
        <div style="height:34px"></div>
        ${h1Html(m, { fs: 88, gap: 8 })}
        <div style="height:34px"></div>
        ${faktenHtml(m, { fs: 30, ic: 34, ig: 12, gapX: 30, gapY: 14, tfs: 30, tpy: 12, tpx: 26, tgap: 14 })}
        <div class="sp" style="min-height:40px"></div>
        ${ctaHtml({ h: 100, r: 18, fs: 35, gap: 14, ic: 32, sfs: 23, sgap: 16 })}
      </div>
    </div>` },

  post: { w: 1080, h: 1350, html: (m) => `
    <div class="c" style="width:1080px;height:1350px">
      ${bahnen(1010, 1060, 1.3, 1080, 1350)}
      <div class="visual" style="left:0;top:0;width:1080px;height:690px">
        ${mediaHtml(m, 'post', 8)}
        <div class="fade" style="left:0;right:0;bottom:0;height:300px;background:linear-gradient(to bottom,rgba(15,27,45,0),rgba(15,27,45,.82) 70%,${FK.nacht})"></div>
        ${overlayHtml(m, {
          code:    { place: 'left:68px;bottom:70px', r: 18, py: 20, px: 26, lfs: 15.5, dot: 9, gap: 12, fs: 26 },
          treffer: { place: 'left:68px;bottom:70px', r: 17, py: 17, px: 24, lfs: 15.5, vfs: 26, dot: 9, gap: 6 },
          verlauf: { place: 'right:60px;bottom:48px', r: 18, py: 20, px: 24, w: 360, lfs: 14.5, ldot: 9, gap: 10, row: 44, dot: 24, ig: 15, fs: 22, tfs: 12 }
        })}
      </div>
      <div class="text" style="left:68px;right:68px;top:676px;bottom:52px">
        ${eyebrowHtml({ fs: 19, py: 10, px: 20, dot: 9 })}
        <div style="height:24px"></div>
        ${h1Html(m, { fs: 70, gap: 6 })}
        <div style="height:24px"></div>
        ${faktenHtml(m, { fs: 25, ic: 29, ig: 10, gapX: 24, gapY: 10, tfs: 25, tpy: 9, tpx: 21, tgap: 12 })}
        <div class="sp" style="min-height:24px"></div>
        ${ctaHtml({ h: 82, r: 16, fs: 29, gap: 12, ic: 27, sfs: 18.5, sgap: 11 })}
      </div>
    </div>` },

  quer: { w: 1200, h: 628, html: (m) => `
    <div class="c" style="width:1200px;height:628px">
      ${bahnen(470, 560, 0.95, 1200, 628)}
      <div class="visual" style="left:600px;top:0;width:600px;height:628px">
        ${mediaHtml(m, 'quer', 6)}
        <div class="fade" style="left:0;top:0;bottom:0;width:150px;background:linear-gradient(to right,${FK.nacht},rgba(15,27,45,0))"></div>
        ${overlayHtml(m, {
          code:    { place: 'right:30px;bottom:32px', r: 14, py: 14, px: 18, lfs: 11, dot: 7, gap: 8, fs: 16 },
          treffer: { place: 'right:30px;bottom:32px', r: 13, py: 12, px: 17, lfs: 11, vfs: 17, dot: 7, gap: 4 },
          verlauf: { place: 'right:30px;bottom:30px', r: 14, py: 14, px: 17, w: 236, lfs: 10.5, ldot: 7, gap: 7, row: 30, dot: 17, ig: 10, fs: 14.5, tfs: 9 }
        })}
      </div>
      <div class="text" style="left:52px;width:536px;top:44px;bottom:40px">
        ${eyebrowHtml({ fs: 13.5, py: 7, px: 14, dot: 7 })}
        <div class="sp"></div>
        ${h1Html(m, { fs: 46, gap: 4 })}
        <div style="height:18px"></div>
        ${faktenHtml(m, { fs: 17, ic: 20, ig: 7, gapX: 16, gapY: 7, tfs: 17, tpy: 6, tpx: 14, tgap: 8 })}
        <div class="sp"></div>
        ${ctaHtml({ h: 56, r: 13, fs: 19, gap: 10, ic: 18, sfs: 13, sgap: 8, style: 'align-self:flex-start;padding:0 28px', subStyle: 'text-align:left' })}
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
  /* Kontrolle: Bilder und Schrift geladen, nichts ragt heraus oder überlappt,
     Story-Text nur im sicheren Bereich, Bildfläche groß genug */
  const check = await page.evaluate(([W, H, story]) => {
    const out = [];
    for (const i of document.images) if (!i.naturalWidth) out.push('Bild nicht geladen: ' + i.src);
    if (!document.fonts.check('800 40px "Plus Jakarta Sans"')) out.push('Schrift nicht geladen');
    const box = el => el.getBoundingClientRect();
    const els = [...document.querySelectorAll('h1,.fakt,.tag,.card,.cta,.ctasub,.eyebrow')];
    for (const el of els) {
      const r = box(el);
      if (r.left < 0 || r.top < 0 || r.right > W || r.bottom > H) out.push(`ragt heraus: ${el.className || el.tagName} (${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.right)},${Math.round(r.bottom)})`);
      if (el.scrollWidth > el.clientWidth + 1) out.push('Text abgeschnitten: ' + (el.className || el.tagName));
      if (story && (r.top < 250 || r.bottom > 1650)) out.push(`außerhalb Story-Bereich: ${el.className || el.tagName} (${Math.round(r.top)}–${Math.round(r.bottom)})`);
    }
    /* Text der Spalte darf die Karte auf dem Bild nicht berühren */
    const card = document.querySelector('.card'), h1 = document.querySelector('.eyebrow');
    if (card && h1) { const a = box(card), b = box(h1); if (!(a.bottom <= b.top || a.right <= b.left || a.left >= b.right || a.top >= b.bottom)) out.push('Karte überlappt die Textspalte'); }
    const v = document.querySelector('.visual');
    const ctx = document.querySelector('.ctasub');
    return { out, vis: Math.round(box(v).width) + '×' + Math.round(box(v).height), textEnd: Math.round(box(ctx).bottom) };
  }, [j.w, j.h, j.fmt === 'story']);
  await page.screenshot({ path: join(HERE, j.file), clip: { x: 0, y: 0, width: j.w, height: j.h } });
  console.log(`${j.file.padEnd(40)} ${j.w}×${j.h}  Bildfläche ${check.vis}  Textende y=${check.textEnd}`);
  for (const o of check.out) { console.log('   ! ' + o); probleme.push(j.file + ': ' + o); }
}
await browser.close();
rmSync(TMP, { force: true });
if (probleme.length) { console.error(`\n${probleme.length} Problem(e)`); process.exitCode = 1; } else console.log('\nalles im Rahmen');
