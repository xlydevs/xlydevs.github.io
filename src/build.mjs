// Writes index.html (English) and es/index.html (Spanish) from content.mjs.
import { writeFileSync, mkdirSync } from 'node:fs';
import { ui, projects, sheet, end } from './content.mjs';

const SITE = 'https://xlydevs.github.io/';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

function page(lang) {
  const t = (v) => esc(typeof v === 'string' ? v : v[lang]);
  const r = lang === 'en' ? '' : '../';
  const cv = `${r}assets/Carlos_Garcia_Santacruz_CV${lang === 'es' ? '_ES' : ''}.pdf`;
  const mail = 'mailto:xlydevs@gmail.com';

  const why = (list) => `<ul class="why">${list.map(([h, d]) => `<li><strong>${t(h)}</strong> ${t(d)}</li>`).join('')}</ul>`;
  const stack = (list) => `<ul class="stack">${list.map((s) => `<li>${t(s)}</li>`).join('')}</ul>`;
  const project = (p) => `
  <section class="stop" id="${p.id}" data-stop="${p.id}">
    <article class="panel">
      <p class="name"><strong>${t(p.name)}</strong> <span>${t(p.kind)}</span></p>
      <h2>${t(p.line)}</h2>
      <p><strong class="tag">${t(ui.problem)}</strong> ${t(p.problem)}</p>
      <p><strong class="tag">${t(ui.answer)}</strong> ${t(p.answer)}</p>
      ${p.video ? `<img class="flat" src="${r}assets/media/${p.id}.webp" width="${p.video[0]}" height="${p.video[1]}" loading="lazy" alt="${t(p.name)}">` : ''}
      ${why(p.why)}
      <p class="how"><strong>${t(ui.how)}.</strong> ${t(p.how)}</p>
      ${stack(p.stack)}
      <div class="acts">
        ${p.video ? `<button class="btn main" type="button" data-video="${p.id}" data-name="${t(p.name)}">${t(ui.demo)}</button>`
    : `<button class="btn main" type="button" id="hold">${t(ui.hold)}</button>`}
        ${p.get ? `<a class="btn" href="${p.get[0]}">${t(p.get[1])}</a>
        <a class="btn" href="https://github.com/xlydevs/${p.repo || p.id}">${t(ui.code)}</a>` : ''}
      </div>
      ${p.note ? `<p class="note">${t(p.note)}</p>` : ''}
    </article>
  </section>`;

  const nl = sheet.langs.length, no = sheet.outs.length;
  const wires = sheet.wires.map(([a, b]) => {
    const y1 = ((a + 0.5) / nl) * 100, y2 = ((b + 0.5) / no) * 100;
    return `<path data-a="${a}" data-b="${b}" d="M0 ${y1.toFixed(2)}H18L82 ${y2.toFixed(2)}H100"/>`;
  }).join('');

  const ld = { '@context': 'https://schema.org', '@type': 'Person', name: 'Carlos García Santacruz', alternateName: 'xlydevs', url: SITE,
    email: 'xlydevs@gmail.com', jobTitle: 'Software engineer', sameAs: ['https://github.com/xlydevs'], knowsLanguage: ['es', 'en'],
    knowsAbout: ['Applied AI', 'AI agents', 'Tool calling', 'RAG', 'Model Context Protocol', 'Real-time voice', 'On-device inference', ...sheet.langs] };

  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t(ui.title)}</title>
<meta name="description" content="${t(ui.desc)}">
<meta name="theme-color" content="#06281d">
<link rel="canonical" href="${SITE}${lang === 'en' ? '' : 'es/'}">
<link rel="alternate" hreflang="en" href="${SITE}">
<link rel="alternate" hreflang="es" href="${SITE}es/">
<link rel="alternate" hreflang="x-default" href="${SITE}">
<meta property="og:type" content="website">
<meta property="og:title" content="${t(ui.title)}">
<meta property="og:description" content="${t(ui.desc)}">
<meta property="og:url" content="${SITE}${lang === 'en' ? '' : 'es/'}">
<meta property="og:image" content="${SITE}assets/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${r}assets/icon.svg" type="image/svg+xml">
<link rel="preload" href="${r}assets/fonts/saira.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${r}assets/site.css">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body data-root="${r}">
<a class="skip" href="#${projects[0].id}">${t(ui.skip)}</a>
<canvas id="board" aria-hidden="true"></canvas>
<div class="scrim" aria-hidden="true"></div>
<header class="top">
  <a class="brand" href="#top">xlydevs</a>
  <nav>
    <a href="#${projects[0].id}">${t(ui.work)}</a>
    <a class="opt" href="#profile">${t(ui.sheet)}</a>
    <a href="#experience">${t(ui.exp)}</a>
    <a href="#contact">${t(ui.contact)}</a>
    <a href="${lang === 'en' ? 'es/' : '../'}" lang="${lang === 'en' ? 'es' : 'en'}" hreflang="${lang === 'en' ? 'es' : 'en'}">${t(ui.other)}</a>
  </nav>
</header>
<nav class="rail" aria-label="${t(ui.work)}">${projects.map((p) => `<a href="#${p.id}" data-rail="${p.id}"><span>${t(p.name)}</span></a>`).join('')}<a href="#profile" data-rail="profile"><span>${t(ui.sheet)}</span></a><a href="#experience" data-rail="experience"><span>${t(ui.exp)}</span></a><a href="#build" data-rail="build"><span>${t(ui.build)}</span></a><a href="#ai" data-rail="ai"><span>${t(ui.ai)}</span></a><a href="#contact" data-rail="end"><span>${t(ui.contact)}</span></a></nav>
<main>
  <section class="stop hero" id="top" data-stop="hero">
    <div class="panel">
      <h1>Carlos García Santacruz</h1>
      <p class="line">${t(ui.hero)}</p>
      <p>${t(ui.heroSub)}</p>
      <div class="acts">
        <a class="btn main" href="#${projects[0].id}">${t(ui.see)}</a>
        <a class="btn" href="${cv}">${t(ui.cv)}</a>
        <a class="btn" href="${mail}">${t(ui.mail)}</a>
      </div>
    </div>
  </section>
${projects.map(project).join('\n')}

  <section class="stop" id="profile" data-stop="profile">
    <div class="panel">
      <h2>${t(sheet.sub)}</h2>
      <p>${t(sheet.about)}</p>
      ${why(sheet.areas)}
      <div class="acts"><a class="btn main" href="${cv}">${t(ui.cv)}</a><a class="btn" href="https://github.com/xlydevs">GitHub</a></div>
    </div>
  </section>

  <section class="stop" id="experience" data-stop="experience">
    <div class="panel">
      <h2>${t(ui.exp)}</h2>
      ${sheet.jobs.map((j) => `<article class="job"><h3>${t(j.name)} <span>${t(j.what)}</span></h3><p>${t(j.text)}</p>${j.why ? why(j.why) : ''}${j.stack ? stack(j.stack) : ''}</article>`).join('')}
    </div>
  </section>

  <section class="stop" id="build" data-stop="build">
    <div class="panel">
      <h2>${t(sheet.build.h)}</h2>
      <p>${t(sheet.build.p)}</p>
      ${why(sheet.build.why)}
    </div>
  </section>

  <section class="stop" id="ai" data-stop="ai">
    <div class="panel">
      <h2>${t(sheet.ai.h)}</h2>
      <p class="fig"><b>${t(sheet.ai.fig[0])}</b> <span>${t(sheet.ai.fig[1])}</span></p>
      <p>${t(sheet.ai.p)}</p>
      ${why(sheet.ai.why)}
      ${stack(sheet.ai.stack)}
    </div>
  </section>

  <section class="stop" id="skills" data-stop="skills">
    <div class="panel">
      <h2>${t(sheet.pinout)}</h2>
      <div class="pinout" id="pinout">
        <ul class="in">${sheet.langs.map((l, i) => `<li data-a="${i}"><span>${t(l)}</span></li>`).join('')}</ul>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${wires}</svg>
        <ul class="out">${sheet.outs.map((l, i) => `<li data-b="${i}"><span>${t(l)}</span></li>`).join('')}</ul>
      </div>
      <ul class="why">${sheet.ways.map((w) => `<li>${t(w)}</li>`).join('')}</ul>
    </div>
  </section>

  <section class="stop" id="terms" data-stop="terms">
    <div class="panel">
      <h2>${t(sheet.condH)}</h2>
      <table><tbody>${sheet.cond.map(([a, b]) => `<tr><th scope="row">${t(a)}</th><td>${t(b)}</td></tr>`).join('')}</tbody></table>
    </div>
  </section>

  <section class="stop end" id="contact" data-stop="end">
    <div class="panel">
      <h2>${t(end.h)}</h2>
      <p>${t(end.p)}</p>
      <p class="mail"><a href="${mail}">xlydevs@gmail.com</a></p>
      <div class="acts">
        <a class="btn main" href="${mail}">${t(ui.mail)}</a>
        <a class="btn" href="${cv}">${t(ui.cv)}</a>
        <a class="btn" href="https://github.com/xlydevs">GitHub</a>
      </div>
    </div>
  </section>
</main>
<dialog id="player" aria-label="Demo"><form method="dialog"><strong></strong><button class="btn">${t(ui.close)}</button></form><video controls loop muted playsinline></video></dialog>
<script type="module" src="${r}assets/board.js"></script>
</body>
</html>
`;
}
mkdirSync('es', { recursive: true });
writeFileSync('index.html', page('en'));
writeFileSync('es/index.html', page('es'));
