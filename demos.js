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
  // Two phones running 8th's real screens: the library (left) and the player (right).
  // Layout, sizes and colours follow the Compose code; the songs and covers are made up.
  function eighth(root) {
    const L = {
      papers: ["folded the night into a paper plane", "threw it past the streetlight rain", "it caught the wind above the trains", "and wrote your name in a vapour chain", "we were small and it was enough", "the sky was cheap, the air was rough", "but every star was close enough", "to keep in a pocket, to carry up"],
      glass: ["morning walks in through the glass", "dust is dancing, let it pass", "every plant leans to the light", "so do I, so do I", "nothing here is meant to last", "that's the beauty of the glass", "you can see the weather coming", "and still choose to stay inside"],
      sunday: ["the radio hums between the songs", "a little static, nothing wrong", "coffee's cold and the day is long", "and I don't mind, I don't mind", "turn the dial, find a voice", "somebody singing out of choice", "Sunday sounds like making noise", "and I don't mind at all"],
      bus: ["window seat on the last night bus", "the city blinking just for us", "headphones on and the world can wait", "we'll be home, we'll be late", "orange lights in a sleepy row", "every stop that we don't know", "if it never ends, that's fine", "I've got this song and your hand in mine"],
      lemon: ["salt in my hair and a lemon sky", "the tide comes in, we let it by", "sandals in hand, we walk the line", "where the water meets the time", "summer speaks in slower words", "listen close to the seabirds", "everything is gold and blue", "and nothing's left to do"],
      fire: ["keep it low, keep it slow", "a fire you don't have to show", "warmth that doesn't need a name", "burning steady all the same", "hands around a coffee cup", "we don't need to light it up", "some things grow by staying small", "slow fire, that's all"],
      field: ["tractor lights across the hill", "the modem hums, the night is still", "we wired the barn with paper stars", "and played the radio in the cars", "nobody here has heard of us", "and honestly that's fine by us", "the crickets keep a perfect time", "we borrow it for every line"],
      grey: ["the kettle sings before I do", "the window's painted grey and blue", "a pencil sketch of yesterday", "I leave it there, I let it stay", "no colour yet, no need to rush", "the morning speaks a little hush", "and every shade of grey I know", "is just the light before the glow"],
      copper: ["copper sun on the harbour wall", "the gulls are loud, they know it all", "we split an orange on the pier", "and wait for evening to appear", "the lighthouse blinks a slower song", "we hum along, we hum along", "if the tide comes for our shoes", "we'll just walk home with nothing to lose"],
    };
    // album, artist, main colour, second colour, cover style, tracks [title, seconds, lyrics?, artist?]
    const albums = [
      ["Low Orbit", "Nora Vale", "#ff6b6b", "#5b21b6", 0, [["Paper Planets", 202, L.papers], ["Gravity Well", 187], ["Satellites", 214]]],
      ["Glasshouse", "The Quiet Hours", "#2dd4bf", "#1e3a8a", 1, [["Glasshouse", 187, L.glass], ["Fern Light", 176], ["Condensation", 231]]],
      ["Static Bloom", "Milo Reyes", "#f59e0b", "#9d174d", 2, [["Sunday Static", 224, L.sunday], ["Dial Tone", 198], ["Pollen", 205]]],
      ["Last Stop", "Kaito & the Lanterns", "#60a5fa", "#312e81", 3, [["Night Bus", 195, L.bus], ["Terminal", 210], ["Overpass", 183]]],
      ["Saltwater", "Inés Mar", "#facc15", "#15803d", 4, [["Lemon Tide", 178, L.lemon], ["Seabirds", 192], ["Low Sun", 220]]],
      ["Slow Fire", "Odd Weather", "#fb7185", "#7c2d12", 5, [["Slow Fire", 241, L.fire], ["Embers", 204], ["Woodsmoke", 189]]],
      ["Neon Pastoral", "Juno Park", "#a78bfa", "#0f766e", 6, [["Field Lights", 199, L.field, "Juno Park feat. Ash"], ["Field Notes", 181], ["Afterglow", 226]]],
      ["Paper Moons", "Ada Lune", "#e5e7eb", "#3f3f46", 7, [["Grey Morning", 207, L.grey], ["Pencil", 174], ["Moth", 196]]],
      ["Copper Coast", "Rafa Solís", "#fb923c", "#1e293b", 8, [["Copper Coast", 216, L.copper], ["Lighthouse", 201], ["Undertow", 238]]],
      ["Blue Hour", "Mara Kell", "#38bdf8", "#0c4a6e", 9, [["Blue Hour", 212], ["Streetlamp", 185], ["Five to Six", 197]]],
      ["Orchard", "Fennel & Rye", "#84cc16", "#78350f", 10, [["Windfall", 190], ["Cider", 203], ["Ladder", 176]]],
      ["Midnight Arcade", "Pixel Saints", "#f472b6", "#1e1b4b", 11, [["Insert Coin", 168], ["High Score", 209], ["Continue?", 181]]],
    ].map(([al, a, c1, c2, art, tr], ai) => ({ ai, al, a, c1, c2, art, tr }));
    const S = [];
    albums.forEach(A => { A.ids = A.tr.map(([t, d, ly, a]) => (S.push({ id: S.length, t, d, ly, a: a || A.a, A }), S.length - 1)); });
    const byTitle = t => S.find(s => s.t === t).id;
    const playlists = [
      ["Late drives", ["Night Bus", "Copper Coast", "Slow Fire", "Overpass", "Undertow", "Terminal"]],
      ["Sunday morning", ["Sunday Static", "Grey Morning", "Glasshouse", "Lemon Tide"]],
      ["Focus", ["Satellites", "Fern Light", "Pencil", "Field Notes", "Dial Tone", "Moth", "Low Sun"]],
    ].map(([n, ts]) => ({ n, ids: ts.map(byTitle) }));

    const artCss = A => {
      const { c1, c2 } = A;
      return [
        `radial-gradient(circle at 50% 62%, #fff8 0 15%, transparent 15.5%), radial-gradient(circle at 50% 62%, ${c1} 0 24%, transparent 24.5%), linear-gradient(180deg, ${c2} 0 62%, #0b0b0d 62% 64%, ${c1}55 64%)`,
        `repeating-radial-gradient(circle at 30% 70%, ${c1} 0 6%, ${c2} 6% 12%)`,
        `repeating-linear-gradient(135deg, ${c1} 0 10%, ${c2} 10% 20%, #fdf2d8 20% 23%)`,
        `radial-gradient(circle at 70% 30%, #fff 0 2%, transparent 2.5%), radial-gradient(circle at 25% 20%, #fff 0 1.2%, transparent 1.6%), conic-gradient(from 200deg at 50% 110%, ${c2}, ${c1}, ${c2})`,
        `radial-gradient(40% 40% at 30% 35%, ${c1} 0 98%, transparent), radial-gradient(35% 35% at 70% 65%, #fff6 0 98%, transparent), linear-gradient(160deg, ${c2}, ${c1})`,
        `radial-gradient(circle, ${c1} 0 22%, transparent 23%) 0 0 / 25% 25%, linear-gradient(${c2}, ${c2})`,
        `radial-gradient(circle at 50% 50%, #0b0b0d 0 9%, transparent 9.5%), conic-gradient(from 45deg, ${c1} 0 25%, ${c2} 0 50%, ${c1} 0 75%, ${c2} 0) 0 0 / 33.34% 33.34%`,
        `radial-gradient(circle at 62% 38%, #f4f4f5 0 17%, transparent 17.5%), radial-gradient(circle at 55% 43%, #27272a 0 20%, transparent 20.5%), radial-gradient(circle at 62% 38%, #fff3 0 24%, transparent 24.5%), linear-gradient(${c2}, #18181b)`,
        `radial-gradient(circle at 50% 58%, #fde68a 0 15%, transparent 15.5%), repeating-linear-gradient(180deg, transparent 0 4%, #ffffff1f 4% 5%) 0 100% / 100% 42% no-repeat, linear-gradient(180deg, ${c1} 0 58%, ${c2} 58%)`,
        `linear-gradient(transparent 63%, #e0f2fe 63% 64%, transparent 64%), radial-gradient(130% 70% at 50% 100%, ${c1} 0 25%, transparent 62%), linear-gradient(${c2}, #020617)`,
        `radial-gradient(circle at 30% 38%, ${c1} 0 12%, transparent 12.5%), radial-gradient(circle at 66% 52%, ${c1} 0 10%, transparent 10.5%), radial-gradient(circle at 44% 74%, #f59e0b 0 9%, transparent 9.5%), linear-gradient(135deg, #fef3c7, #fcd9a8)`,
        `linear-gradient(transparent 56%, ${c1} 56% 58%, transparent 58%), repeating-linear-gradient(90deg, transparent 0 9%, ${c1}40 9% 10%), repeating-linear-gradient(0deg, transparent 0 9%, ${c1}40 9% 10%), linear-gradient(${c2}, #000)`,
      ][A.art];
    };
    // The aura is the cover's main colour; grey covers get a neutral grey (pickCoverColor).
    // The accent keeps the hue but is brightened to read on black (EighthTheme.accent).
    function hsv(hex) {
      const [r, g, b] = [1, 3, 5].map(k => parseInt(hex.slice(k, k + 2), 16) / 255);
      const mx = Math.max(r, g, b), d = mx - Math.min(r, g, b);
      let h = 0;
      if (d) { h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360; }
      return [h, mx ? d / mx : 0, mx];
    }
    const aura = A => (hsv(A.c1)[1] < 0.18 ? "#d1d1d6" : A.c1);
    function accent(A) {
      let [h, s, v] = hsv(A.c1);
      if (s < 0.18) return "#d1d1d6";
      s = Math.min(s, 0.75); v = Math.max(v, 0.85);
      const l = v * (1 - s / 2), sl = l === 0 || l === 1 ? 0 : (v - l) / Math.min(l, 1 - l);
      return `hsl(${h.toFixed(0)} ${(sl * 100).toFixed(0)}% ${(l * 100).toFixed(0)}%)`;
    }

    const I = {
      search: '<svg viewBox="0 0 24 24"><path d="M10 3a7 7 0 0 1 5.6 11.2l4.6 4.6-1.4 1.4-4.6-4.6A7 7 0 1 1 10 3Zm0 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z"/></svg>',
      dl: '<svg viewBox="0 0 24 24"><path d="M11 4h2v8.2l3.1-3.1 1.4 1.4L12 16l-5.5-5.5 1.4-1.4 3.1 3.1V4ZM5 18h14v2H5z"/></svg>',
      vmore: '<svg viewBox="0 0 24 24"><circle cx="12" cy="5.5" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="18.5" r="1.9"/></svg>',
      album: '<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18Zm0 6.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z"/></svg>',
      lists: '<svg viewBox="0 0 24 24"><path d="M3 6h12v2H3zm0 4h12v2H3zm0 4h8v2H3zm13-1v6l5-3z"/></svg>',
      check: '<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20Zm-1.2 13.6 6.3-6.3-1.4-1.4-4.9 4.9-2.3-2.3-1.4 1.4 3.7 3.7Z"/></svg>',
      chev: '<svg viewBox="0 0 24 24"><path d="M9.4 6.6 14.8 12l-5.4 5.4L8 16l4-4-4-4 1.4-1.4Z"/></svg>',
      person: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-6 8-6s8 2 8 6H4Z"/></svg>',
      x: '<svg viewBox="0 0 24 24"><path d="m6.4 5 5.6 5.6L17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19 5 17.6l5.6-5.6L5 6.4 6.4 5Z"/></svg>',
      plus: '<svg viewBox="0 0 24 24"><path d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z"/></svg>',
      minus: '<svg viewBox="0 0 24 24"><path d="M5 11h14v2H5z"/></svg>',
      reset: '<svg viewBox="0 0 24 24"><path d="M12 5V2L8 6l4 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7Z"/></svg>',
      one: '<svg viewBox="0 0 24 24"><path d="M7 7h10V4l4 4-4 4V9H7a2 2 0 0 0-2 2v1H3v-1a4 4 0 0 1 4-4Zm10 10H7v3l-4-4 4-4v3h10a2 2 0 0 0 2-2v-1h2v1a4 4 0 0 1-4 4Z"/><path d="M11.2 10.2h1.6v4.6h-1.4v-3.1l-.9.3V10.8z"/></svg>',
      disc: '<svg viewBox="0 0 24 24"><g transform="rotate(-38 12 12)"><ellipse cx="12" cy="12" rx="8.6" ry="6.6" fill="#fff"/><ellipse cx="12" cy="12" rx="2.9" ry="2.2" fill="var(--aura)"/><ellipse cx="12" cy="12" rx="1.1" ry=".85" fill="#fff"/></g></svg>',
      status: '<svg viewBox="0 0 54 12"><path d="M1 10h2v1H1zM5 8h2v3H5zM9 5h2v6H9zM13 2h2v9h-2z"/><path d="M20 5.2a8 8 0 0 1 11 0l-1.3 1.4a6 6 0 0 0-8.4 0L20 5.2Zm2.7 2.8a4.2 4.2 0 0 1 5.6 0L25.5 11 22.7 8Z"/><rect x="36" y="2" width="15" height="8.5" rx="2" fill="none" stroke="currentColor" stroke-width="1"/><rect x="37.6" y="3.6" width="10" height="5.3" rx=".8"/><rect x="52" y="4.6" width="1.4" height="3.3" rx=".6"/></svg>',
    };
    const eq = '<span class="eq"><i></i><i></i><i></i></span>';
    const sb = `<div class="e8-sb"><span class="clock">${hhmm()}</span><i class="cam"></i>${I.status}</div>`;
    const thumb = (A, cls = "th") => `<span class="${cls}" style="background:${artCss(A)}"></span>`;
    const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
    const seekHtml = `<div class="e8-seek"><div class="trk"><i></i></div><div class="times"><span class="cur">0:00</span><span class="dur">0:00</span></div></div>`;

    root.innerHTML = `
      <div class="e8">
        <div class="e8p lib"><div class="e8-scr">
          <div class="e8-lbd"><div class="art"></div></div>
          ${sb}
          <header class="e8-hd"><span class="logo">${I.disc}</span><b>8th</b><span class="sp"></span>
            <button class="selsh" aria-label="Shuffle the selected albums">${icon.shuffle}<small></small></button>
            <div class="e8-tb glass"><button class="b-search" aria-label="Search">${I.search}</button><button class="b-all" aria-label="Shuffle all">${icon.shuffle}</button><button class="b-dl" aria-label="Download from YouTube">${I.dl}</button><button class="b-menu" aria-label="Menu">${I.vmore}</button></div></header>
          <div class="e8-tabs glass" style="--t:1"><i class="ind"></i>
            <button data-t="0">${I.lists}Playlists</button><button data-t="1" class="on">${I.album}Albums</button><button data-t="2">${icon.queue}Queue</button></div>
          <label class="e8-search glass">${I.search}<input type="text" placeholder="Songs, artists, albums, lyrics" aria-label="Search the library"><button class="b-close" aria-label="Close search">${I.x}</button></label>
          <div class="e8-pages">
            <div class="track" style="--t:1">
              <section class="pg pl"></section>
              <section class="pg al"><div class="grid"></div></section>
              <section class="pg qv"><div class="qhead"><span><small>QUEUE</small><b class="qlabel"></b></span><button class="g34 qsh" aria-label="Shuffle queue">${icon.shuffle}</button></div><div class="rows"></div></section>
            </div>
            <div class="results"></div>
          </div>
          <div class="e8-mini"><div class="mi">${thumb(albums[0])}<span class="tx"><b></b><small></small></span></div>
            <button class="m-prev" aria-label="Previous">${icon.prev}</button><button class="m-pp" aria-label="Play">${icon.play}</button><button class="m-next" aria-label="Next">${icon.next}</button><i class="mp"><b></b></i></div>
          <div class="e8-menu"></div>
          <div class="e8-scrim"></div>
          <div class="e8-sheet albsheet"><i class="grab"></i><div class="in"></div></div>
          <div class="e8-toast"></div>
          <i class="e8-nav"></i>
        </div></div>

        <div class="e8p ply" tabindex="0" aria-label="8th player. Space plays or pauses, arrows skip, l opens the lyrics, q the queue.">
          <div class="e8-scr">
            <div class="e8-bd"><i class="aura"></i><i class="veil"></i></div>
            ${sb}
            <div class="e8-v v-player">
              <div class="e8-top"><button class="g38" aria-label="Minimise">${icon.down}</button><button class="from"><small>PLAYING FROM</small><b></b></button><span class="g38 ghost"></span></div>
              <div class="body">
                <span class="grow"></span>
                <div class="car"><div class="cov"></div><b class="tt"></b><span class="ar"><span></span>${I.chev}</span></div>
                ${seekHtml}
                <div class="e8-tr"><button class="g42 sh" aria-label="Shuffle">${icon.shuffle}</button><button class="skip prev" aria-label="Previous">${icon.prev}</button>
                  <button class="big pp" aria-label="Play">${icon.play}</button><button class="skip next" aria-label="Next">${icon.next}</button><button class="g42 rp" aria-label="Repeat: off">${icon.repeat}</button></div>
                <span class="grow"></span>
                <div class="pills"><button class="pill ly">${icon.lyrics}Lyrics</button><button class="pill qu">${icon.queue}<span>Queue</span></button></div>
              </div>
            </div>
            <div class="e8-v v-lyrics">
              <div class="e8-top"><button class="g38 back" aria-label="Back to the player">${icon.down}</button><div class="lt">${thumb(albums[0])}<span><b></b><small></small></span></div><span class="g38 ghost"></span></div>
              <div class="lyr" data-wheel><div class="ln"></div></div>
              <div class="empty">${icon.lyrics}<b>No lyrics yet</b><small>8th looks them up once and keeps them offline in 8th_lrc/.</small></div>
              <div class="sync glass"><button class="s-minus" aria-label="Lyrics 0.1 s earlier">${I.minus}</button><span>sync <b>+0.0 s</b></span><button class="s-plus" aria-label="Lyrics 0.1 s later">${I.plus}</button><button class="s-reset" aria-label="Reset sync">${I.reset}</button></div>
              <div class="ctl">${seekHtml}<div class="row"><button class="skip prev" aria-label="Previous">${icon.prev}</button><button class="big pp" aria-label="Play">${icon.play}</button><button class="skip next" aria-label="Next">${icon.next}</button></div></div>
            </div>
            <div class="e8-scrim"></div>
            <div class="e8-sheet qsheet"><i class="grab"></i><div class="qhead"><span><small>QUEUE</small><b class="qlabel"></b></span><button class="g34 qsh" aria-label="Shuffle queue">${icon.shuffle}</button></div><div class="rows"></div></div>
            <i class="e8-nav"></i>
          </div>
        </div>
      </div>
      <span class="demo-hint">tap an album, swipe the cover, open the lyrics</span>
      <span class="viz-label">illustration · made-up songs</span>`;

    const e8 = q(".e8", root), lib = q(".lib", root), ply = q(".ply", root);
    const libScr = q(".e8-scr", lib), plyScr = q(".e8-scr", ply);
    let queue = [], orig = [], qi = 0, label = "", pos = 0, playing = false, shuffle = false, loop = 0, offset = 0;
    let tab = 1, sel = new Set(), visible = false, lastLine = -2, cols = 0, scrub = null, sheetAlbum = -1;
    const cur = () => S[queue[qi]];
    const lines = s => (s.ly ? ["♪", ...s.ly] : null);
    const lineAt = (s, t) => { if (!s.ly) return -1; const k = Math.floor((t + offset - 4) / 5) + 1; return Math.max(0, Math.min(s.ly.length, k)); };
    const shuffled = a => { a = a.slice(); for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };

    /* ---- playback ---- */
    function play(ids, at, lbl, { mix = false, start = true } = {}) {
      orig = ids.slice(); label = lbl; shuffle = mix;
      if (mix) { queue = [ids[at], ...shuffled(ids.filter((_, k) => k !== at))]; qi = 0; } else { queue = ids.slice(); qi = at; }
      pos = 0; render(); setPlaying(start);
    }
    function setShuffle(on) {
      const id = queue[qi]; shuffle = on;
      if (on) { queue = [id, ...shuffled(queue.filter(x => x !== id))]; qi = 0; } else { queue = orig.slice(); qi = Math.max(0, queue.indexOf(id)); }
      renderQueue(); paintButtons();
    }
    function setPlaying(v) {
      playing = v; e8.classList.toggle("paused", !v);
      qa(".pp, .m-pp", root).forEach(b => { b.innerHTML = v ? icon.pause : icon.play; b.setAttribute("aria-label", v ? "Pause" : "Play"); b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); });
    }
    function skip(d, auto = false) {
      if (auto && loop === 2) { pos = 0; lastLine = -2; return paint(); }
      if (d > 0) {
        if (qi < queue.length - 1) qi++; else if (loop === 1) qi = 0;
        else { if (auto) { setPlaying(false); pos = 0; paint(); } return; }
      } else {
        if (!auto && pos > 3 && d === -1) { pos = 0; lastLine = -2; return paint(); }
        if (qi > 0) qi--; else if (loop === 1) qi = queue.length - 1; else { pos = 0; return paint(); }
      }
      pos = 0; render();
    }
    function toQueue(k) { qi = k; pos = 0; render(); setPlaying(true); }

    /* ---- drawing ---- */
    function crossfade(host, bg) {
      const n = document.createElement("div"); n.className = "art"; n.style.background = bg; n.style.opacity = 0;
      host.prepend(n); requestAnimationFrame(() => requestAnimationFrame(() => { n.style.opacity = ""; }));
      qa(".art", host).slice(1).forEach(o => { o.style.opacity = 0; setTimeout(() => o.remove(), 750); });
    }
    let shownSong = -1;
    function render() {
      const s = cur(), A = s.A;
      e8.style.setProperty("--aura", aura(A)); e8.style.setProperty("--acc", accent(A));
      if (shownSong !== s.id) {
        if (shownSong < 0 || S[shownSong].A !== A) { crossfade(q(".e8-bd", ply), artCss(A)); crossfade(q(".e8-lbd", lib), artCss(A)); }
        shownSong = s.id;
      }
      q(".cov", ply).style.background = artCss(A);
      q(".tt", ply).textContent = s.t; q(".ar span", ply).textContent = s.a;
      q(".from b", ply).textContent = label;
      q(".lt .th", ply).style.background = artCss(A); q(".lt b", ply).textContent = s.t; q(".lt small", ply).textContent = s.a;
      qa(".dur", ply).forEach(d => (d.textContent = mmss(s.d)));
      q(".mi .th", lib).style.background = artCss(A); q(".mi b", lib).textContent = s.t; q(".mi small", lib).textContent = s.a;
      const ls = lines(s);
      plyScr.classList.toggle("nolyr", !ls);
      q(".ln", ply).innerHTML = ls ? ls.map((l, n) => `<p data-n="${n}">${esc(l)}</p>`).join("") : "";
      lastLine = -2;
      renderGrid(); renderQueue(); if (sheetAlbum >= 0) renderAlbum(sheetAlbum); paintButtons(); paint();
    }
    function paintButtons() {
      qa(".sh", ply).forEach(b => b.classList.toggle("on", shuffle));
      qa(".qsh", root).forEach(b => b.classList.toggle("on", shuffle));
      const rp = q(".rp", ply);
      rp.classList.toggle("on", loop > 0); rp.innerHTML = loop === 2 ? I.one : icon.repeat;
      rp.setAttribute("aria-label", ["Repeat: off", "Repeat: whole queue", "Repeat: this song"][loop]);
      q(".qu span", ply).textContent = `Queue · ${qi + 1}/${queue.length}`;
      q(".s-reset", ply).disabled = offset === 0;
      q(".sync b", ply).textContent = `${offset >= 0 ? "+" : "−"}${Math.abs(offset).toFixed(1)} s`;
    }
    function paint() {
      const s = cur(), shown = scrub ? scrub.f * s.d : pos;
      qa(".e8-seek", ply).forEach(k => {
        k.style.setProperty("--p", `${(shown / s.d) * 100}%`); q(".cur", k).textContent = mmss(shown);
      });
      q(".mp b", lib).style.width = `${(pos / s.d) * 100}%`;
      const n = lineAt(s, pos);
      if (n !== lastLine && n >= 0) {
        lastLine = n;
        const box = q(".lyr", ply), ln = q(".ln", ply), ps = qa("p", ln);
        ps.forEach((p, k) => { p.classList.toggle("on", k === n); p.classList.toggle("near", Math.abs(k - n) === 1); });
        const p = ps[n]; if (p) ln.style.transform = `translateY(${box.clientHeight * 0.36 - p.offsetTop - p.offsetHeight / 2}px)`;
      }
    }

    /* ---- library ---- */
    function renderGrid() {
      const playingAlbum = cur().A.ai;
      q(".grid", lib).innerHTML = albums.map(A => `<button class="cell${A.ai === playingAlbum ? " playing" : ""}${sel.has(A.ai) ? " sel" : ""}" data-a="${A.ai}" aria-label="${esc(A.al)}, ${esc(A.a)}"><span class="art" style="background:${artCss(A)}"></span>${A.ai === playingAlbum && !sel.has(A.ai) ? `<span class="badge">${eq}</span>` : ""}<span class="tick">${I.check}</span></button>`).join("");
      const sh = q(".selsh", lib); sh.classList.toggle("on", sel.size > 0); q("small", sh).textContent = sel.size || "";
    }
    const row = (id, k, { remove = false } = {}) => {
      const s = S[id], on = k === qi;
      return `<div class="e8-row${on ? " on" : ""}" data-k="${k}" role="button" tabindex="-1"><span class="thw">${thumb(s.A)}${on ? eq : ""}</span><span class="tx"><b>${esc(s.t)}</b><small>${esc(s.a)}</small></span>${remove ? `<button class="rm" data-rm="${k}" aria-label="Remove from queue">${I.x}</button>` : `<small class="d">${mmss(s.d)}</small>`}</div>`;
    };
    function renderQueue() {
      qa(".qlabel", root).forEach(l => (l.textContent = label));
      q(".qv .rows", lib).innerHTML = queue.map((id, k) => row(id, k, { remove: true })).join("");
      q(".qsheet .rows", ply).innerHTML = queue.map((id, k) => row(id, k)).join("");
      q(".qu span", ply).textContent = `Queue · ${qi + 1}/${queue.length}`;
    }
    function renderPlaylists() {
      q(".pl", lib).innerHTML = playlists.map((p, k) => {
        const covers = [...new Set(p.ids.map(id => S[id].A))].slice(0, 4);
        while (covers.length < 4) covers.push(covers[covers.length % Math.max(1, covers.length)]);
        const mins = Math.round(p.ids.reduce((t, id) => t + S[id].d, 0) / 60);
        return `<div class="e8-row plr" data-p="${k}" role="button" tabindex="-1"><span class="mosaic">${covers.map(A => thumb(A, "m")).join("")}</span><span class="tx"><b>${esc(p.n)}</b><small>${p.ids.length} songs · ${mins} min</small></span>${I.chev}</div>`;
      }).join("") + `<div class="e8-row new" role="button" tabindex="-1"><span class="plus">${I.plus}</span><span class="tx"><b>New playlist</b><small>Pick songs from any album</small></span></div>`;
    }
    function setTab(t) {
      tab = t;
      q(".e8-tabs", lib).style.setProperty("--t", t); q(".track", lib).style.setProperty("--t", t);
      qa(".e8-tabs button", lib).forEach(b => b.classList.toggle("on", +b.dataset.t === t));
    }
    function renderAlbum(ai) {
      const A = albums[ai], mins = Math.round(A.ids.reduce((t, id) => t + S[id].d, 0) / 60), id = queue[qi];
      q(".albsheet .in", lib).innerHTML = `
        <div class="ah">${thumb(A, "cv")}<span><b>${esc(A.al)}</b><span class="by">${esc(A.a)}${I.chev}</span><small>${A.ids.length} songs · ${mins} min</small></span></div>
        <div class="acts"><button class="solid a-play">${icon.play}Play</button><button class="glass a-mix">${icon.shuffle}Shuffle</button></div>
        <div class="tl">${A.ids.map((x, k) => `<div class="tr${x === id ? " on" : ""}" data-k="${k}" role="button" tabindex="-1"><span class="n">${x === id ? eq : k + 1}</span><b>${esc(S[x].t)}${S[x].a !== A.a ? `<small>${esc(S[x].a)}</small>` : ""}</b><small class="d">${mmss(S[x].d)}</small></div>`).join("")}</div>`;
    }
    function openSheet(scr, which) { scr.classList.add("sheet-open"); q(which, scr).classList.add("open"); }
    function closeSheets(scr) { scr.classList.remove("sheet-open"); qa(".e8-sheet", scr).forEach(s => s.classList.remove("open")); if (scr === libScr) sheetAlbum = -1; }
    function openAlbum(ai) { sheetAlbum = ai; renderAlbum(ai); openSheet(libScr, ".albsheet"); }
    let toastT = 0;
    function toast(msg) { const t = q(".e8-toast", lib); t.textContent = msg; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2600); }
    function ping() { ply.classList.remove("ping"); void ply.offsetWidth; ply.classList.add("ping"); }

    // search: songs, artists, albums and lines of lyrics, ignoring case and accents
    const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    function search(raw) {
      const box = q(".results", lib), v = norm(raw.trim());
      if (!v) { box.innerHTML = `<p class="hint">Search songs, artists, albums,<br>or a line you remember from a song.</p>`; return; }
      const hit = s => norm(s).includes(v);
      const artists = albums.filter(A => hit(A.a));
      const als = albums.filter(A => hit(A.al));
      const songs = S.filter(s => hit(s.t) || (s.a !== s.A.a && hit(s.a)));
      const inLyr = S.filter(s => s.ly && s.ly.some(hit)).map(s => [s, s.ly.findIndex(hit)]);
      const mark = (t) => { const k = norm(t).indexOf(v); return k < 0 ? esc(t) : `${esc(t.slice(0, k))}<mark>${esc(t.slice(k, k + v.length))}</mark>${esc(t.slice(k + v.length))}`; };
      let h = "";
      if (artists.length) h += `<h6>Artists</h6>` + artists.map(A => `<div class="e8-row" data-artist="${A.ai}" role="button" tabindex="-1"><span class="avatar">${I.person}</span><span class="tx"><b>${mark(A.a)}</b><small>1 album</small></span>${I.chev}</div>`).join("");
      if (als.length) h += `<h6>Albums</h6>` + als.map(A => `<div class="e8-row" data-artist="${A.ai}" role="button" tabindex="-1"><span class="thw">${thumb(A)}</span><span class="tx"><b>${mark(A.al)}</b><small>${esc(A.a)}</small></span>${I.chev}</div>`).join("");
      if (songs.length) h += `<h6>Songs</h6>` + songs.map(s => `<div class="e8-row" data-song="${s.id}" role="button" tabindex="-1"><span class="thw">${thumb(s.A)}</span><span class="tx"><b>${mark(s.t)}</b><small>${esc(s.a)}</small></span></div>`).join("");
      if (inLyr.length) h += `<h6>In lyrics</h6>` + inLyr.map(([s, n]) => `<div class="e8-row" data-song="${s.id}" data-line="${n}" role="button" tabindex="-1"><span class="thw">${thumb(s.A)}</span><span class="tx"><b>“${mark(s.ly[n])}”</b><small>${esc(s.t)} · ${esc(s.a)}</small></span></div>`).join("");
      box.innerHTML = h || `<p class="hint">No results for “${esc(raw.trim())}”.</p>`;
    }
    function setSearching(on) {
      libScr.classList.toggle("searching", on); q(".b-search", lib).classList.toggle("on", on);
      const inp = q(".e8-search input", lib);
      if (on) { search(inp.value); inp.focus({ preventScroll: true }); } else { inp.value = ""; inp.blur(); }
    }

    /* ---- library events ---- */
    renderPlaylists();
    qa(".e8-tabs button", lib).forEach(b => b.addEventListener("click", () => setTab(+b.dataset.t)));
    const grid = q(".grid", lib);
    let press = 0, longFired = false;
    grid.addEventListener("pointerdown", e => {
      const c = e.target.closest(".cell"); if (!c) return; longFired = false;
      press = setTimeout(() => { longFired = true; const a = +c.dataset.a; sel.has(a) ? sel.delete(a) : sel.add(a); renderGrid(); if (sel.size === 1) toast("Selected. Long-press more albums, then shuffle them together."); }, 450);
    });
    ["pointerup", "pointerleave", "pointercancel"].forEach(ev => grid.addEventListener(ev, () => clearTimeout(press)));
    grid.addEventListener("contextmenu", e => e.preventDefault());
    grid.addEventListener("click", e => {
      const c = e.target.closest(".cell"); if (!c || longFired) return;
      const a = +c.dataset.a;
      if (sel.size) { sel.has(a) ? sel.delete(a) : sel.add(a); renderGrid(); } else openAlbum(a);
    });
    q(".selsh", lib).addEventListener("click", () => {
      const ids = [...sel].flatMap(a => albums[a].ids), n = sel.size; sel.clear();
      play(ids, Math.floor(Math.random() * ids.length), `Shuffle · ${n} album${n > 1 ? "s" : ""}`, { mix: true }); ping();
    });
    q(".b-all", lib).addEventListener("click", () => { play(S.map(s => s.id), Math.floor(Math.random() * S.length), "All songs", { mix: true }); ping(); });
    q(".b-dl", lib).addEventListener("click", () => toast("Paste a YouTube link: it's saved as an MP3 with its tags and cover."));
    q(".b-search", lib).addEventListener("click", () => setSearching(!libScr.classList.contains("searching")));
    q(".b-close", lib).addEventListener("click", e => { e.preventDefault(); setSearching(false); });
    q(".e8-search input", lib).addEventListener("input", e => search(e.target.value));
    q(".e8-search input", lib).addEventListener("keydown", e => { if (e.key === "Escape") setSearching(false); e.stopPropagation(); });
    q(".results", lib).addEventListener("click", e => {
      const r = e.target.closest(".e8-row"); if (!r) return;
      if (r.dataset.artist) return openAlbum(+r.dataset.artist);
      const s = S[+r.dataset.song];
      play(s.A.ids, s.A.ids.indexOf(s.id), s.A.al);
      if (r.dataset.line) { pos = 4 + +r.dataset.line * 5 + 0.1 - offset; plyScr.classList.add("lyrics"); lastLine = -2; setTimeout(paint, 60); }
      ping();
    });
    // menu: the real overflow menu's entries
    const menu = q(".e8-menu", lib);
    const menuItems = [
      ["Music folder", () => toast("Pick a folder (or loose files); 8th remembers it.")],
      ["Sync lyrics", () => toast(`Lyrics synced: ${S.filter(s => s.ly).length} of ${S.length} songs, cached offline.`)],
      ["Sort albums", () => { setTab(1); grid.classList.add("jiggle"); toast("Drag to reorder. The order is saved."); setTimeout(() => grid.classList.remove("jiggle"), 2600); }],
      ["Grid columns", () => { cols = (cols + 1) % 3; grid.style.setProperty("--cols", [3, 4, 5][cols]); setTab(1); toast(["Columns: fit the screen", "Columns: 4", "Columns: 5"][cols]); }],
      ["Use from a computer", () => toast("Serves a web player over WiFi, paired with a PIN.")],
      ["About", () => toast("8th v1.0.2 · MIT · 100% Kotlin")],
    ];
    menu.innerHTML = menuItems.map(([n], k) => `<button data-m="${k}">${n}</button>`).join("");
    q(".b-menu", lib).addEventListener("click", e => { e.stopPropagation(); menu.classList.toggle("open"); });
    menu.addEventListener("click", e => { const b = e.target.closest("[data-m]"); if (!b) return; menu.classList.remove("open"); menuItems[+b.dataset.m][1](); });
    libScr.addEventListener("click", e => { if (!e.target.closest(".e8-menu, .b-menu")) menu.classList.remove("open"); });
    q(".pl", lib).addEventListener("click", e => {
      const r = e.target.closest(".e8-row"); if (!r) return;
      if (r.classList.contains("new")) return toast("Playlists are saved on the phone, no account needed.");
      const p = playlists[+r.dataset.p]; play(p.ids, 0, p.n); ping();
    });
    q(".qv .rows", lib).addEventListener("click", e => {
      const rm = e.target.closest("[data-rm]");
      if (rm) {
        const k = +rm.dataset.rm; if (queue.length < 2) return;
        const id = queue[k]; queue.splice(k, 1); orig = orig.filter(x => x !== id);
        if (k < qi) qi--; else if (k === qi) { qi = Math.min(qi, queue.length - 1); pos = 0; return render(); }
        return renderQueue(), paintButtons();
      }
      const r = e.target.closest(".e8-row"); if (r) toQueue(+r.dataset.k);
    });
    qa(".qsh", root).forEach(b => b.addEventListener("click", () => setShuffle(!shuffle)));
    q(".albsheet", lib).addEventListener("click", e => {
      if (sheetAlbum < 0) return;
      const A = albums[sheetAlbum];
      if (e.target.closest(".a-play")) { play(A.ids, 0, A.al); closeSheets(libScr); ping(); }
      else if (e.target.closest(".a-mix")) { play(A.ids, Math.floor(Math.random() * A.ids.length), A.al, { mix: true }); closeSheets(libScr); ping(); }
      else if (e.target.closest(".by")) toast(`${A.a}: 1 album. Play or shuffle everything by them.`);
      else { const t = e.target.closest(".tr"); if (t) { play(A.ids, +t.dataset.k, A.al); ping(); } }
    });
    q(".e8-scrim", lib).addEventListener("click", () => closeSheets(libScr));
    q(".albsheet .grab", lib).addEventListener("click", () => closeSheets(libScr));
    q(".mi", lib).addEventListener("click", ping);
    q(".m-pp", lib).addEventListener("click", () => setPlaying(!playing));
    q(".m-next", lib).addEventListener("click", () => skip(1));
    q(".m-prev", lib).addEventListener("click", () => skip(-1));
    lib.addEventListener("keydown", e => { if (e.key === "Escape") { closeSheets(libScr); menu.classList.remove("open"); setSearching(false); } });

    /* ---- player events ---- */
    qa(".pp", ply).forEach(b => b.addEventListener("click", () => setPlaying(!playing)));
    qa(".next", ply).forEach(b => b.addEventListener("click", () => skip(1)));
    qa(".prev", ply).forEach(b => b.addEventListener("click", () => skip(-1)));
    q(".sh", ply).addEventListener("click", () => setShuffle(!shuffle));
    q(".rp", ply).addEventListener("click", () => { loop = (loop + 1) % 3; paintButtons(); });
    const openLyrics = on => { plyScr.classList.toggle("lyrics", on); lastLine = -2; setTimeout(paint, 30); };
    q(".ly", ply).addEventListener("click", () => openLyrics(true));
    q(".back", ply).addEventListener("click", () => openLyrics(false));
    q(".qu", ply).addEventListener("click", () => openSheet(plyScr, ".qsheet"));
    q(".from", ply).addEventListener("click", () => { openAlbum(cur().A.ai); });
    q(".v-player .g38", ply).addEventListener("click", () => { ply.classList.add("mini"); setTimeout(() => ply.classList.remove("mini"), 380); });
    q(".e8-scrim", ply).addEventListener("click", () => closeSheets(plyScr));
    q(".qsheet .grab", ply).addEventListener("click", () => closeSheets(plyScr));
    q(".qsheet .rows", ply).addEventListener("click", e => { const r = e.target.closest(".e8-row"); if (r) toQueue(+r.dataset.k); });
    q(".ln", ply).addEventListener("click", e => { const p = e.target.closest("[data-n]"); if (!p) return; const n = +p.dataset.n; pos = Math.max(0, (n ? 4 + (n - 1) * 5 : 0) + 0.1 - offset); lastLine = -2; paint(); });
    const nudge = d => { offset = Math.round((offset + d) * 10) / 10; lastLine = -2; paintButtons(); paint(); };
    q(".s-minus", ply).addEventListener("click", () => nudge(-0.1));
    q(".s-plus", ply).addEventListener("click", () => nudge(0.1));
    q(".s-reset", ply).addEventListener("click", () => nudge(-offset));
    // seek bars: thin track that fattens while you hold it (AquaSlider)
    qa(".e8-seek", ply).forEach(k => {
      const trk = q(".trk", k);
      const at = e => { const r = trk.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); };
      trk.addEventListener("pointerdown", e => { e.stopPropagation(); trk.setPointerCapture(e.pointerId); scrub = { f: at(e) }; k.classList.add("scrub"); paint(); });
      trk.addEventListener("pointermove", e => { if (scrub) { scrub.f = at(e); paint(); } });
      const end = () => { if (!scrub) return; pos = scrub.f * cur().d; scrub = null; k.classList.remove("scrub"); lastLine = -2; paint(); };
      trk.addEventListener("pointerup", end); trk.addEventListener("pointercancel", end);
    });
    // cover carousel: swipe sideways to skip, up for the queue, tap the title for the album
    const car = q(".car", ply);
    let drag = null;
    car.addEventListener("pointerdown", e => { drag = { x: e.clientX, y: e.clientY, dx: 0, dy: 0, t: performance.now(), axis: 0, target: e.target }; car.setPointerCapture(e.pointerId); car.style.transition = "none"; });
    car.addEventListener("pointermove", e => {
      if (!drag) return;
      drag.dx = e.clientX - drag.x; drag.dy = e.clientY - drag.y;
      if (!drag.axis && Math.hypot(drag.dx, drag.dy) > 6) drag.axis = Math.abs(drag.dx) > Math.abs(drag.dy) ? 1 : 2;
      if (drag.axis === 1) { car.style.transform = `translateX(${drag.dx}px)`; car.style.opacity = 1 - Math.min(0.5, Math.abs(drag.dx) / car.offsetWidth); }
      if (drag.axis === 2 && drag.dy < 0) car.style.transform = `translateY(${drag.dy * 0.25}px)`;
    });
    const settle = () => { car.style.transition = ""; car.style.transform = ""; car.style.opacity = ""; };
    function release() {
      if (!drag) return;
      const { dx, dy, axis, t, target } = drag, w = car.offsetWidth, v = dx / Math.max(1, performance.now() - t);
      drag = null;
      if (axis === 1 && (Math.abs(dx) > w * 0.25 || Math.abs(v) > 0.5)) {
        const dir = dx < 0 ? 1 : -1;
        if (dir < 0 && qi === 0 && loop !== 1) return settle();
        car.style.transition = "transform .2s ease-in, opacity .2s"; car.style.transform = `translateX(${-dir * w * 1.15}px)`; car.style.opacity = 0;
        setTimeout(() => {
          if (dir > 0) skip(1); else { pos = 0; skip(-2); }
          car.style.transition = "none"; car.style.transform = `translateX(${dir * w * 1.15}px)`; void car.offsetWidth; settle();
        }, 200);
        return;
      }
      settle();
      if (axis === 2 && dy < -40) openSheet(plyScr, ".qsheet");
      if (!axis && target.closest(".tt, .ar")) openAlbum(cur().A.ai);
      if (!axis && target.closest(".cov")) setPlaying(!playing);
    }
    car.addEventListener("pointerup", release); car.addEventListener("pointercancel", release);
    ply.addEventListener("keydown", e => {
      if (e.target.closest("input")) return;
      if (e.key === " ") setPlaying(!playing); else if (e.key === "ArrowRight") skip(1); else if (e.key === "ArrowLeft") skip(-1);
      else if (e.key === "l") openLyrics(!plyScr.classList.contains("lyrics"));
      else if (e.key === "q") plyScr.classList.contains("sheet-open") ? closeSheets(plyScr) : openSheet(plyScr, ".qsheet");
      else if (e.key === "Escape") { closeSheets(plyScr); openLyrics(false); } else return;
      e.preventDefault();
    });

    setInterval(() => {
      if (!playing || !visible || scrub) return;
      pos += 0.25;
      if (pos >= cur().d) return skip(1, true);
      paint();
    }, 250);
    setInterval(() => qa(".clock", root).forEach(c => (c.textContent = hhmm())), 15000);
    let started = false;
    onVisible(root, () => { visible = true; if (!started && !reduce) { started = true; setPlaying(true); } }, () => (visible = false));
    play(albums[3].ids, 0, albums[3].al, { start: false });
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
