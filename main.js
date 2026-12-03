// xlydevs — small enhancements. The page works without this file.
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
  const rings = []; // {x, y, t0}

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
        let x = ox + c * GAP, y = oy + r * GAP;
        let e = 0;
        // cursor
        const dx = x - mouse.x, dy = y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 180) {
          const k = 1 - d / 180;
          e += k * k;
          x += (dx / (d || 1)) * k * 8; y += (dy / (d || 1)) * k * 8;
        }
        // signals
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

/* ---------- Top bar border once you scroll ---------- */
(function bar() {
  const bar = $(".bar");
  const on = () => bar.classList.toggle("scrolled", scrollY > 10);
  addEventListener("scroll", on, { passive: true }); on();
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

/* ---------- Light that follows the cursor on project visuals ---------- */
$$(".viz").forEach(v => v.addEventListener("pointermove", e => {
  const r = v.getBoundingClientRect();
  v.style.setProperty("--mx", `${e.clientX - r.left}px`);
  v.style.setProperty("--my", `${e.clientY - r.top}px`);
}));

/* ---------- Visual fillers: toktop heatmap and bars, talkable waveform ---------- */
(function visuals() {
  const heat = $("#heat"), bars = $("#bars"), wave = $("#wave");
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  if (heat) {
    for (let i = 0; i < 26 * 7; i++) {
      const cell = document.createElement("i");
      const weekday = i % 7 < 5 ? 1 : 0.45, ramp = 0.35 + (i / 182) * 0.65;
      cell.style.setProperty("--v", (rnd() * weekday * ramp).toFixed(2));
      heat.append(cell);
    }
    if (!reduceMotion) setInterval(() => {
      const cells = heat.children, c = cells[Math.floor(rnd() * cells.length)];
      c.style.setProperty("--v", (rnd() * 0.9 + 0.1).toFixed(2));
    }, 260);
  }
  if (bars) for (let i = 0; i < 30; i++) {
    const b = document.createElement("i");
    b.style.setProperty("--h", `${18 + rnd() * 82}%`); b.style.setProperty("--i", i);
    bars.append(b);
  }
  if (wave) for (let i = 0; i < 28; i++) {
    const b = document.createElement("i");
    b.style.setProperty("--i", i); b.style.animationDuration = `${0.7 + rnd() * 0.8}s`;
    wave.append(b);
  }
})();

/* ---------- talkable: type the text while the key is held ---------- */
(function typing() {
  const el = $("#tb-text");
  if (!el || reduceMotion) return;
  const text = el.textContent; // the CSS key-press loop is 6 s; follow it
  function cycle() {
    el.textContent = "";
    let i = 0;
    setTimeout(function next() { el.textContent = text.slice(0, ++i); if (i < text.length) setTimeout(next, 70 + Math.random() * 60); }, 900);
    setTimeout(() => { el.textContent = ""; }, 5600);
  }
  cycle(); setInterval(cycle, 6000);
})();

/* ---------- 8th: synced lyrics, the current line stays in the middle ---------- */
(function lyrics() {
  const box = $("#lyrics");
  if (!box || reduceMotion) return;
  const track = box.firstElementChild, lines = [...track.children];
  let i = 1;
  setInterval(() => {
    i = i >= lines.length - 1 ? 1 : i + 1;
    lines.forEach((l, k) => l.classList.toggle("on", k === i));
    track.style.transform = `translateY(${-(i - 1) * 1.8}em)`;
  }, 2200);
})();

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

/* ---------- Terminal ---------- */
(function terminal() {
  const out = $("#term-out"), input = $("#term-in"), body = $("#term-body");
  if (!out || !input) return;
  const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const link = (href, text = href.replace(/^https?:\/\//, "")) => `<a href="${href}">${text}</a>`;

  const projects = {
    openlive: ["Who you watch is live, right now.", "Terminal dashboard for Twitch, Kick and YouTube live streams, with rewind and chat in mpv.", "Python · Textual · Lua", "https://github.com/xlydevs/openlive", "openlive/"],
    toktop: ["Where do your AI tokens go?", "Terminal dashboard of token usage across Claude Code, Codex, Gemini CLI, opencode and more.", "Python · Textual", "https://github.com/xlydevs/toktop"],
    talkable: ["Talk. It types.", "Free, private, local voice dictation for macOS, Windows and Linux.", "Swift · Rust · Tauri · whisper.cpp", "https://github.com/xlydevs/talkable"],
    "8th": ["Your music, just as it is on your phone.", "Local music player for Android with synced lyrics and dynamic colour.", "Kotlin · Jetpack Compose · Media3", "https://github.com/xlydevs/8th"],
    "wts-createstickers": ["Paste a link, get a sticker.", "WhatsApp bot that turns photos, videos and X / TikTok / Instagram links into stickers, with sound.", "TypeScript · Node.js · ffmpeg", "https://github.com/xlydevs/wts-createstickers"],
  };
  const names = Object.keys(projects);

  const commands = {
    help: () => [
      "<span class='hl'>whoami</span>           who is behind this page",
      "<span class='hl'>ls projects</span>      list what I've shipped",
      "<span class='hl'>cat</span> &lt;project&gt;    details of one project",
      "<span class='hl'>open</span> &lt;project&gt;   open its source on GitHub",
      "<span class='hl'>stack</span>            languages and tools",
      "<span class='hl'>contact</span>          how to reach me",
      "<span class='hl'>clear</span>            clear the screen",
      "<span class='dim'>Tab completes, ↑ ↓ walk the history.</span>",
    ],
    whoami: () => [
      "<span class='hl'>Carlos</span>, aka xlydevs.",
      "Developer. I build local-first tools: no accounts, no telemetry, no cloud in the middle.",
      "Five open-source projects in six languages. Looking for my first role.",
    ],
    ls: () => [names.map(n => `<span class='hl'>${n}</span>`).join("  ")],
    cat: arg => {
      const p = projects[arg];
      if (!p) return [`<span class='err'>cat: ${esc(arg || "")}: no such project</span>. Try <span class='hl'>ls projects</span>.`];
      return [`<span class='hl'>${arg}</span> — ${p[0]}`, p[1], `<span class='dim'>${p[2]}</span>`, link(p[3])];
    },
    open: arg => {
      const p = projects[arg];
      if (!p) return [`<span class='err'>open: ${esc(arg || "")}: no such project</span>`];
      window.open(p[4] || p[3], "_blank", "noopener");
      return [`<span class='dim'>opening ${link(p[4] ? new URL(p[4], location.href).href : p[3])} …</span>`];
    },
    stack: () => [
      "Python   Textual TUIs            openlive, toktop",
      "Rust     Tauri                   talkable",
      "Swift    macOS native            talkable",
      "Kotlin   Compose, Media3         8th",
      "TS       Node.js, Baileys        wts-createstickers",
      "Lua      mpv player UI           openlive",
    ].map(esc),
    contact: () => [`email   ${link("mailto:xlydevs@gmail.com", "xlydevs@gmail.com")}`, `github  ${link("https://github.com/xlydevs")}`],
    sudo: arg => arg.startsWith("hire")
      ? ["[sudo] password for guest: ********", "<span class='hl'>Permission granted.</span> Great choice.", `Next step: ${link("mailto:xlydevs@gmail.com?subject=Let's%20talk", "xlydevs@gmail.com")}`]
      : ["<span class='err'>guest is not in the sudoers file.</span> Try <span class='hl'>sudo hire carlos</span>."],
    clear: () => { out.innerHTML = ""; return []; },
    ll: () => commands.ls(), dir: () => commands.ls(),
    pwd: () => ["/home/guest"], date: () => [new Date().toString()],
    echo: arg => [esc(arg)],
    exit: () => ["There's no escape. Try <span class='hl'>contact</span> instead."],
    rm: () => ["<span class='err'>Nice try.</span>"],
  };

  const history = []; let hi = 0;
  function print(lines) { for (const l of lines) { const p = document.createElement("p"); p.innerHTML = l; out.append(p); } }
  function run(raw) {
    const line = raw.trim();
    print([`<span class="ps">guest@xlydevs<b>:~$</b></span> ${esc(line)}`]);
    if (line) { history.push(line); hi = history.length; }
    const [cmd, ...rest] = line.split(/\s+/), arg = rest.join(" ").replace(/^projects?$/, "").trim();
    if (!cmd) return;
    const fn = commands[cmd.toLowerCase()];
    print(fn ? fn(arg) : [`<span class='err'>${esc(cmd)}: command not found</span>. Type <span class='hl'>help</span>.`]);
    body.scrollTop = body.scrollHeight;
  }

  input.addEventListener("keydown", e => {
    if (e.key === "Enter") { run(input.value); input.value = ""; }
    else if (e.key === "ArrowUp") { if (hi > 0) input.value = history[--hi]; e.preventDefault(); }
    else if (e.key === "ArrowDown") { hi = Math.min(history.length, hi + 1); input.value = history[hi] || ""; e.preventDefault(); }
    else if (e.key === "Tab") {
      e.preventDefault();
      const parts = input.value.split(" "), last = parts.pop();
      const pool = parts.length ? names.concat("projects") : Object.keys(commands);
      const hit = pool.filter(n => n.startsWith(last));
      if (hit.length === 1) input.value = [...parts, hit[0]].join(" ") + " ";
      else if (hit.length > 1) print([hit.join("  ")]);
    }
  });
  body.addEventListener("click", () => { if (!getSelection().toString()) input.focus({ preventScroll: true }); });
  $$(".chips button").forEach(b => b.addEventListener("click", () => { run(b.dataset.cmd); input.focus({ preventScroll: true }); }));
})();
