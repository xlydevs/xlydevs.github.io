// xlydevs — interactive demos of each project, modelled on the real apps' own screens.
// Illustrations with made-up data: nothing here talks to Twitch, WhatsApp or anyone else.
"use strict";

(function demos() {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const q = (s, r) => r.querySelector(s), qa = (s, r) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const hhmm = () => new Date().toTimeString().slice(0, 5);
  function onVisible(el, on, off) {
    new IntersectionObserver(([e]) => (e.isIntersecting ? on() : off && off()), { threshold: 0.25 }).observe(el);
  }
  function touch(root) {
    const mark = () => root.classList.add("touched");
    root.addEventListener("pointerdown", mark, { once: true });
    root.addEventListener("keydown", mark, { once: true });
  }
  function seeded(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
  const icon = {
    play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.2-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>',
    prev: '<svg viewBox="0 0 24 24"><rect x="5" y="5" width="2.4" height="14" rx="1"/><path d="M19 6.2v11.6a1 1 0 0 1-1.55.83L9 13a1.2 1.2 0 0 1 0-2l8.45-5.63A1 1 0 0 1 19 6.2Z"/></svg>',
    next: '<svg viewBox="0 0 24 24"><rect x="16.6" y="5" width="2.4" height="14" rx="1"/><path d="M5 6.2v11.6a1 1 0 0 0 1.55.83L15 13a1.2 1.2 0 0 0 0-2L6.55 5.37A1 1 0 0 0 5 6.2Z"/></svg>',
    shuffle: '<svg viewBox="0 0 24 24"><path d="M17 4l4 3.5-4 3.5V8.5h-1.6c-1.3 0-2.3.6-3 1.6L8.6 15.6c-1 1.5-2.6 2.4-4.4 2.4H3v-2h1.2c1.1 0 2-.5 2.7-1.4l3.8-5.5c1.1-1.6 2.8-2.6 4.7-2.6H17V4Zm0 9l4 3.5-4 3.5v-2.5h-1.6c-1.4 0-2.7-.6-3.6-1.6l1.3-1.6c.5.6 1.4 1.2 2.3 1.2H17V13ZM3 6h1.2c1.6 0 3 .7 4 1.9L7 9.5C6.4 8.6 5.4 8 4.2 8H3V6Z"/></svg>',
    repeat: '<svg viewBox="0 0 24 24"><path d="M7 7h10V4l4 4-4 4V9H7a2 2 0 0 0-2 2v1H3v-1a4 4 0 0 1 4-4Zm10 10H7v3l-4-4 4-4v3h10a2 2 0 0 0 2-2v-1h2v1a4 4 0 0 1-4 4Z"/></svg>',
    down: '<svg viewBox="0 0 24 24"><path d="M6.4 8.6 12 14.2l5.6-5.6L19 10l-7 7-7-7 1.4-1.4Z"/></svg>',
    more: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
    lyrics: '<svg viewBox="0 0 24 24"><path d="M4 5h11v2H4V5Zm0 4h11v2H4V9Zm0 4h7v2H4v-2Zm13-4h3v2h-2v6.5a2.5 2.5 0 1 1-2-2.45V9h1Z"/></svg>',
    queue: '<svg viewBox="0 0 24 24"><path d="M4 6h12v2H4V6Zm0 5h12v2H4v-2Zm0 5h8v2H4v-2Zm13 0 5-3v6l-5-3Z"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="M11 7v10l-7-5 7-5Zm9 0v10l-7-5 7-5Z"/></svg>',
    chat: '<svg viewBox="0 0 24 24"><path d="M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H9l-5 4V5a1 1 0 0 1 1-1Z"/></svg>',
    mic: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0h-2a4 4 0 0 1-8 0H6Zm5 7h2v3h-2z"/></svg>',
  };

  const builders = { openlive, toktop, talkable, eighth, stickers };
  document.querySelectorAll(".demo[data-demo]").forEach(root => {
    const fn = builders[root.dataset.demo];
    if (fn) { try { fn(root); touch(root); } catch (e) { console.error(e); } }
  });

  /* ==================================================================== openlive */
  function openlive(root) {
    // The demo data from openlive's own screenshots.
    const P = { TW: ["Twitch", "#b39ddb"], KI: ["Kick", "#7be36a"], YT: ["YouTube", "#f47c7c"] };
    const rows = [
      [1, "KI", "EmberFox", "Just Chatting", "#a5d68f", 6100, 307, "late night talk show · call-ins open"],
      [1, "TW", "LunaCodes", "Software and Game Development", "#f4a98a", 2200, 214, "writing a tiny game engine in Rust, chill vibes"],
      [0, "TW", "SaltySpoon", "Just Chatting", "#a5d68f", 69920, 477, "reacting to your worst kitchen fails"],
      [0, "TW", "Noctua_GG", "League of Legends", "#7fb2ff", 40200, 49, "climbing to challenger · !duo !setup"],
      [0, "TW", "TacticalMoth", "Counter-Strike", "#7fb2ff", 28400, 310, "FACEIT level 10 grind, road to 4k elo"],
      [0, "TW", "PixelHarbor", "Minecraft", "#a5d68f", 18100, 497, "hardcore day 212 · building the sky bridge"],
      [0, "TW", "MarrowMage", "Elden Ring", "#f2cc8f", 13300, 226, "no-hit run, boss 7 of 12"],
      [0, "YT", "Cozy Beats Radio", "Music", "#c3a6ff", 9400, 511, "lofi radio 24/7 — beats to study to"],
      [0, "TW", "CloudLantern", "Valorant", "#a5d68f", 8700, 42, "ranked with the squad"],
      [0, "TW", "QuietFox", "Chess", "#d6deeb", 5600, 121, "blitz with viewers · rated 2300+"],
      [0, "YT", "StarWatch Live", "Science & Technology", "#c3a6ff", 3200, 35, "rocket launch coverage — T-minus 40 min"],
      [0, "TW", "Vantablock", "Speedrunning", "#7fb2ff", 3000, 56, "any% WR attempts — 2 seconds off"],
      [0, "KI", "RutaLibre", "IRL", "#f47c7c", 2100, 215, "caminando por Lisboa en directo"],
      [0, "TW", "Drift_Kana", "Art", "#c3a6ff", 1700, 294, "painting your pets · commissions open"],
      [0, "TW", "RiverBard", "Music", "#c3a6ff", 980, 60, "lofi piano requests"],
      [0, "TW", "OrbitalPanda", "Kerbal Space Program", "#f4a98a", 616, 135, "landing on every moon, part 3"],
    ].map(([fav, p, ch, cat, cc, v, up, title]) => ({ fav: !!fav, p, ch, cat, cc, v, up, title }));
    const on = { TW: true, KI: true, YT: true };
    let filter = "", sortKey = null, sortDir = -1, sel = "SaltySpoon";
    const fmtV = v => v >= 10000 ? Math.round(v / 1000) + "k" : v >= 1000 ? (v / 1000).toFixed(1) + "k" : String(v);
    const fmtUp = m => (m >= 60 ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m` : `${m}m`);

    root.innerHTML = `
      <div class="tui ol" tabindex="0" aria-label="openlive demo. Arrow keys to move, Enter to watch, f favourite, t k y platforms, slash to filter.">
        <div class="tui-bar">openlive</div>
        <div class="tui-head"><span class="brand">◈ openlive</span>
          <button class="pf tw on" data-p="TW" title="t"><i></i>Twitch</button>
          <button class="pf ki on" data-p="KI" title="k"><i></i>Kick</button>
          <button class="pf yt on" data-p="YT" title="y"><i></i>YouTube</button>
          <span class="dim hide-s">demo_viewer</span><span class="dim nlive"></span><span class="amber hide-s">demo data</span>
          <span class="clock">✓ ${hhmm()}</span></div>
        <div class="tui-tabs"><button class="on">Live</button><button>Following</button><button>Browse</button><button>Search</button><button>Settings</button></div>
        <div class="ol-panel"><span class="legend">LIVE</span>
          <input class="ol-filter" placeholder="/ filter by channel, game or title" aria-label="Filter by channel, game or title" spellcheck="false">
          <div class="ol-table" data-wheel></div></div>
        <div class="tui-status ol-status"></div>
        <div class="tui-keys"><span><b>enter</b>Watch</span><span><b>f</b>Favourite</span><span><b>/</b>Search</span><span><b>t k y</b>Platforms</span><span class="hide-s"><b>click</b>a header to sort</span></div>
        <div class="ol-player" hidden>
          <div class="ol-video"><div class="stream"></div><button class="ol-close">✕ <span class="dim">q</span></button>
            <div class="who"></div><div class="what"></div><div class="behind"></div></div>
          <div class="ol-chat" style="position:relative"><span class="title">CHAT</span></div>
          <div class="ol-ctrl">
            <button class="ico pp" title="space">${icon.pause}</button>
            <button class="ico back" title="← rewind 30 s">${icon.back}</button>
            <span class="ol-time"></span>
            <div class="ol-track"><i class="fill"></i><i class="knob"></i></div>
            <button class="ol-livepill on" title="End"><i></i>LIVE</button>
            <button class="ico chatb" title="c chat">${icon.chat}</button>
          </div>
        </div>
      </div>
      <span class="demo-hint">click a channel to watch it</span>
      <span class="viz-label">illustration · openlive's demo data</span>`;

    const tui = q(".tui", root), table = q(".ol-table", root), status = q(".ol-status", root), input = q(".ol-filter", root);
    const player = q(".ol-player", root);

    function visibleRows() {
      let r = rows.filter(x => on[x.p] && (!filter || (x.ch + " " + x.cat + " " + x.title).toLowerCase().includes(filter)));
      const key = sortKey;
      r = r.slice().sort((a, b) => {
        if (!key) return (b.fav - a.fav) || (b.v - a.v);
        const A = a[key], B = b[key];
        return (typeof A === "number" ? A - B : String(A).localeCompare(B)) * sortDir;
      });
      return r;
    }
    function render() {
      const r = visibleRows();
      if (!r.find(x => x.ch === sel) && r[0]) sel = r[0].ch;
      const head = [["ch", "Channel"], ["cat", "Category"], ["v", "Viewers"], ["up", "Uptime"], ["title", "Title"]]
        .map(([k, l]) => `<button data-sort="${k}" class="${sortKey === k ? "sorted" : ""} ${k === "v" || k === "up" ? "r" : ""}">${l}${sortKey === k ? (sortDir > 0 ? " ▲" : " ▼") : ""}</button>`).join("");
      table.innerHTML = `<div class="ol-row head"><span></span><span></span><span></span>${head}</div>` +
        (r.length ? r.map(x => `<div class="ol-row${x.ch === sel ? " sel" : ""}" data-ch="${esc(x.ch)}">
          <span class="star">${x.fav ? "★" : ""}</span><span class="p ${x.p}">${x.p}</span><span class="dot">●</span>
          <span class="ch">${esc(x.ch)}</span><span style="color:${x.cc}">${esc(x.cat)}</span>
          <span class="r">${fmtV(x.v)}</span><span class="r">${fmtUp(x.up)}</span><span>${esc(x.title)}</span></div>`).join("")
          : `<div class="ol-empty">No one live matches “${esc(filter)}”.</div>`);
      q(".nlive", root).textContent = `${r.length} live now`;
      const s = rows.find(x => x.ch === sel);
      status.innerHTML = s && r.length ? `<b>${esc(s.ch)}</b> <span style="color:${P[s.p][1]}">${P[s.p][0]}</span> <span class="live">● live</span> <span style="color:${s.cc}">${esc(s.cat)}</span> <b>${s.v.toLocaleString("en")}</b> viewers <span class="dim">for ${fmtUp(s.up)}</span><br>${esc(s.title)}` : "&nbsp;";
      q(".ol-row.sel", table)?.scrollIntoView({ block: "nearest" });
    }
    function move(d) { const r = visibleRows(), i = r.findIndex(x => x.ch === sel); const n = r[Math.max(0, Math.min(r.length - 1, i + d))]; if (n) { sel = n.ch; render(); } }
    function togglePlat(p) { on[p] = !on[p]; q(`.pf[data-p="${p}"]`, root).classList.toggle("on", on[p]); render(); }

    table.addEventListener("click", e => {
      const h = e.target.closest("[data-sort]");
      if (h) { const k = h.dataset.sort; if (sortKey === k) { if (sortDir === (k === "v" || k === "up" ? 1 : -1)) sortKey = null; else sortDir = -sortDir; } else { sortKey = k; sortDir = k === "v" || k === "up" ? -1 : 1; } return render(); }
      const row = e.target.closest(".ol-row[data-ch]");
      if (!row) return;
      if (sel === row.dataset.ch || e.detail > 1) { sel = row.dataset.ch; render(); watch(); } else { sel = row.dataset.ch; render(); watch(); }
    });
    qa(".pf", root).forEach(b => b.addEventListener("click", () => togglePlat(b.dataset.p)));
    qa(".tui-tabs button", root).forEach((b, i) => b.addEventListener("click", () => {
      if (i) { status.innerHTML = `<span class="amber">${b.textContent}</span> <span class="dim">lives in the real app (press ${i + 1} there). This demo keeps the Live tab.</span><br>&nbsp;`; }
      else render();
    }));
    input.addEventListener("input", () => { filter = input.value.trim().toLowerCase(); render(); });
    input.addEventListener("keydown", e => { if (e.key === "Escape" || e.key === "Enter") { e.stopPropagation(); tui.focus(); } if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); move(e.key === "ArrowDown" ? 1 : -1); } });

    /* --- the player --- */
    let st = null, chatTimer = 0, tick = 0;
    const users = [["mossy_owl", "#a5d68f"], ["bytewitch", "#c3a6ff"], ["kettle", "#f4a98a"], ["northwind", "#7fb2ff"], ["pancake_dev", "#f2cc8f"], ["lumen", "#63d3c4"], ["quietstorm", "#f47c7c"]];
    const lines = ["hi chat 👋", "first time here, love the vibe", "LET'S GO", "clip that", "how long have you been live?", "the music is so good today", "gg", "😂😂", "wait what just happened", "hello from Spain!", "you got this", "rewind that please", "W", "this is so relaxing", "is that a new setup?"];
    function fmtT(s) { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return `${h}:${String(m).padStart(2, "0")}:${String(x).padStart(2, "0")}`; }
    function paint() {
      const behind = st.total - st.pos, live = behind < 2;
      q(".ol-track", player).style.setProperty("--p", `${(st.pos / st.total) * 100}%`);
      q(".ol-time", player).textContent = live ? fmtT(st.total) : `−${fmtT(behind)}`;
      q(".ol-livepill", player).classList.toggle("on", live);
      q(".behind", player).textContent = live ? "" : `${fmtT(behind)} behind live · End to return`;
      q(".pp", player).innerHTML = st.paused ? icon.play : icon.pause;
    }
    function addChat() {
      const c = q(".ol-chat", player), [u, col] = users[Math.floor(Math.random() * users.length)];
      const p = document.createElement("p"); p.innerHTML = `<b style="color:${col}">${u}</b>: ${esc(lines[Math.floor(Math.random() * lines.length)])}`;
      c.append(p); while (c.children.length > 26) c.children[1].remove();
    }
    function watch() {
      const s = rows.find(x => x.ch === sel); if (!s) return;
      st = { s, total: s.up * 60, pos: s.up * 60, paused: false, chat: false };
      q(".who", player).textContent = s.ch;
      q(".what", player).textContent = `${s.cat} · ${s.title}`;
      q(".stream", player).style.cssText = `--c1:${s.cc};--c2:${P[s.p][1]}`;
      qa(".ol-chat p", player).forEach(p => p.remove());
      player.classList.remove("chat");
      player.hidden = false; paint(); tui.focus({ preventScroll: true });
      clearInterval(tick); tick = setInterval(() => { st.total += 1; if (!st.paused) st.pos += 1; paint(); }, 1000);
    }
    function close() { player.hidden = true; clearInterval(tick); clearInterval(chatTimer); }
    function toggleChat() {
      if (st.s.p !== "TW") { q(".behind", player).textContent = `${P[st.s.p][0]} chat pops out in your browser (c). The sidebar is for Twitch.`; return; }
      st.chat = !st.chat; player.classList.toggle("chat", st.chat);
      clearInterval(chatTimer); if (st.chat) { for (let i = 0; i < 6; i++) addChat(); chatTimer = setInterval(addChat, 1100); }
    }
    const rewind = () => { st.pos = Math.max(0, st.pos - 30); paint(); };
    const goLive = () => { st.pos = st.total; st.paused = false; paint(); };
    q(".ol-close", player).addEventListener("click", close);
    q(".pp", player).addEventListener("click", () => { st.paused = !st.paused; paint(); });
    q(".back", player).addEventListener("click", rewind);
    q(".ol-livepill", player).addEventListener("click", goLive);
    q(".chatb", player).addEventListener("click", toggleChat);
    const track = q(".ol-track", player);
    function seek(e) { const r = track.getBoundingClientRect(); st.pos = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * st.total; paint(); }
    track.addEventListener("pointerdown", e => { seek(e); track.setPointerCapture(e.pointerId); track.onpointermove = seek; });
    track.addEventListener("pointerup", () => (track.onpointermove = null));

    tui.addEventListener("keydown", e => {
      if (e.target === input) return;
      const k = e.key;
      if (!player.hidden) {
        if (k === "Escape" || k === "q") close();
        else if (k === "ArrowLeft") rewind();
        else if (k === "ArrowRight") { st.pos = Math.min(st.total, st.pos + 30); paint(); }
        else if (k === "End") goLive();
        else if (k === " ") { st.paused = !st.paused; paint(); }
        else if (k === "c") toggleChat();
        else return;
        return e.preventDefault();
      }
      if (k === "ArrowDown" || k === "j") move(1);
      else if (k === "ArrowUp") move(-1);
      else if (k === "Enter") watch();
      else if (k === "f") { const s = rows.find(x => x.ch === sel); if (s) { s.fav = !s.fav; render(); } }
      else if (k === "t") togglePlat("TW");
      else if (k === "k") togglePlat("KI");
      else if (k === "y") togglePlat("YT");
      else if (k === "/") input.focus();
      else return;
      e.preventDefault();
    });
    setInterval(() => { q(".clock", root).textContent = `✓ ${hhmm()}`; }, 15000);
    render();
  }

  /* ==================================================================== toktop */
  function toktop(root) {
    const SRC = [
      { id: "opencode", c: "#63d3c4", key: "o", base: 5.2, p: 0.7 },
      { id: "claude", c: "#f4a98a", key: "c", base: 11.5, p: 0.85 },
      { id: "codex", c: "#7fb2ff", key: "x", base: 3.1, p: 0.45 },
      { id: "gemini", c: "#c3a6ff", key: "g", base: 2.4, p: 0.35 },
      { id: "cline", c: "#a5d68f", key: "l", base: 2.9, p: 0.4 },
    ];
    const MODELS = [["claude-sonnet", "claude", .46], ["claude-haiku", "claude", .33], ["claude-opus", "claude", .21], ["qwen3-coder", "opencode", .55], ["deepseek-chat", "opencode", .45], ["gpt-codex", "codex", 1], ["gemini-pro", "gemini", .7], ["gemini-flash", "gemini", .3], ["claude-sonnet ", "cline", 1]];
    const rnd = seeded(20261203);
    const DAYS = 371, today = new Date(); today.setHours(12, 0, 0, 0);
    const days = [];
    for (let i = DAYS - 1; i >= 0; i--) {
      const d = new Date(today); d.setDate(d.getDate() - i);
      const wk = d.getDay() === 0 || d.getDay() === 6 ? 0.45 : 1, ramp = 0.25 + 0.75 * ((DAYS - i) / DAYS);
      const v = {};
      for (const s of SRC) v[s.id] = rnd() < s.p * (wk > 0.5 ? 1 : 0.6) ? Math.round(s.base * 1e6 * ramp * wk * Math.exp((rnd() - 0.5) * 1.6)) : 0;
      days.push({ d, v });
    }
    const off = new Set();
    let period = "30 days", tab = "Home";
    const periods = ["7 days", "30 days", "This month", "This year", "All"];
    const sum = v => SRC.reduce((a, s) => a + (off.has(s.id) ? 0 : v[s.id]), 0);
    const M = n => n >= 1e9 ? (n / 1e9).toFixed(2) + "B" : n >= 1e6 ? (n / 1e6).toFixed(n >= 1e8 ? 1 : 2) + "M" : n >= 1e3 ? (n / 1e3).toFixed(1) + "k" : String(n);
    const dayName = d => d.toLocaleDateString("en", { weekday: "short", month: "short", day: "numeric" });

    root.innerHTML = `
      <div class="tui tk" tabindex="0" aria-label="toktop demo. p changes the period; o c x g l switch sources; left and right change tab.">
        <div class="tui-bar">toktop</div>
        <div class="tui-head"><span class="brand">◈ toktop</span>
          <span class="period">${periods.map(p => `<button data-p="${p}" class="${p === period ? "on" : ""}">${p}</button>`).join("")}</span>
          <span class="srcs">${SRC.map(s => `<button class="src" data-s="${s.id}" style="--c:${s.c}" title="${s.key}"><i></i>${s.id}</button>`).join(" ")}</span>
          <span class="clock">✓ ${hhmm()}</span></div>
        <div class="tui-tabs">${["Home", "Calendar", "Models", "Sessions", "Prices"].map(t => `<button data-t="${t}" class="${t === tab ? "on" : ""}">${t}</button>`).join("")}</div>
        <div class="tk-view"></div>
        <div class="tui-status tk-status"></div>
        <div class="tui-keys"><span><b>p</b>period</span><span><b>o/c/x/g/l</b>sources</span><span><b>← →</b>tabs</span><span class="hide-s"><b>hover</b>for details</span></div>
      </div>
      <span class="demo-hint">change the period, switch sources, hover the charts</span>
      <span class="viz-label">illustration · made-up numbers</span>`;
    const view = q(".tk-view", root), status = q(".tk-status", root);
    const hint = () => { status.innerHTML = `<span class="dim">hover a day or a bar for details · click a source to switch it off</span><br>&nbsp;`; };

    function bucket() {
      const n = { "7 days": 7, "30 days": 30, "This month": today.getDate() }[period];
      if (n) return days.slice(-n).map(x => ({ label: dayName(x.d), short: String(x.d.getDate()), v: x.v }));
      const groups = [], key = period === "All" ? (d => d.getFullYear() * 12 + d.getMonth()) : (d => Math.floor((d - new Date(today.getFullYear(), 0, 1)) / 6048e5));
      for (const x of days) {
        if (period === "This year" && x.d.getFullYear() !== today.getFullYear()) continue;
        const k = key(x.d); let g = groups[groups.length - 1];
        if (!g || g.k !== k) { g = { k, v: {}, label: period === "All" ? x.d.toLocaleDateString("en", { month: "long", year: "numeric" }) : `Week of ${dayName(x.d)}`, short: period === "All" ? x.d.toLocaleDateString("en", { month: "short" }) : "" }; groups.push(g); SRC.forEach(s => (g.v[s.id] = 0)); }
        SRC.forEach(s => (g.v[s.id] += x.v[s.id]));
      }
      return groups;
    }
    function detail(label, v) {
      return `<b>${label}</b>  ${sum(v).toLocaleString("en")} tokens  ` + SRC.filter(s => !off.has(s.id) && v[s.id]).map(s => `<span style="color:${s.c}">●</span> ${s.id} ${M(v[s.id])}`).join("  ");
    }
    function home() {
      const b = bucket(), tot = {}; SRC.forEach(s => (tot[s.id] = 0));
      b.forEach(x => SRC.forEach(s => (tot[s.id] += off.has(s.id) ? 0 : x.v[s.id])));
      const total = Object.values(tot).reduce((a, c) => a + c, 0);
      const daysIn = { "7 days": 7, "30 days": 30, "This month": today.getDate(), "This year": Math.ceil((today - new Date(today.getFullYear(), 0, 1)) / 864e5), All: DAYS }[period];
      const sessions = Math.max(1, Math.round(total / 4.39e6));
      const peak = days.slice(-daysIn).reduce((a, x) => (sum(x.v) > sum(a.v) ? x : a), days[days.length - 1]);
      const max = Math.max(1, ...b.map(x => sum(x.v)));
      // heatmap: 53 weeks, Monday on top
      const heat = days.slice(-53 * 7);
      const vals = heat.map(x => sum(x.v)).filter(Boolean).sort((a, c) => a - c);
      const qn = p => vals[Math.floor(p * (vals.length - 1))] || 1;
      const lv = [qn(.25), qn(.5), qn(.75), qn(.92)], shades = ["#1a2335", "#243049", "#33487e", "#4a68b8", "#7fb2ff"];
      const shade = v => (v ? shades[1 + lv.filter(t => v > t).length > 4 ? 4 : 1 + lv.filter(t => v > t).length] : shades[0]);
      const months = []; for (let i = 11; i >= 0; i--) { const d = new Date(today); d.setMonth(d.getMonth() - i); months.push(d.toLocaleDateString("en", { month: "short" })); }
      const maxSrc = Math.max(1, ...Object.values(tot));
      view.innerHTML = `
        <div class="tk-kpis">
          <div class="tk-box first"><span class="legend">Tokens</span><b>${total.toLocaleString("en")}</b><span>${M(total)} · ${period.toLowerCase()}</span></div>
          <div class="tk-box"><span class="legend">Sessions</span><b>${sessions}</b><span>${M(total / sessions)} per session</span></div>
          <div class="tk-box third"><span class="legend">Daily average</span><b>${M(total / daysIn)}</b><span>peak ${M(sum(peak.v))} · ${peak.d.toLocaleDateString("en", { weekday: "short" })}</span></div>
        </div>
        <div class="tk-box"><span class="legend">Last year</span>
          <div class="tk-heat"><div class="days"><span>M</span><span></span><span>W</span><span></span><span>F</span><span></span><span></span></div>
          <div class="cells">${heat.map((x, i) => `<i data-i="${i}" style="--h:${shade(sum(x.v))}"></i>`).join("")}</div>
          <div class="months">${months.map(m => `<span>${m}</span>`).join("")}</div></div></div>
        <div class="tk-bottom">
          <div class="tk-box" style="display:flex;flex-direction:column"><span class="legend">Usage · ${period.toLowerCase()}</span>
            <div class="tk-chart">${b.map((x, i) => `<div class="col" data-i="${i}">${SRC.filter(s => !off.has(s.id)).map(s => `<i style="--c:${s.c};height:${(x.v[s.id] / max) * 100}%"></i>`).join("")}</div>`).join("")}</div></div>
          <div class="tk-box by"><span class="legend">By source</span><div class="tk-sources">${SRC.map(s => `<div style="--c:${s.c};--w:${(tot[s.id] / maxSrc) * 100}%;${off.has(s.id) ? "opacity:.3" : ""}"><i></i><span>${s.id}</span><b>${M(tot[s.id])}</b><u>${total ? Math.round((tot[s.id] / total) * 100) : 0}%</u><s></s></div>`).join("")}</div></div>
        </div>`;
      const cells = q(".cells", view);
      cells.addEventListener("pointerover", e => { const i = e.target.dataset.i; if (i != null) status.innerHTML = detail(dayName(heat[i].d), heat[i].v) + `<br><span class="dim">click a day to open it in the calendar (in the real app)</span>`; });
      q(".tk-chart", view).addEventListener("pointerover", e => { const c = e.target.closest(".col"); if (c) status.innerHTML = detail(b[c.dataset.i].label, b[c.dataset.i].v) + "<br>&nbsp;"; });
      view.onpointerleave = hint;
    }
    function models() {
      const tot = {}; SRC.forEach(s => (tot[s.id] = 0));
      bucket().forEach(x => SRC.forEach(s => (tot[s.id] += x.v[s.id])));
      const list = MODELS.filter(([, s]) => !off.has(s)).map(([m, s, f]) => [m.trim(), s, Math.round(tot[s] * f)]).sort((a, b) => b[2] - a[2]);
      const max = Math.max(1, ...list.map(x => x[2]));
      view.innerHTML = `<div class="tk-box" style="flex:1;overflow:hidden"><span class="legend">Models · ${period.toLowerCase()}</span>
        <table class="tk-models"><tr><th>Model</th><th>Source</th><th style="text-align:right">Tokens</th><th style="width:35%"></th></tr>
        ${list.map(([m, s, n]) => { const c = SRC.find(x => x.id === s).c; return `<tr><td>${m}</td><td style="color:${c}">${s}</td><td class="n">${M(n)}</td><td><s style="--c:${c};--w:${(n / max) * 100}%"></s></td></tr>`; }).join("")}</table></div>`;
    }
    function render() {
      qa(".period button", root).forEach(b => b.classList.toggle("on", b.dataset.p === period));
      qa(".tui-tabs button", root).forEach(b => b.classList.toggle("on", b.dataset.t === tab));
      qa(".src", root).forEach(b => b.classList.toggle("off", off.has(b.dataset.s)));
      if (tab === "Home") home();
      else if (tab === "Models") models();
      else view.innerHTML = `<div class="tk-soon"><div><span class="amber">${tab}</span> is in the real app.<br><span class="dim">This demo keeps Home and Models.</span></div></div>`;
      hint();
    }
    qa(".period button", root).forEach(b => b.addEventListener("click", () => { period = b.dataset.p; render(); }));
    qa(".src", root).forEach(b => b.addEventListener("click", () => { off.has(b.dataset.s) ? off.delete(b.dataset.s) : off.add(b.dataset.s); if (off.size === SRC.length) off.delete(b.dataset.s); render(); }));
    qa(".tui-tabs button", root).forEach(b => b.addEventListener("click", () => { tab = b.dataset.t; render(); }));
    q(".tui", root).addEventListener("keydown", e => {
      const tabs = ["Home", "Calendar", "Models", "Sessions", "Prices"];
      if (e.key === "p") period = periods[(periods.indexOf(period) + 1) % periods.length];
      else if (e.key === "ArrowRight" || e.key === "ArrowLeft") tab = tabs[(tabs.indexOf(tab) + (e.key === "ArrowRight" ? 1 : 4)) % 5];
      else { const s = SRC.find(x => x.key === e.key); if (!s) return; off.has(s.id) ? off.delete(s.id) : off.add(s.id); if (off.size === SRC.length) off.delete(s.id); }
      e.preventDefault(); render();
    });
    setInterval(() => { q(".clock", root).textContent = `✓ ${hhmm()}`; }, 15000);
    render();
  }

  /* ==================================================================== talkable */
  function talkable(root) {
    const phrases = [
      { raw: "um so the design review moves to thursday at five", pol: "The design review moves to Thursday at 5.", es: "La revisión de diseño pasa al jueves a las 5." },
      { raw: "remind me to send the invoice to marta tomorrow morning", pol: "Remind me to send the invoice to Marta tomorrow morning.", es: "Recuérdame enviar la factura a Marta mañana por la mañana." },
      { raw: "okay so the bug only happens when the window is like really small", pol: "The bug only happens when the window is very small.", es: "El error solo ocurre cuando la ventana es muy pequeña." },
      { raw: "buy oat milk coffee and uh batteries for the keyboard", pol: "Buy oat milk, coffee and batteries for the keyboard.", es: "Comprar leche de avena, café y pilas para el teclado." },
    ];
    let n = 0, polish = true, translate = false, state = "idle", words = 0, wordTimer = 0, autoDone = false;
    root.innerHTML = `
      <div class="tb-desk" tabindex="0" aria-label="talkable demo. Press and hold the button, or hold Space, to dictate.">
        <div class="tb-menu"><b>Notes</b><span>File</span><span>Edit</span><span>Format</span><span class="r">${icon.mic.replace("<svg", '<svg class="mic"')}<span class="clock">${hhmm()}</span></span></div>
        <div class="tb-win"><div class="tb-win-bar">Notes — This week</div>
          <div class="tb-doc" data-wheel><h4>This week</h4><p>Dictated with talkable, typed where the cursor is:</p><p class="cur"><span class="tb-caret"></span></p></div></div>
        <div class="tb-hud" aria-live="polite"><span class="dot"></span><div class="txt"><span class="line">Ready</span></div></div>
        <div class="tb-side">
          <button class="tb-hold"><kbd>hold</kbd><small>press and hold to talk</small></button>
          <button class="tb-opt pol on" aria-pressed="true">AI polish <span class="sw"></span></button>
          <button class="tb-opt tr" aria-pressed="false">Translate → ES <span class="sw"></span></button>
        </div>
      </div>
      <span class="demo-hint">press and hold the button (or Space)</span>
      <span class="viz-label">illustration · no microphone used</span>`;
    const desk = q(".tb-desk", root), hud = q(".tb-hud", root), line = q(".line", root), txt = q(".txt", root), hold = q(".tb-hold", root), doc = q(".tb-doc", root), mic = q(".mic", root);
    function setHud(kind, text, live = false) { hud.className = `tb-hud show ${kind}`; line.textContent = text; txt.classList.toggle("live", live); }
    function hideHud(ms) { setTimeout(() => { if (state === "idle") hud.classList.remove("show"); }, ms); }
    function start() {
      if (state !== "idle") return;
      state = "rec"; words = 0; hold.classList.add("down"); mic.classList.add("rec");
      setHud("recording", "Listening…");
      const p = phrases[n % phrases.length].raw.split(" ");
      clearInterval(wordTimer);
      wordTimer = setInterval(() => { if (words < p.length) { words++; setHud("recording", p.slice(0, words).join(" "), true); } }, 230);
    }
    async function stop() {
      if (state !== "rec") return;
      clearInterval(wordTimer); hold.classList.remove("down"); mic.classList.remove("rec");
      if (words < 2) { state = "idle"; setHud("error", "Didn't hear anything."); return hideHud(1600); }
      state = "busy";
      const ph = phrases[n % phrases.length], full = words >= ph.raw.split(" ").length;
      setHud("busy", "Transcribing…"); await wait(700);
      let out = full ? ph.raw : ph.raw.split(" ").slice(0, words).join(" ");
      if (polish) { setHud("polish", "Polishing with local AI…"); await wait(900); out = full ? ph.pol : out.replace(/^(um|okay|so)\s+/g, "").replace(/^\w/, c => c.toUpperCase()) + "."; }
      if (translate) { setHud("translate", "Translating offline…"); await wait(800); if (full) out = ph.es; }
      setHud("done", out);
      await typeInto(out);
      n++; state = "idle"; hideHud(1400);
    }
    async function typeInto(text) {
      const cur = q(".cur", doc), caret = q(".tb-caret", cur), span = document.createElement("span");
      span.className = "typed"; cur.insertBefore(span, caret);
      for (let i = 1; i <= text.length; i++) { span.textContent = text.slice(0, i); if (!reduce) await wait(14); }
      const np = document.createElement("p"); np.className = "cur"; np.append(caret);
      cur.classList.remove("cur"); doc.append(np); doc.scrollTop = doc.scrollHeight;
      setTimeout(() => span.classList.add("settled"), 600);
      qa("p", doc).slice(2, -5).forEach(p => p.remove());
    }
    hold.addEventListener("pointerdown", e => { e.preventDefault(); hold.setPointerCapture(e.pointerId); start(); });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(ev => hold.addEventListener(ev, stop));
    desk.addEventListener("keydown", e => { if (e.key === " " && !e.repeat) { e.preventDefault(); start(); } else if (e.key === " ") e.preventDefault(); });
    desk.addEventListener("keyup", e => { if (e.key === " ") { e.preventDefault(); stop(); } });
    hold.addEventListener("click", e => e.preventDefault());
    q(".pol", root).addEventListener("click", e => { polish = !polish; e.currentTarget.classList.toggle("on", polish); e.currentTarget.setAttribute("aria-pressed", polish); });
    q(".tr", root).addEventListener("click", e => { translate = !translate; e.currentTarget.classList.toggle("on", translate); e.currentTarget.setAttribute("aria-pressed", translate); });
    // show it once by itself the first time it scrolls into view
    onVisible(root, async () => {
      if (autoDone || reduce || root.classList.contains("touched")) return;
      autoDone = true; await wait(900); if (root.classList.contains("touched")) return;
      start(); await wait(2500); stop();
    });
    setInterval(() => { q(".clock", root).textContent = hhmm(); }, 15000);
  }

  /* ==================================================================== 8th */
  function eighth(root) {
    const songs = [
      { t: "Paper Planets", a: "Nora Vale", al: "Low Orbit", c1: "#ff6b6b", c2: "#5b21b6", art: 0, d: 202, ly: ["folded the night into a paper plane", "threw it past the streetlight rain", "it caught the wind above the trains", "and wrote your name in a vapour chain", "we were small and it was enough", "the sky was cheap, the air was rough", "but every star was close enough", "to keep in a pocket, to carry up"] },
      { t: "Glasshouse", a: "The Quiet Hours", al: "Glasshouse", c1: "#2dd4bf", c2: "#1e3a8a", art: 1, d: 187, ly: ["morning walks in through the glass", "dust is dancing, let it pass", "every plant leans to the light", "so do I, so do I", "nothing here is meant to last", "that's the beauty of the glass", "you can see the weather coming", "and still choose to stay inside"] },
      { t: "Sunday Static", a: "Milo Reyes", al: "Static Bloom", c1: "#f59e0b", c2: "#9d174d", art: 2, d: 224, ly: ["the radio hums between the songs", "a little static, nothing wrong", "coffee's cold and the day is long", "and I don't mind, I don't mind", "turn the dial, find a voice", "somebody singing out of choice", "Sunday sounds like making noise", "and I don't mind at all"] },
      { t: "Night Bus", a: "Kaito & the Lanterns", al: "Last Stop", c1: "#60a5fa", c2: "#312e81", art: 3, d: 195, ly: ["window seat on the last night bus", "the city blinking just for us", "headphones on and the world can wait", "we'll be home, we'll be late", "orange lights in a sleepy row", "every stop that we don't know", "if it never ends, that's fine", "I've got this song and your hand in mine"] },
      { t: "Lemon Tide", a: "Inés Mar", al: "Saltwater", c1: "#facc15", c2: "#15803d", art: 4, d: 178, ly: ["salt in my hair and a lemon sky", "the tide comes in, we let it by", "sandals in hand, we walk the line", "where the water meets the time", "summer speaks in slower words", "listen close to the seabirds", "everything is gold and blue", "and nothing's left to do"] },
      { t: "Slow Fire", a: "Odd Weather", al: "Slow Fire", c1: "#fb7185", c2: "#7c2d12", art: 5, d: 241, ly: ["keep it low, keep it slow", "a fire you don't have to show", "warmth that doesn't need a name", "burning steady all the same", "hands around a coffee cup", "we don't need to light it up", "some things grow by staying small", "slow fire, that's all"] },
    ];
    const artCss = s => {
      const { c1, c2 } = s;
      return [
        `radial-gradient(circle at 50% 62%, #fff8 0 15%, transparent 15.5%), radial-gradient(circle at 50% 62%, ${c1} 0 24%, transparent 24.5%), linear-gradient(180deg, ${c2} 0 62%, #0b0b0d 62% 64%, ${c1}55 64%)`,
        `repeating-radial-gradient(circle at 30% 70%, ${c1} 0 6%, ${c2} 6% 12%)`,
        `repeating-linear-gradient(135deg, ${c1} 0 10%, ${c2} 10% 20%, #fdf2d8 20% 23%)`,
        `radial-gradient(circle at 70% 30%, #fff 0 2%, transparent 2.5%), radial-gradient(circle at 25% 20%, #fff 0 1.2%, transparent 1.6%), conic-gradient(from 200deg at 50% 110%, ${c2}, ${c1}, ${c2})`,
        `radial-gradient(40% 40% at 30% 35%, ${c1} 0 98%, transparent), radial-gradient(35% 35% at 70% 65%, #fff6 0 98%, transparent), linear-gradient(160deg, ${c2}, ${c1})`,
        `radial-gradient(circle, ${c1} 0 22%, transparent 23%) 0 0 / 25% 25%, linear-gradient(${c2}, ${c2})`,
      ][s.art];
    };
    let i = 0, pos = 0, playing = false, shuffle = false, repeat = false, visible = false, lastLine = -1;
    const LINE = 5; // seconds per lyric line in the demo
    root.innerHTML = `
      <div class="e8 paused" style="--a1:${songs[0].c1};--a2:${songs[0].c2}">
        <div class="e8-lib"><h5>Albums <small>${songs.length} albums</small></h5>
          <div class="e8-grid">${songs.map((s, k) => `<button data-k="${k}"><span class="art" style="background:${artCss(s)}"></span><b>${esc(s.al)}</b><span>${esc(s.a)}</span></button>`).join("")}</div></div>
        <div class="e8-phone" tabindex="0" aria-label="8th demo. Space plays or pauses, arrows skip, l opens the lyrics.">
          <div class="e8-aura"></div>
          <div class="e8-sb"><span class="clock">${hhmm()}</span><span>▮▮▮ ◔</span></div>
          <div class="e8-head"><button class="e8-glass" aria-label="Minimise">${icon.down}</button>
            <div class="e8-from"><small>PLAYING FROM</small><b class="al"></b></div><button class="e8-glass" aria-label="More">${icon.more}</button></div>
          <div class="e8-stage"><div class="e8-cover"></div><div class="e8-lyrics" data-wheel><div></div></div></div>
          <div class="e8-meta"><div style="min-width:0"><b class="t"></b><span class="a"></span></div></div>
          <div class="e8-seek"><div class="bar"><i></i></div><div class="e8-times"><span class="cur">0:00</span><span class="dur"></span></div></div>
          <div class="e8-tr"><button class="e8-glass sh" aria-label="Shuffle">${icon.shuffle}</button><button class="skip prev" aria-label="Previous">${icon.prev}</button>
            <button class="big pp" aria-label="Play">${icon.play}</button><button class="skip next" aria-label="Next">${icon.next}</button><button class="e8-glass rp" aria-label="Repeat">${icon.repeat}</button></div>
          <div class="e8-pills"><button class="e8-pill ly">${icon.lyrics}Lyrics</button><button class="e8-pill qu">${icon.queue}Queue</button></div>
          <div class="e8-queue" data-wheel><h6>Up next <span class="dim">${songs.length} songs</span></h6><div class="list"></div></div>
        </div>
      </div>
      <span class="demo-hint">play, skip, open the lyrics</span>
      <span class="viz-label">illustration · made-up songs</span>`;
    const app = q(".e8", root), phone = q(".e8-phone", root), lyr = q(".e8-lyrics div", root);
    const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
    function load(k, keepPlaying = true) {
      i = (k + songs.length) % songs.length; pos = 0; lastLine = -1;
      const s = songs[i];
      app.style.setProperty("--a1", s.c1); app.style.setProperty("--a2", s.c2);
      q(".e8-cover", root).style.background = artCss(s);
      q(".t", root).textContent = s.t; q(".a", root).textContent = s.a; q(".al", root).textContent = s.al;
      q(".dur", root).textContent = mmss(s.d);
      lyr.innerHTML = s.ly.map((l, n) => `<p data-n="${n}">${esc(l)}</p>`).join("") + "<p>♪</p>";
      qa(".e8-grid button", root).forEach((b, n) => b.classList.toggle("on", n === i));
      q(".list", root).innerHTML = songs.map((x, n) => `<button data-k="${n}" class="${n === i ? "on" : ""}"><span class="art" style="background:${artCss(x)}"></span><span><b>${esc(x.t)}</b><span>${esc(x.a)}</span></span></button>`).join("");
      if (keepPlaying) setPlaying(playing); paint();
    }
    function setPlaying(v) { playing = v; app.classList.toggle("paused", !v); const b = q(".pp", root); b.innerHTML = v ? icon.pause : icon.play; b.setAttribute("aria-label", v ? "Pause" : "Play"); }
    function paint() {
      const s = songs[i];
      q(".e8-seek .bar", root).style.setProperty("--p", `${(pos / s.d) * 100}%`);
      q(".cur", root).textContent = mmss(pos);
      const n = Math.min(s.ly.length, Math.floor(pos / LINE));
      if (n !== lastLine) {
        lastLine = n;
        qa("p", lyr).forEach((p, k) => p.classList.toggle("on", k === n));
        const p = lyr.children[n]; if (p) lyr.style.transform = `translateY(${lyr.parentElement.clientHeight * 0.38 - p.offsetTop}px)`;
      }
    }
    function next(d = 1) { load(shuffle && d > 0 ? Math.floor(Math.random() * songs.length) : i + d); }
    q(".pp", root).addEventListener("click", () => setPlaying(!playing));
    q(".next", root).addEventListener("click", () => next(1));
    q(".prev", root).addEventListener("click", () => (pos > 3 ? (pos = 0, lastLine = -1, paint()) : next(-1)));
    q(".sh", root).addEventListener("click", e => { shuffle = !shuffle; e.currentTarget.classList.toggle("on", shuffle); });
    q(".rp", root).addEventListener("click", e => { repeat = !repeat; e.currentTarget.classList.toggle("on", repeat); });
    q(".ly", root).addEventListener("click", e => { app.classList.toggle("lyr"); app.classList.remove("queue"); e.currentTarget.classList.toggle("on", app.classList.contains("lyr")); q(".qu", root).classList.remove("on"); lastLine = -1; paint(); });
    q(".qu", root).addEventListener("click", e => { app.classList.toggle("queue"); e.currentTarget.classList.toggle("on", app.classList.contains("queue")); });
    q(".list", root).addEventListener("click", e => { const b = e.target.closest("[data-k]"); if (b) { load(+b.dataset.k); setPlaying(true); app.classList.remove("queue"); q(".qu", root).classList.remove("on"); } });
    q(".e8-grid", root).addEventListener("click", e => { const b = e.target.closest("[data-k]"); if (b) { load(+b.dataset.k); setPlaying(true); } });
    lyr.addEventListener("click", e => { const p = e.target.closest("[data-n]"); if (p) { pos = +p.dataset.n * LINE + 0.1; lastLine = -1; paint(); } });
    const seek = q(".e8-seek", root);
    const seekTo = e => { const r = q(".bar", seek).getBoundingClientRect(); pos = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * songs[i].d; lastLine = -1; paint(); };
    seek.addEventListener("pointerdown", e => { seekTo(e); seek.setPointerCapture(e.pointerId); seek.onpointermove = seekTo; });
    seek.addEventListener("pointerup", () => (seek.onpointermove = null));
    phone.addEventListener("keydown", e => {
      if (e.key === " ") setPlaying(!playing); else if (e.key === "ArrowRight") next(1); else if (e.key === "ArrowLeft") next(-1);
      else if (e.key === "l") q(".ly", root).click(); else return; e.preventDefault();
    });
    setInterval(() => {
      if (!playing || !visible) return;
      pos += 0.25;
      if (pos >= songs[i].d) { if (repeat) { pos = 0; lastLine = -1; } else return next(1); }
      paint();
    }, 250);
    setInterval(() => { q(".clock", root).textContent = hhmm(); }, 15000);
    let started = false;
    onVisible(root, () => { visible = true; if (!started && !reduce) { started = true; setPlaying(true); } }, () => (visible = false));
    load(0, false);
  }

  /* ==================================================================== wts-createstickers */
  function stickers(root) {
    const pup = bg => `<svg viewBox="${bg ? "0 0 160 120" : "16 22 128 98"}" aria-hidden="true">${bg ? `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6b989"/><stop offset="1" stop-color="#eaa2a0"/></linearGradient></defs><rect width="160" height="120" fill="url(#sky)"/><circle cx="122" cy="34" r="15" fill="#f8d98e"/><path d="M0 92 C40 76 70 100 110 86 S150 80 160 84 V120 H0Z" fill="#7d8ed8"/><path d="M0 104 C50 92 90 112 160 98 V120 H0Z" fill="#5a67b0"/>` : ""}
      <ellipse cx="80" cy="108" rx="30" ry="16" fill="#c48a5a"/><ellipse cx="60" cy="50" rx="10" ry="19" fill="#7a5236" transform="rotate(-28 60 50)"/><ellipse cx="100" cy="50" rx="10" ry="19" fill="#7a5236" transform="rotate(28 100 50)"/>
      <ellipse cx="80" cy="70" rx="24" ry="22" fill="#c48a5a"/><ellipse cx="80" cy="79" rx="11" ry="8" fill="#e6bb91"/><circle cx="71" cy="65" r="3.2" fill="#1b1408"/><circle cx="89" cy="65" r="3.2" fill="#1b1408"/><ellipse cx="80" cy="75" rx="4.2" ry="3" fill="#1b1408"/><path d="M76 81 q4 4 8 0" stroke="#1b1408" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`;
    const cat = bg => `<svg viewBox="${bg ? "0 0 160 120" : "30 18 100 102"}" aria-hidden="true">${bg ? `<rect width="160" height="120" fill="#9ec5b8"/><rect y="84" width="160" height="36" fill="#6f9c8d"/><rect x="18" y="20" width="34" height="44" rx="3" fill="#d9ebe4"/>` : ""}
      <ellipse cx="80" cy="104" rx="30" ry="18" fill="#6b7280"/><path d="M58 52 L60 28 L76 44Z M102 52 L100 28 L84 44Z" fill="#6b7280"/><ellipse cx="80" cy="64" rx="25" ry="21" fill="#6b7280"/>
      <circle cx="71" cy="61" r="4" fill="#facc15"/><circle cx="89" cy="61" r="4" fill="#facc15"/><circle cx="71" cy="61" r="1.6" fill="#111"/><circle cx="89" cy="61" r="1.6" fill="#111"/><path d="M77 70 h6 l-3 3z" fill="#fda4af"/><path d="M80 73 q-4 4 -8 2 M80 73 q4 4 8 2" stroke="#111" stroke-width="1.3" fill="none"/></svg>`;
    const sun = bg => `<svg viewBox="${bg ? "0 0 160 120" : "30 10 100 100"}" aria-hidden="true">${bg ? `<rect width="160" height="120" fill="#1e293b"/><circle cx="20" cy="20" r="1.5" fill="#fff"/><circle cx="140" cy="30" r="1.2" fill="#fff"/><circle cx="120" cy="100" r="1.4" fill="#fff"/>` : ""}
      <g transform="translate(80 60)">${Array.from({ length: 10 }, (_, k) => `<path d="M0 -46 L7 -32 L-7 -32Z" fill="#fbbf24" transform="rotate(${k * 36})"/>`).join("")}<circle r="30" fill="#fcd34d"/><circle cx="-10" cy="-5" r="3.5" fill="#1b1408"/><circle cx="10" cy="-5" r="3.5" fill="#1b1408"/><path d="M-11 8 q11 10 22 0" stroke="#1b1408" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="-18" cy="5" r="4" fill="#fb923c" opacity=".6"/><circle cx="18" cy="5" r="4" fill="#fb923c" opacity=".6"/></g></svg>`;
    root.innerHTML = `
      <div class="wa">
        <div class="wa-head"><span class="av">🎨</span><div><b>Sticker lab</b><span>Ana, Leo, you · the bot runs on your account</span></div></div>
        <div class="wa-msgs" data-wheel><span class="wa-day">Today</span>
          <div class="wa-b"><span class="who" style="color:#a5d68f">Leo</span>does the bot work with links too?<span class="t">10:39</span></div>
        </div>
        <div class="wa-compose"><div class="wa-acts">
          <button data-a="photo">📷 Ana sends a photo</button><button data-a="x">𝕏 Leo pastes an X link</button><button data-a="tiktok">🎵 Ana sends a TikTok</button><button data-a="crop">✂️ photo + “crop”</button>
        </div><div class="wa-input">Message</div></div>
      </div>
      <span class="demo-hint">pick something to send</span>
      <span class="viz-label">illustration · made-up people</span>`;
    const msgs = q(".wa-msgs", root), acts = qa(".wa-acts button", root);
    let clock = 41;
    const t = () => `10:${String(clock++ % 60).padStart(2, "0")}`;
    function add(html) { const d = document.createElement("div"); d.innerHTML = html.trim(); const n = d.firstElementChild; msgs.append(n); while (msgs.children.length > 16) msgs.children[1].remove(); msgs.scrollTo({ top: msgs.scrollHeight, behavior: reduce ? "auto" : "smooth" }); return n; }
    function react(msg, e) { let r = q(".re", msg); if (!r) { r = document.createElement("span"); r.className = "re"; msg.append(r); } r.textContent = e; r.style.animation = "none"; r.offsetWidth; r.style.animation = ""; }
    function busy(v) { acts.forEach(b => (b.disabled = v)); }
    const ana = '<span class="who">Ana</span>', leo = '<span class="who" style="color:#a5d68f">Leo</span>';
    async function sticker(svg, from, cls = "") { add(`<div class="wa-quote">${from}</div>`); await wait(80); return add(`<div class="wa-stk ${cls}">${svg}</div>`); }
    const flows = {
      async photo() {
        const m = add(`<div class="wa-b">${ana}<span class="wa-photo">${pup(true)}</span><span class="t">${t()}</span></div>`);
        await wait(500); react(m, "⏳"); await wait(1200); react(m, "✅");
        await sticker(pup(false), "Ana · 📷 Photo");
      },
      async crop() {
        const m = add(`<div class="wa-b">${ana}<span class="wa-photo">${cat(true)}</span>crop<span class="t">${t()}</span></div>`);
        await wait(500); react(m, "⏳"); await wait(1100); react(m, "✅");
        await sticker(cat(true), "Ana · 📷 crop", "square");
      },
      async x() {
        const m = add(`<div class="wa-b">${leo}<span class="lnk">https://x.com/someone/status/1864…</span><span class="t">${t()}</span></div>`);
        await wait(500); react(m, "⏳"); add(`<div class="wa-pill">X link → one sticker per photo</div>`);
        await wait(1400); react(m, "✅");
        await sticker(cat(false), "Leo · 🔗 x.com"); await wait(350); await sticker(sun(false), "Leo · 🔗 x.com");
      },
      async tiktok() {
        const m = add(`<div class="wa-b">${ana}<span class="lnk">https://www.tiktok.com/@someone/video/7312…</span><span class="t">${t()}</span></div>`);
        await wait(500); react(m, "⏳"); await wait(1100);
        const poll = add(`<div class="wa-b me wa-poll"><b>This video has sound. Keep it?</b><small>Select one</small><button data-v="1">🔊 Sound sticker <span></span></button><button data-v="0">🔇 Silent <span></span></button><span class="t">${t()}</span></div>`);
        const v = await new Promise(res => {
          qa("button", poll).forEach(b => b.addEventListener("click", () => res(b.dataset.v === "1"), { once: true }));
          setTimeout(() => res(true), 9000);
        });
        qa("button", poll).forEach(b => { b.disabled = true; if ((b.dataset.v === "1") === v) { b.classList.add("pick"); q("span", b).textContent = "✓"; } });
        await wait(900); react(m, "✅");
        const s = await sticker(sun(false), `Ana · 🎵 TikTok${v ? " · with sound" : ""}`, v ? "sound" : "");
        if (v) s.insertAdjacentHTML("beforeend", '<span class="wa-snd">🔊</span>');
      },
    };
    acts.forEach(b => b.addEventListener("click", async () => { busy(true); try { await flows[b.dataset.a](); } finally { busy(false); } }));
  }
})();
