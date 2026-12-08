// xlydevs — the little shell in section 04. Everything here is pretend: nothing runs,
// nothing is installed, nothing leaves the page.
"use strict";

(function terminal() {
  const out = document.getElementById("term-out"), input = document.getElementById("term-in");
  const body = document.getElementById("term-body"), promptEl = document.querySelector(".term-line .ps");
  if (!out || !input) return;

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const link = (href, text = href.replace(/^https?:\/\/|^mailto:/, "")) => `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;
  const hl = s => `<span class='hl'>${s}</span>`, dim = s => `<span class='dim'>${s}</span>`;
  const err = s => `<span class='err'>${s}</span>`, ok = s => `<span class='ok'>${s}</span>`;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const opened = Date.now();

  /* ---------- the projects ---------- */
  const projects = {
    openlive: { tag: "Who you watch is live, right now.", what: "Terminal dashboard for Twitch, Kick and YouTube live streams, with rewind and chat in mpv.", stack: "Python · Textual · Lua", url: "https://github.com/xlydevs/openlive", page: "openlive/", pkg: "openlive", ver: "0.1.4" },
    toktop: { tag: "Where do your AI tokens go?", what: "Terminal dashboard of token usage across Claude Code, Codex, Gemini CLI, opencode and more.", stack: "Python · Textual", url: "https://github.com/xlydevs/toktop", pkg: "toktop", ver: "0.2.0" },
    talkable: { tag: "Talk. It types.", what: "Free, private, local voice dictation for macOS, Windows and Linux.", stack: "Swift · Rust · Tauri · whisper.cpp", url: "https://github.com/xlydevs/talkable", ver: "0.4.3" },
    "8th": { tag: "Your music, just as it is on your phone.", what: "Local music player for Android with synced lyrics and dynamic colour.", stack: "Kotlin · Jetpack Compose · Media3", url: "https://github.com/xlydevs/8th", ver: "1.0.2", demo: "eighth" },
    "wts-createstickers": { tag: "Paste a link, get a sticker.", what: "WhatsApp bot that turns photos, videos and X / TikTok / Instagram links into stickers, with sound.", stack: "TypeScript · Node.js · ffmpeg", url: "https://github.com/xlydevs/wts-createstickers", ver: "0.1.0", demo: "stickers" },
    flashpad: { tag: "Open a text file and get straight to editing.", what: "Local text and Markdown editor that uses the system web view.", stack: "Rust · Tauri · JavaScript", url: "https://github.com/xlydevs/flashpad" },
  };
  const names = Object.keys(projects);

  /* ---------- a tiny pretend file system ---------- */
  const home = { type: "dir", kids: {} };
  for (const n of names) home.kids[n] = { type: "dir", project: n, kids: { "README.md": { type: "file", project: n }, "LICENSE": { type: "file", text: "MIT License — do what you like, keep the notice." }, "src": { type: "dir", kids: {} } } };
  home.kids["notes.txt"] = { type: "file", text: "todo: get hired. buy a domain. sleep (optional)." };
  let cwd = [];
  const node = path => path.reduce((n, p) => n && n.kids && n.kids[p], home);
  const pathStr = () => "~" + cwd.map(p => "/" + p).join("");
  function resolve(arg) {
    if (!arg || arg === "~") return [];
    let parts = arg.startsWith("~/") ? arg.slice(2).split("/") : arg.startsWith("/") ? null : [...cwd, ...arg.split("/")];
    if (!parts) return null;
    const outp = [];
    for (const p of parts) { if (!p || p === ".") continue; if (p === "..") { if (!outp.length) return "escape"; outp.pop(); } else outp.push(p); }
    return outp;
  }
  function setPrompt() { promptEl.innerHTML = `guest@xlydevs<b>:${esc(pathStr())}$</b>`; }

  /* ---------- output ---------- */
  let busy = false, mode = null;
  function print(lines) { for (const l of [].concat(lines)) { const p = document.createElement("p"); p.innerHTML = l; out.append(p); } body.scrollTop = body.scrollHeight; }
  async function slow(lines, ms = 220) { for (const l of lines) { print(l); await sleep(typeof ms === "function" ? ms() : ms); } }
  async function bar(label, steps = 24, ms = 45) {
    const p = document.createElement("p"); out.append(p);
    for (let i = 0; i <= steps; i++) { p.innerHTML = `${label} [${"#".repeat(i)}${".".repeat(steps - i)}] ${Math.round((i / steps) * 100)}%`; body.scrollTop = body.scrollHeight; await sleep(ms); }
  }
  function goTo(demo) {
    const el = document.querySelector(`.project.${demo}`);
    if (el) setTimeout(() => (typeof scroller !== "undefined" ? scroller.glideTo(el.getBoundingClientRect().top + scrollY - 80) : el.scrollIntoView({ behavior: "smooth" })), 600);
  }
  const uptime = () => { const s = Math.floor((Date.now() - opened) / 1000); return `${Math.floor(s / 60)}m ${s % 60}s`; };

  /* ---------- installers ---------- */
  async function install(tool, pkgs) {
    const pkg = pkgs[0];
    if (!pkg) return print(err(`${tool}: you have to tell me what to install`));
    const p = projects[pkg];
    if (/^carlos$|^xlydevs$/i.test(pkg)) {
      return slow([`Collecting ${esc(pkg)}`, dim("  Downloading carlos-1.0.0-junior-py3-none-any.whl (motivation: 100%)"),
        err("ERROR: carlos requires a job offer, which is not installed."), `hint: try ${hl("sudo hire carlos")}`], 380);
    }
    if (tool === "npm") {
      await bar(`npm ${pkg ? "install " + esc(pkg) : "install"}`, 20, 40);
      return print([`added 1 package, and audited 2 packages in 0.9s`, ok("found 0 vulnerabilities"),
        dim(p ? `(${pkg} isn't on npm. It's written in ${p.stack.split(" · ")[0]}. But nice try.)` : "(this is a website. node_modules stays at a healthy 0 bytes.)")]);
    }
    if (tool === "brew") {
      await slow([`==> Fetching ${esc(pkg)}`, `==> Pouring ${esc(pkg)}--latest.arm64.bottle.tar.gz`], 420);
      return print([`🍺  /opt/homebrew/Cellar/${esc(pkg)}: 1 file, 4KB`, dim("(pretend. nothing was installed on your Mac.)")]);
    }
    if (tool === "apt") return print(err("E: Could not open lock file /var/lib/dpkg/lock - are you root?") + " " + dim("(you're not. you're a guest.)"));
    // pip, pip3, pipx, uv
    if (p && p.pkg) {
      await slow([`Collecting ${pkg}`, `  Downloading ${pkg}-${p.ver}-py3-none-any.whl`], 360);
      await bar("     ", 22, 35);
      await slow([`Installing collected packages: textual, ${pkg}`, ok(`Successfully installed ${pkg}-${p.ver}`)], 300);
      return print([dim("That was pretend. For real, in your own terminal:"), hl(`pipx install ${pkg}`) + dim(pkg === "toktop" ? "   (or the one-line installer in its README)" : "")]);
    }
    if (p) return print([err(`ERROR: No matching distribution found for ${esc(pkg)}`), dim(`${pkg} isn't a Python package: it's ${p.stack}. Get it at `) + link(p.url)]);
    await slow([`Collecting ${esc(pkg)}`, dim(`  Downloading ${esc(pkg)}-0.0.1.tar.gz`)], 350);
    print([ok(`Successfully installed ${esc(pkg)}-0.0.1`), dim("(not really. this shell can only pretend.)")]);
  }

  /* ---------- easter-egg screens ---------- */
  async function matrix(ms = 4000) {
    const term = document.querySelector(".term");
    const c = document.createElement("canvas"); c.className = "term-fx"; term.append(c);
    const r = body.getBoundingClientRect(); c.width = r.width; c.height = r.height; c.style.top = body.offsetTop + "px";
    const x = c.getContext("2d"), cols = Math.floor(c.width / 14), drops = Array(cols).fill(0).map(() => Math.random() * -40);
    const chars = "アイウエオカキクケコサシスセソ0123456789◈xlydevs";
    const t0 = performance.now();
    await new Promise(res => (function f(now) {
      x.fillStyle = "rgba(7,10,17,.18)"; x.fillRect(0, 0, c.width, c.height);
      x.font = "14px JetBrains Mono, monospace";
      drops.forEach((d, i) => { x.fillStyle = Math.random() > .96 ? "#f2cc8f" : "#8fe0c4"; x.fillText(chars[Math.floor(Math.random() * chars.length)], i * 14, d * 16); drops[i] = d * 16 > c.height && Math.random() > .97 ? 0 : d + 1; });
      if (now - t0 < ms) requestAnimationFrame(f); else res();
    })(t0));
    c.remove();
  }
  async function meltdown() {
    const term = document.querySelector(".term");
    await slow([err("rm: descending into '/'…"), err("rm: removing /usr …"), err("rm: removing /home/carlos/motivation …"), err("rm: removing /bin/sh …")], 260);
    term.classList.add("glitch"); await sleep(1300); term.classList.remove("glitch");
    out.innerHTML = "";
    print([ok("System restored from backup."), dim("Everything here is local and pretend, including your crimes."), `Feeling destructive? ${hl("sudo hire carlos")} instead.`]);
  }

  /* ---------- commands ---------- */
  const commands = {
    help: () => print([
      `${hl("whoami")}            who is behind this page`,
      `${hl("ls")} / ${hl("cd")} / ${hl("cat")}      look around (try ${hl("cat README.md")} in a project)`,
      `${hl("open")} &lt;project&gt;    open its source on GitHub`,
      `${hl("&lt;project&gt;")}         run one (well, sort of)`,
      `${hl("stack")}             languages and tools`,
      `${hl("contact")}           how to reach me`,
      `${hl("clear")}             clear the screen`,
      dim("Tab completes, ↑ ↓ walk the history. There are a few hidden commands too."),
    ]),
    whoami: () => print([`${hl("Carlos")}, aka xlydevs.`, "Developer. I build local-first tools: no accounts, no telemetry, no cloud in the middle.", "Six open-source projects in six languages. Looking for my first role."]),
    whois: a => commands.whoami(a),
    neofetch: () => {
      const logo = ["      ◆      ", "    ◆   ◆    ", "  ◆   ◆   ◆  ", "    ◆   ◆    ", "      ◆      "];
      const info = [`${hl("guest")}@${hl("xlydevs")}`, "-------------", `${hl("OS")}: xlydevs.github.io (static)`, `${hl("Shell")}: xsh 0.0.1 (pretend)`, `${hl("Languages")}: Python, Rust, Swift, Kotlin, TS, Lua`, `${hl("Projects")}: 5 open source`, `${hl("Trackers")}: 0`, `${hl("Uptime")}: ${uptime()} on this page`, `${hl("Status")}: ${ok("open to work")}`];
      print(info.map((l, i) => `<span class='hl'>${esc(logo[i] || " ".repeat(13))}</span>  ${l}`));
    },
    ls: a => {
      const flags = /(^|\s)-\w*a/.test(a || ""); const arg = (a || "").replace(/-\w+/g, "").trim().replace(/^projects?$/, "");
      const p = resolve(arg); const n = p && p !== "escape" && node(p);
      if (!n) return print(err(`ls: cannot access '${esc(arg)}': No such file or directory`));
      if (n.type === "file") return print(esc(arg));
      const items = Object.entries(n.kids).map(([k, v]) => v.type === "dir" ? `<span class='dir'>${esc(k)}/</span>` : esc(k));
      print((flags ? [dim("./"), dim("../"), dim(".secret")] : []).concat(items).join("  ") || dim("(empty)"));
    },
    cd: a => {
      if (a === "-" ) return print(dim("there's nowhere to go back to. you've always been here."));
      const p = resolve(a);
      if (p === "escape") return print(dim("You can't leave. You're in my portfolio now."));
      if (p === null) return print(err("cd: permission denied: this is a website, not your disk"));
      const n = node(p);
      if (!n) return print(err(`cd: no such file or directory: ${esc(a)}`));
      if (n.type !== "dir") return print(err(`cd: not a directory: ${esc(a)}`));
      cwd = p; setPrompt();
    },
    pwd: () => print("/home/guest" + cwd.map(p => "/" + p).join("")),
    mkdir: a => {
      const name = (a || "").replace(/-p\s*/, "").trim();
      if (!name) return print(err("mkdir: missing operand"));
      const n = node(cwd);
      if (n.kids[name]) return print(err(`mkdir: cannot create directory '${esc(name)}': File exists`));
      if (/[\/]/.test(name)) return print(err("mkdir: keep it simple, one folder at a time"));
      n.kids[name] = { type: "dir", kids: {}, mine: true };
      print(dim(Object.keys(n.kids).filter(k => n.kids[k].mine).length > 2 ? "you're building quite the place. it all vanishes on reload, by the way." : `created ${esc(name)}/ (it lives in your tab and vanishes on reload)`));
    },
    touch: a => {
      if (!a) return print(err("touch: missing file operand"));
      const n = node(cwd); if (!n.kids[a]) n.kids[a] = { type: "file", text: "", mine: true };
    },
    cat: a => {
      if (!a) return print(dim("meow. (give me a file)"));
      if (projects[a] && !cwd.length) return showProject(a);
      if (a === ".secret") return print([hl("You found it."), "The secret ingredient is shipping things until they're finished.", dim("Also: press 1–5 anywhere on the page.")]);
      const p = resolve(a), n = p && p !== "escape" && node(p);
      if (!n) return print(err(`cat: ${esc(a)}: No such file or directory`));
      if (n.type === "dir") return print(err(`cat: ${esc(a)}: Is a directory`));
      if (n.project) return showProject(n.project);
      print(n.text ? esc(n.text) : dim("(empty)"));
    },
    rm: a => {
      a = (a || "").trim();
      if (/-\w*r\w*f?\s+(\/|~|\*|\/\*)\s*$|-\w*f\w*r\w*\s+(\/|~)/.test(a) || a === "-rf /" ) return meltdown();
      const name = a.replace(/-\w+\s*/g, "").trim();
      if (!name) return print(err("rm: missing operand"));
      const n = node(cwd), item = n.kids[name];
      if (!item) return print(err(`rm: cannot remove '${esc(name)}': No such file or directory`));
      if (item.project) return print(err(`rm: cannot remove '${esc(name)}': it's load-bearing`));
      if (!item.mine) return print(err(`rm: cannot remove '${esc(name)}': Permission denied`) + " " + dim("(only what you made)"));
      delete n.kids[name];
    },
    open: a => {
      const p = projects[a] || (cwd.length && projects[cwd[0]]);
      if (!p) return print(err(`open: ${esc(a || "")}: no such project`));
      window.open(p.url, "_blank", "noopener");
      print(dim(`opening ${link(p.url)} …`));
    },
    stack: () => print(["Python   Textual TUIs            openlive, toktop", "Rust     Tauri                   talkable, flashpad", "Swift    macOS native            talkable", "Kotlin   Compose, Media3         8th", "TS       Node.js, Baileys        wts-createstickers", "Lua      mpv player UI           openlive"].map(esc)),
    contact: () => print([`email   ${link("mailto:xlydevs@gmail.com", "xlydevs@gmail.com")}`, `github  ${link("https://github.com/xlydevs")}`]),
    sudo: async a => {
      if (/^hire\b/.test(a || "")) {
        await slow(["[sudo] password for guest: ********", dim("checking references… none yet, but look at those projects")], 650);
        return print([ok("Permission granted.") + " Great choice.", `Next step: ${link("mailto:xlydevs@gmail.com?subject=Let's%20talk", "xlydevs@gmail.com")}`]);
      }
      if (/^rm\b/.test(a || "")) return commands.rm(a.slice(2));
      if (/^(pip|npm|brew|apt)/.test(a || "")) return run(a, true);
      print(err("guest is not in the sudoers file. This incident will be reported.") + " " + dim(`(to nobody. try ${hl("sudo hire carlos")}.)`));
    },
    pip: a => /^install\b/.test(a) ? install("pip", a.split(/\s+/).slice(1).filter(x => !x.startsWith("-"))) : print(dim("usage: pip install &lt;package&gt;")),
    npm: a => /^(i|install|add)\b/.test(a) ? install("npm", a.split(/\s+/).slice(1).filter(x => !x.startsWith("-"))) : print(dim("usage: npm install &lt;package&gt;")),
    brew: a => /^install\b/.test(a) ? install("brew", a.split(/\s+/).slice(1)) : print(dim("usage: brew install &lt;formula&gt;")),
    apt: () => install("apt", ["x"]),
    yarn: a => commands.npm(a.replace(/^add/, "install")),
    uv: a => commands.pip(a.replace(/^tool\s+/, "").replace(/^pip\s+/, "")),
    pipx: a => commands.pip(a),
    curl: a => /\|\s*(sh|bash)/.test(a || "") ? print([dim("Piping the internet into your shell? Respect."), "You did read the script first, right? Both of mine are short: " + link("https://github.com/xlydevs/openlive/blob/main/install.sh", "install.sh")]) : print(dim("curl: this page makes no network requests. not even for you.")),
    wget: a => commands.curl(a),
    git: a => {
      const sub = (a || "").split(/\s+/)[0];
      const r = {
        status: ["On branch master", "Your branch is up to date with 'origin/master'.", "", ok("nothing to commit, working tree clean")],
        log: [`${hl("commit")} (HEAD -> master)`, "    Redesign the home page as a portfolio", `${hl("commit")}`, "    List wts-createstickers and add README and MIT license", dim("the real history is ") + link("https://github.com/xlydevs/xlydevs.github.io/commits/master", "on GitHub")],
        push: [err("remote: Permission to xlydevs/xlydevs.github.io.git denied to guest.") , dim("pull requests welcome, though.")],
        blame: ["(carlos 2026) every single line. hand-written."],
        clone: [dim("cloning into your imagination… done."), "For real: " + link("https://github.com/xlydevs")],
        commit: [dim("nothing to commit. you only ran commands, you didn't write anything. yet.")],
      }[sub];
      print(r || dim(`git: '${esc(sub || "")}' is not something I'll pretend to do. Try status, log, push, blame or clone.`));
    },
    vim: () => { mode = "vim"; print([dim("~"), dim("~"), dim("~"), dim("\"[No Name]\" — welcome to vim. You live here now.")]); },
    vi: () => commands.vim(), nvim: () => commands.vim(),
    nano: () => print(dim("nano? solid choice. ^X to exit. (you were never in.)")),
    emacs: () => print(dim("M-x butterfly … the butterflies flipped a bit somewhere. Nothing happened.")),
    code: () => print(dim("Opening VS Code… in a website. No.")),
    matrix: () => matrix(), cmatrix: () => matrix(),
    hack: async () => { await slow(["Initializing hack.exe …", "Bypassing firewall …", "Downloading more RAM …"], 500); await matrix(2500); print(ok("Access granted.") + " " + dim("you now have read access to a public website. congrats.")); },
    python: () => print(["Python 3.13.0 (pretend)", ">>> import this", dim("Beautiful is better than ugly. Local is better than cloud."), ">>> exit()"]),
    python3: () => commands.python(), node: () => print(["Welcome to Node.js (pretend).", "> [] + {}", dim("'[object Object]'"), "> .exit"]),
    ping: async a => { const h = esc(a || "xlydevs.github.io"); await slow([1, 2, 3].map(i => `64 bytes from ${h}: icmp_seq=${i} ttl=64 time=0.0${i} ms ${dim("(local-first)")}`), 420); },
    ssh: () => print(err("ssh: connect: Connection refused") + " " + dim("everything here is local.")),
    docker: () => print(dim("no containers here. just HTML, CSS and a little JS.")),
    top: () => print(["  PID  COMMAND        CPU", "    1  ambition       99.9%", "   42  curiosity      87.0%", "  404  sleep           0.1%"].map(esc)),
    htop: () => commands.top(),
    history: () => print(hist.map((h, i) => `${String(i + 1).padStart(4)}  ${esc(h)}`)),
    echo: a => print(esc(a || "")),
    date: () => print(new Date().toString()),
    uptime: () => print(`up ${uptime()}, 1 user (you), load average: 0.00 (static site)`),
    coffee: () => print(err("418 I'm a teapot.") + " " + dim("but I'd love to grab one with you: ") + link("mailto:xlydevs@gmail.com?subject=Coffee%3F", "email me")),
    make: a => /coffee/.test(a || "") ? commands.coffee() : print(err("make: *** No targets specified and no makefile found.") + " " + dim("there's no build step here. that's the point.")),
    hello: () => print("Hey! 👋 Type " + hl("help") + " to look around."),
    hi: () => commands.hello(), hola: () => print("¡Hola! Esta web está en inglés, pero yo hablo español. 👋"),
    sl: async () => { await slow(["      ====        ________", "  _D _|  |_______/        \\__I_I_____", "   |(_)---  |   H\\________/ |   |", "   /     |  |   H  |  |     |   |", "  |      |  |   H  |__-----------|", dim("  you meant ls. the train is coming anyway.")], 140); },
    cowsay: a => { const t = esc(a || "hire carlos"); print([" " + "_".repeat(t.length + 2), `&lt; ${t} &gt;`, " " + "-".repeat(t.length + 2), "        \\   ^__^", "         \\  (oo)\\_______", "            (__)\\       )\\/\\", "                ||----w |", "                ||     ||"]); },
    fortune: () => print(["Ship it, then make it good.", "The best code is the code that runs on your machine.", "A README is a love letter to your future users."][Math.floor(Math.random() * 3)]),
    xyzzy: () => print(dim("Nothing happens.")),
    42: () => print(dim("The answer. Now what was the question?")),
    exit: () => print("There's no escape. Try " + hl("contact") + " instead."),
    logout: () => commands.exit(), reboot: () => commands.exit(), shutdown: () => commands.exit(),
    clear: () => { out.innerHTML = ""; },
    ll: a => commands.ls("-la " + (a || "")), dir: a => commands.ls(a), cls: () => commands.clear(),
  };
  // running a project by name
  for (const n of names) commands[n] = () => runProject(n);

  function showProject(n) {
    const p = projects[n];
    print([`${hl(n)} — ${p.tag}`, p.what, dim(p.stack), link(p.url)]);
  }
  async function runProject(n) {
    const p = projects[n];
    const art = {
      openlive: [`${hl("◈ openlive")}  ● Twitch ● Kick ● YouTube   ${dim("16 live now")}`, ` ${hl("TW")}  SaltySpoon     Just Chatting      70k   7h 57m`, ` ${hl("KI")}  EmberFox       Just Chatting     6.1k   5h 07m`, ` ${hl("YT")}  Cozy Beats     Music             9.4k   8h 31m`],
      toktop: [`${hl("◈ toktop")}  30 days`, " tokens  ▁▂▃▅▂▇▃▁▅▆▂▃█▅▂▁▃▅", ` claude   ${"█".repeat(14)} 53%`, ` opencode ${"█".repeat(6)} 23%`],
      talkable: [`${err("●")} Listening…`, dim("  (hold a key, speak, release)"), `${ok("●")} "Talk. It types."`],
      "8th": ["♪  now playing", "   ━━━━━━━━●──────  2:14 / 3:40", "   ⇄   ⏮   ⏸   ⏭   ↻"],
      "wts-createstickers": ["you: https://x.com/someone/status/…", "bot: ⏳ … ✅", "bot: [sticker]"],
    }[n];
    await slow([dim(`$ ${n} --demo`)].concat(art), 180);
    print(dim("this is a taste. the real demo is up in the Work section ↑ — taking you there."));
    goTo(p.demo || n);
  }

  /* ---------- the loop ---------- */
  const hist = []; let hi = 0;
  async function run(raw, nested = false) {
    const line = raw.trim();
    if (!nested) print(`<span class="ps">guest@xlydevs<b>:${esc(pathStr())}$</b></span> ${esc(line)}`);
    if (!line) return;
    if (!nested) { hist.push(line); hi = hist.length; }
    if (mode === "vim") {
      if (/^:(q!?|wq!?|x)$/.test(line)) { mode = null; return print(dim(line.startsWith(":q!") ? "Fled without saving. Wise." : "You escaped vim. That goes on the CV.")); }
      return print(err("E37: No write since last change (add ! to override)") + " " + dim("hint: :q"));
    }
    const [cmdRaw, ...rest] = line.split(/\s+/), cmd = cmdRaw.toLowerCase(), arg = rest.join(" ");
    const fn = Object.prototype.hasOwnProperty.call(commands, cmd) ? commands[cmd] : null;
    if (!fn) return print(err(`${esc(cmdRaw)}: command not found`) + `. Type ${hl("help")}.`);
    busy = true; input.disabled = true;
    try { await fn(arg); } finally { busy = false; input.disabled = false; input.focus({ preventScroll: true }); body.scrollTop = body.scrollHeight; }
  }

  input.addEventListener("keydown", e => {
    if (busy) return;
    if (e.key === "Enter") { const v = input.value; input.value = ""; run(v); }
    else if (e.key === "ArrowUp") { if (hi > 0) input.value = hist[--hi]; e.preventDefault(); }
    else if (e.key === "ArrowDown") { hi = Math.min(hist.length, hi + 1); input.value = hist[hi] || ""; e.preventDefault(); }
    else if (e.key === "l" && e.ctrlKey) { e.preventDefault(); out.innerHTML = ""; }
    else if (e.key === "c" && e.ctrlKey && !getSelection().toString()) { e.preventDefault(); print(`<span class="ps">guest@xlydevs<b>:${esc(pathStr())}$</b></span> ${esc(input.value)}^C`); input.value = ""; }
    else if (e.key === "Tab") {
      e.preventDefault();
      const parts = input.value.split(" "), last = parts.pop();
      const visible = ["help", "whoami", "ls", "cd", "cat", "open", "stack", "contact", "clear", ...names];
      const pool = parts.length ? Object.keys(node(cwd).kids).concat(parts[0] === "ls" ? ["projects"] : []) : visible;
      const hit = [...new Set(pool)].filter(n => n.startsWith(last));
      if (hit.length === 1) input.value = [...parts, hit[0]].join(" ") + (parts.length && node([...cwd, hit[0]])?.type === "dir" ? "/" : " ");
      else if (hit.length > 1) print(hit.join("  "));
    }
  });
  body.addEventListener("click", () => { if (!getSelection().toString()) input.focus({ preventScroll: true }); });
  document.querySelectorAll(".chips button").forEach(b => b.addEventListener("click", () => { if (!busy) run(b.dataset.cmd); }));
})();
