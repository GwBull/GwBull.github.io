// Shared behaviour for every page
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Footer year
document.querySelectorAll(".year").forEach(e => (e.textContent = new Date().getFullYear()));

// Fade cards and sections in as they scroll into view
const revealItems = document.querySelectorAll(".reveal");
if (reduceMotion || !("IntersectionObserver" in window)) {
  revealItems.forEach(e => e.classList.add("in"));
} else {
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        el.classList.add("in");
        io.unobserve(el);
        // once it has faded in, drop the reveal classes so hover effects (lift, glow) work normally
        el.addEventListener("transitionend", () => el.classList.remove("reveal", "in"), { once: true });
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach(e => io.observe(e));
}

// Count numbers up from 0 (e.g. the stats on the home page)
document.querySelectorAll("[data-count]").forEach(el => {
  const target = Number(el.dataset.count);
  const start = Number(el.dataset.from || 0);
  if (reduceMotion) { el.textContent = target; return; }
  const duration = 1200;
  let t0;
  const step = t => {
    t0 ??= t;
    const p = Math.min((t - t0) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(start + (target - start) * eased);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
});

// Typing effect for the rotating roles in the home page hero
const typed = document.getElementById("typed");
if (typed) {
  const roles = JSON.parse(typed.dataset.roles);
  if (reduceMotion) {
    typed.textContent = roles[0];
  } else {
    let r = 0, i = 0, deleting = false;
    const tick = () => {
      const word = roles[r];
      i += deleting ? -1 : 1;
      typed.textContent = word.slice(0, i);
      let delay = deleting ? 35 : 70;
      if (!deleting && i === word.length) { deleting = true; delay = 1800; }
      else if (deleting && i === 0) { deleting = false; r = (r + 1) % roles.length; delay = 350; }
      setTimeout(tick, delay);
    };
    tick();
  }
}

// Copy email button on the contact page
const copyBtn = document.getElementById("copyEmail");
if (copyBtn) {
  copyBtn.addEventListener("click", async () => {
    const msg = document.getElementById("copied");
    try {
      await navigator.clipboard.writeText(copyBtn.dataset.email);
      msg.textContent = "✓ Copied to clipboard";
    } catch {
      msg.textContent = "Couldn't copy. Please copy it from above.";
    }
    setTimeout(() => (msg.textContent = ""), 2500);
  });
}

// Type out the command shown above each page title (e.g. "// ls ~/projects")
document.querySelectorAll(".eyebrow[data-type]").forEach(el => {
  const text = el.textContent;
  if (reduceMotion) { el.classList.add("done"); return; }
  el.textContent = "";
  let i = 0;
  const tick = () => {
    el.textContent = text.slice(0, ++i);
    if (i < text.length) setTimeout(tick, 45);
    else setTimeout(() => el.classList.add("done"), 1200);
  };
  setTimeout(tick, 250);
});

// Animated terminal on the home page
const term = document.getElementById("terminal");
if (term) {
  const screen = term.querySelector(".screen");
  // Each step: a command to type, then lines of output. Output parts are [cssClass, text].
  const steps = [
    { cmd: "whoami", out: [[["hi", "George Bull"], ["out", " · Cybersecurity student @ MSU Denver"]]] },
    { cmd: "cat certifications.txt", out: [
      [["ok", "[✓] "], ["out", "CompTIA A+"]],
      [["ok", "[✓] "], ["out", "CompTIA Network+"]],
      [["ok", "[✓] "], ["out", "CompTIA Security+"]],
      [["ok", "[✓] "], ["out", "CompTIA CySA+"]],
      [["ok", "[✓] "], ["out", "Blue Team Level 1"]],
      [["warn", "[…] "], ["out", "CompTIA Linux+ (in progress)"]]
    ] },
    { cmd: "ls ~/projects", out: [[["hi", "Home-SOC-Lab-Wazuh/   Network-CLI-Toolkit/   Personal-Python-Projects/   CS-1050-Java/"]]] },
    { cmd: "python3 network-toolkit/Main.py --port-scan 127.0.0.1", out: [
      [["out", "Scanning 127.0.0.1..."]],
      [["out", "Port 22   (SSH)     closed"]],
      [["out", "Port 80   (HTTP)    closed"]],
      [["ok", "Port 135  (Windows) OPEN"]],
      [["out", "Port 443  (HTTPS)   closed"]],
      [["ok", "Done!"]]
    ] },
    { cmd: "tail -n 2 /var/ossec/logs/alerts/alerts.log", out: [
      [["red", "ALERT "], ["out", "SSH brute force attempt detected  [MITRE T1110]"]],
      [["red", "ALERT "], ["out", "Log tampering on monitored host   [MITRE T1070]"]]
    ] },
    { cmd: "echo $STATUS", out: [[["ok", "Open to internships and entry-level cybersecurity roles ✓"]]] }
  ];

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const span = (cls, text) => { const s = document.createElement("span"); s.className = cls; s.textContent = text; return s; };
  const prompt = () => {
    const p = span("ps", "");
    p.append(span("path", "george@soc-lab:~"), "$ ");
    return p;
  };
  let runId = 0;

  async function run() {
    const id = ++runId;
    screen.textContent = "";
    for (const step of steps) {
      const line = span("line", "");
      const cmd = span("cmd", "");
      const cursor = span("cursor", "");
      line.append(prompt(), cmd, cursor);
      screen.append(line);
      if (!reduceMotion) await sleep(400);
      for (const ch of step.cmd) {
        if (id !== runId) return;
        cmd.textContent += ch;
        if (!reduceMotion) await sleep(28 + Math.random() * 45);
      }
      cursor.remove();
      if (!reduceMotion) await sleep(250);
      for (const parts of step.out) {
        if (id !== runId) return;
        const out = span("line", "");
        parts.forEach(([cls, text]) => out.append(span(cls, text)));
        screen.append(out);
        if (!reduceMotion) await sleep(90);
      }
    }
    const end = span("line", "");
    end.append(prompt(), span("cursor", ""));
    screen.append(end);
  }

  term.querySelector(".replay").addEventListener("click", run);
  if (reduceMotion || !("IntersectionObserver" in window)) run();
  else {
    const tio = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) { tio.disconnect(); run(); }
    }, { threshold: 0.3 });
    tio.observe(term);
  }
}

// Faint "digital rain" of falling code behind every page
const rain = document.getElementById("rain");
if (rain && !reduceMotion) {
  const ctx = rain.getContext("2d");
  const chars = "01アイウエオカキクケコサシスセソ0123456789ABCDEF<>/{}$#";
  const size = 16;
  // use the current page's theme colours
  const css = getComputedStyle(document.body);
  const rgb = css.getPropertyValue("--a-rgb").trim() || "57, 255, 138"; // falls back to green
  const colour = `rgb(${rgb})`;
  // bright tip on each stream for the coloured pages (the home page keeps its original look)
  const head = /theme-/.test(document.body.className)
    ? `rgb(${rgb.split(",").map(v => Math.round(Number(v) + (255 - Number(v)) * 0.65)).join(",")})`
    : colour;
  const bg = css.getPropertyValue("--bg").trim();
  const fade = /^#[0-9a-f]{6}$/i.test(bg) ? bg + "1f" : "rgba(0, 0, 0, 0.12)"; // background colour at ~12% opacity
  let cols = [];
  const resize = () => {
    rain.width = window.innerWidth;
    rain.height = window.innerHeight;
    cols = Array.from({ length: Math.ceil(rain.width / size) }, () => Math.random() * -50);
  };
  resize();
  window.addEventListener("resize", resize);
  let last = 0;
  const draw = t => {
    requestAnimationFrame(draw);
    if (t - last < 60) return; // about 16 frames a second keeps it calm and light on the CPU
    last = t;
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, rain.width, rain.height);
    ctx.font = `${size}px "JetBrains Mono", monospace`;
    cols.forEach((y, i) => {
      const ch = () => chars[Math.floor(Math.random() * chars.length)];
      // repaint the previous tip in the normal colour, then draw a bright new tip
      if (head !== colour) {
        ctx.fillStyle = colour;
        ctx.fillText(ch(), i * size, (y - 1) * size);
      }
      ctx.fillStyle = head;
      ctx.fillText(ch(), i * size, y * size);
      cols[i] = y * size > rain.height && Math.random() > 0.975 ? 0 : y + 1;
    });
  };
  requestAnimationFrame(draw);
}
