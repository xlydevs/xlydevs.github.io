// xlydevs — page behaviour: hero field, smooth scroll, section shortcuts, reveals.
// The page works without JavaScript; this only adds to it.
"use strict";

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* ---------- Hero: a field of dots that reacts to the cursor and sends out "signals" ---------- */
(function field() {
  const canvas = $("#field");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const GAP = 26;
  let w, h, dpr, cols, rows, running = false, raf = 0;
  const mouse = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4 };
  const rings = [];

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    const r = canvas.getBoundingClientRect();
    w = r.width; h = r.height;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(w / GAP) + 1; rows = Math.ceil(h / GAP) + 1;
    if (!running) draw(performance.now());
  }

  function draw(now) {
    ctx.clearRect(0, 0, w, h);
    mouse.x += (mouse.tx - mouse.x) * 0.12;
    mouse.y += (mouse.ty - mouse.y) * 0.12;
    for (let i = rings.length - 1; i >= 0; i--) if (now - rings[i].t0 > 4000) rings.splice(i, 1);
    const ox = (w % GAP) / 2, oy = (h % GAP) / 2;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        let x = ox + c * GAP, y = oy + r * GAP, e = 0;
        const dx = x - mouse.x, dy = y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 180) {
          const k = 1 - d / 180;
          e += k * k;
          x += (dx / (d || 1)) * k * 8; y += (dy / (d || 1)) * k * 8;
        }
        for (const ring of rings) {
          const age = (now - ring.t0) / 1000, radius = age * 320;
          const dist = Math.abs(Math.hypot(x - ring.x, y - ring.y) - radius);
          if (dist < 30) e += (1 - dist / 30) * Math.max(0, 1 - age / 4) * 0.9;
        }
        e = Math.min(e, 1);
        const size = 1.4 + e * 2.6;
        ctx.fillStyle = e > 0.05 ? `rgba(242, 204, 143, ${0.18 + e * 0.8})` : "rgba(124, 135, 159, 0.24)";
        ctx.fillRect(x - size / 2, y - size / 2, size, size);
      }
    }
    if (running) raf = requestAnimationFrame(draw);
  }

  function start() { if (running || reduceMotion) return; running = true; raf = requestAnimationFrame(draw); }
  function stop() { running = false; cancelAnimationFrame(raf); }

  const hero = canvas.parentElement;
  hero.addEventListener("pointermove", e => { const r = canvas.getBoundingClientRect(); mouse.tx = e.clientX - r.left; mouse.ty = e.clientY - r.top; });
  hero.addEventListener("pointerleave", () => { mouse.tx = mouse.ty = -1e4; });
  hero.addEventListener("pointerdown", e => { const r = canvas.getBoundingClientRect(); rings.push({ x: e.clientX - r.left, y: e.clientY - r.top, t0: performance.now() }); });
  setInterval(() => { if (running && document.visibilityState === "visible") rings.push({ x: Math.random() * w, y: Math.random() * h * 0.8, t0: performance.now() }); }, 3200);

  new IntersectionObserver(([en]) => (en.isIntersecting ? start() : stop())).observe(hero);
  addEventListener("resize", resize);
  resize();
})();

/* ---------- Smooth scroll ----------
   The wheel eases towards its target instead of jumping, and every in-page link and
   shortcut glides there. Touch, keyboard and the scrollbar stay native. */
const scroller = (function smooth() {
  const root = document.documentElement;
  let target = scrollY, current = scrollY, raf = 0, gliding = null;
  const max = () => root.scrollHeight - innerHeight;
  const clamp = v => Math.max(0, Math.min(max(), v));
  root.style.scrollBehavior = "auto"; // JS takes over from the CSS fallback

  function frame() {
    current += (target - current) * 0.11;
    if (Math.abs(target - current) < 0.5) { current = target; raf = 0; }
    else raf = requestAnimationFrame(frame);
    scrollTo(0, current);
  }
  function glideTo(y, ms = 1100) {
    y = clamp(y);
    if (reduceMotion) { scrollTo(0, y); target = current = y; return; }
    cancelAnimationFrame(raf); raf = 0;
    const from = scrollY, dist = y - from, t0 = performance.now();
    const ease = t => 1 - Math.pow(1 - t, 4);
    gliding = { y };
    (function step(now) {
      if (!gliding) return;
      const t = Math.min(1, (now - t0) / ms);
      scrollTo(0, from + dist * ease(t));
      if (t < 1) requestAnimationFrame(step);
      else { gliding = null; target = current = scrollY; }
    })(t0);
  }
  // Does something under the pointer want this wheel event itself?
  function ownScroller(el, dy) {
    for (; el && el !== document.body; el = el.parentElement) {
      if (el.closest?.("[data-wheel]")) return true;
      const s = getComputedStyle(el);
      if (/(auto|scroll)/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 1) {
        if ((dy < 0 && el.scrollTop > 0) || (dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1)) return true;
      }
    }
    return false;
  }
  if (!reduceMotion) {
    addEventListener("wheel", e => {
      if (e.ctrlKey || e.defaultPrevented || ownScroller(e.target, e.deltaY)) return;
      e.preventDefault();
      gliding = null;
      const unit = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1;
      if (!raf) current = scrollY;
      target = clamp(target + e.deltaY * unit);
      if (!raf) raf = requestAnimationFrame(frame);
    }, { passive: false });
    addEventListener("scroll", () => { if (!raf && !gliding) target = current = scrollY; }, { passive: true });
  }
  // in-page links
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.metaKey || e.ctrlKey) return;
    const id = a.getAttribute("href").slice(1), el = id ? document.getElementById(id) : document.body;
    if (!el) return;
    e.preventDefault();
    glideTo(id === "top" ? 0 : el.getBoundingClientRect().top + scrollY - 64);
    history.replaceState(null, "", id === "top" ? location.pathname : `#${id}`);
  });
  return { glideTo };
})();

/* ---------- Top bar: border once you scroll, the current section lit ---------- */
(function bar() {
  const bar = $(".bar");
  const on = () => bar.classList.toggle("scrolled", scrollY > 10);
  addEventListener("scroll", on, { passive: true }); on();

  const links = $$(".bar nav a");
  const sections = links.map(a => document.getElementById(a.hash.slice(1)));
  function spy() {
    const line = innerHeight * 0.35;
    let cur = -1;
    sections.forEach((s, i) => { if (s.getBoundingClientRect().top < line) cur = i; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = sections.length - 1;
    links.forEach((a, i) => a.classList.toggle("on", i === cur));
  }
  addEventListener("scroll", spy, { passive: true }); spy();
})();

/* ---------- Keys 1–5 jump to the sections, like the tabs in a TUI ---------- */
(function shortcuts() {
  const links = $$(".bar nav a");
  addEventListener("keydown", e => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    const t = e.target;
    if (t.closest?.("input, textarea, select, [contenteditable], .demo")) return;
    const n = Number(e.key);
    if (n >= 1 && n <= links.length) {
      e.preventDefault();
      const el = document.getElementById(links[n - 1].hash.slice(1));
      scroller.glideTo(el.getBoundingClientRect().top + scrollY - 64);
      links[n - 1].classList.add("pressed");
      setTimeout(() => links[n - 1].classList.remove("pressed"), 300);
    }
  });
})();

/* ---------- Reveal on scroll ---------- */
(function reveal() {
  const io = new IntersectionObserver(entries => {
    for (const en of entries) if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }, { rootMargin: "0px 0px -10% 0px" });
  $$(".reveal").forEach(el => io.observe(el));
})();

/* ---------- Count up the hero numbers ---------- */
(function counters() {
  if (reduceMotion) return;
  $$("[data-count]").forEach((el, i) => {
    const end = +el.dataset.count; let n = 0;
    setTimeout(function tick() { el.textContent = String(n).padStart(2, "0"); if (n++ < end) setTimeout(tick, 90); }, 300 + i * 120);
  });
})();

/* ---------- Light that follows the cursor on project demos ---------- */
$$(".viz").forEach(v => v.addEventListener("pointermove", e => {
  const r = v.getBoundingClientRect();
  v.style.setProperty("--mx", `${e.clientX - r.left}px`);
  v.style.setProperty("--my", `${e.clientY - r.top}px`);
}));

/* ---------- Copy email ---------- */
(function copy() {
  const btn = $("#copy");
  if (!btn) return;
  btn.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText("xlydevs@gmail.com"); btn.textContent = "copied ✓"; }
    catch { btn.textContent = "select it ↑"; }
    setTimeout(() => (btn.textContent = "copy"), 1800);
  });
})();
