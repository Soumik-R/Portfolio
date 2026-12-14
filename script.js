/* =========================================================
   SOUMIK ROY — neural interface portfolio
   ========================================================= */

/* >>> EDIT THESE: your profile links <<< */
const LINKS = {
  linkedin: "https://www.linkedin.com/in/mesoumikr/",
  github: "https://github.com/Soumik-R",
  resume: "mailto:me.soumikr@gmail.com?subject=R%C3%A9sum%C3%A9%20request",
};
const EMAIL = "me.soumikr@gmail.com";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(pointer: fine)").matches;

/* ---------------- SMOOTH SCROLL (Lenis) ---------------- */
const lenis = !reduceMotion && window.Lenis ? new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.95 }) : null;
if (lenis) (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
function scrollToTarget(target) {
  if (lenis) return lenis.scrollTo(target, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
  if (typeof target === "number") scrollTo({ top: target, behavior: "smooth" });
  else target.scrollIntoView({ behavior: "smooth" });
}
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute("href");
  const el = id === "#" || id === "#top" ? 0 : document.querySelector(id);
  if (el === null) return;
  e.preventDefault();
  scrollToTarget(el);
});

$$("[data-link]").forEach((a) => (a.href = LINKS[a.dataset.link] || "#"));

/* ---------------- TEXT SCRAMBLE ---------------- */
const GLYPHS = "!<>-_\\/[]{}=+*^?#01ΣΔλ";
function scramble(el, duration = 900) {
  const final = el.dataset.final || el.textContent;
  el.dataset.final = final;
  const start = performance.now();
  (function frame(now) {
    const p = clamp((now - start) / duration, 0, 1);
    let out = "";
    for (let i = 0; i < final.length; i++) {
      const reveal = i / final.length < p;
      out += reveal || final[i] === " " ? final[i] : GLYPHS[(Math.random() * GLYPHS.length) | 0];
    }
    el.textContent = out;
    if (p < 1) requestAnimationFrame(frame);
  })(start);
}

/* ---------------- BOOT SEQUENCE ---------------- */
(function boot() {
  const bootEl = $("#boot");
  const lines = [
    "> loading soumik-roy.v2026 …",
    "> weights: vit_btech_aiml.ckpt  ✓",
    "> modules: vision · nlp · healthcare  ✓",
    "> citations: springer · cambridge  ✓",
    "> compiling curiosity …  ✓",
    "> ready.",
  ];
  document.body.classList.add("booting");
  lenis && lenis.stop();
  let i = 0, finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    bootEl.classList.add("done");
    document.body.classList.remove("booting");
    lenis && lenis.start();
    $$(".hero-name [data-scramble]").forEach((el, k) => setTimeout(() => scramble(el, 1100), k * 180));
    setTimeout(() => net && net.burst(), 300);
  };
  if (reduceMotion || /[?&]skip/.test(location.search) || sessionStorage.getItem("booted")) return finish();
  sessionStorage.setItem("booted", "1");
  const tick = setInterval(() => {
    const d = document.createElement("div");
    d.textContent = lines[i];
    if (lines[i].includes("✓") || i === lines.length - 1) d.className = "ok";
    $("#bootLines").appendChild(d);
    $("#bootFill").style.width = ((i + 1) / lines.length) * 100 + "%";
    if (++i >= lines.length) { clearInterval(tick); setTimeout(finish, 350); }
  }, 210);
  bootEl.addEventListener("click", () => { clearInterval(tick); finish(); });
})();

/* ---------------- CURSOR ---------------- */
if (finePointer) {
  const dot = $("#cDot"), ring = $("#cRing"), label = $("#cLabel");
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
  dot.style.opacity = ring.style.opacity = 0;
  addEventListener("mousemove", (e) => {
    dot.style.opacity = ring.style.opacity = 1;
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate(${mx}px,${my}px)`;
  });
  (function loop() {
    rx = lerp(rx, mx, 0.18); ry = lerp(ry, my, 0.18);
    ring.style.transform = `translate(${rx}px,${ry}px)`;
    requestAnimationFrame(loop);
  })();
  document.addEventListener("mouseover", (e) => {
    const t = e.target.closest("[data-cursor]");
    ring.classList.toggle("hover", !!t);
    label.textContent = t ? t.dataset.cursor : "";
  });
}

/* ---------------- HERO NEURAL NETWORK ---------------- */
const net = (function () {
  const c = $("#net");
  if (!c) return null;
  const ctx = c.getContext("2d");
  const sizes = [4, 6, 8, 6, 3];
  const inLabels = ["data", "code", "curiosity", "coffee"];
  const outLabels = ["vision", "language", "impact"];
  let W, H, k = 1, layers = [], pulses = [], mouse = { x: -9999, y: -9999 }, running = true, last = 0, spawnT = 0;

  function build() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = c.clientWidth; H = c.clientHeight;
    k = Math.max(1, W / 1500); // grow strokes & nodes on wide screens
    c.width = W * dpr; c.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const mobile = W < 900;
    let x0 = W * 0.12, x1 = W * 0.88, y0 = H * 0.12, y1 = H * 0.88;
    if (!mobile) {
      // place the network in the open space right of "ROY" and below "SOUMIK"
      const nameEl = $(".hero-name"), cs = getComputedStyle(nameEl), fs = parseFloat(cs.fontSize);
      const nr = nameEl.getBoundingClientRect(), cr = c.getBoundingClientRect();
      ctx.font = `800 ${fs}px Unbounded`;
      const royRight = nr.left - cr.left + ctx.measureText("ROY").width - fs * 0.12;
      const line1Bottom = nr.top - cr.top + fs * 0.86;
      x0 = Math.max(royRight + 110 * k, W * 0.5); x1 = W * 0.92;
      y0 = line1Bottom + fs * 0.3; y1 = H * 0.86;
      if (x1 - x0 < W * 0.28 || y1 - y0 < H * 0.3) { x0 = W * 0.5; x1 = W * 0.9; y0 = H * 0.2; y1 = H * 0.82; }
    }
    layers = sizes.map((n, li) =>
      Array.from({ length: n }, (_, j) => ({
        bx: x0 + ((x1 - x0) * li) / (sizes.length - 1),
        by: y0 + ((y1 - y0) * (j + 0.5)) / n,
        x: 0, y: 0, a: 0, ph: Math.random() * 6.28,
        label: li === 0 ? inLabels[j] : li === sizes.length - 1 ? outLabels[j] : null,
      }))
    );
    pulses = [];
  }

  function fire(li, ni) {
    const node = layers[li][ni];
    node.a = 1;
    if (li >= layers.length - 1 || pulses.length > 160) return;
    const next = layers[li + 1];
    const k = 1 + ((Math.random() * 2) | 0);
    for (let q = 0; q < k; q++)
      pulses.push({ l: li, a: ni, b: (Math.random() * next.length) | 0, t: 0, s: 0.9 + Math.random() * 0.7 });
  }

  function burst() { layers[0].forEach((_, i) => setTimeout(() => fire(0, i), i * 60)); }

  function frame(now) {
    if (!running) return;
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    const t = now / 1000;
    ctx.clearRect(0, 0, W, H);

    spawnT += dt;
    if (spawnT > 0.8) { spawnT = 0; fire(0, (Math.random() * layers[0].length) | 0); }

    // positions + mouse influence
    for (const L of layers) for (const n of L) {
      n.x = n.bx + Math.sin(t * 0.9 + n.ph) * 6 * k;
      n.y = n.by + Math.cos(t * 0.7 + n.ph) * 8 * k;
      const dx = mouse.x - n.x, dy = mouse.y - n.y, d = Math.hypot(dx, dy);
      if (d < 140 * k) { n.a = Math.max(n.a, 1 - d / (140 * k)); n.x += dx * 0.08; n.y += dy * 0.08; }
      n.a *= 0.965;
    }

    // edges
    for (let li = 0; li < layers.length - 1; li++)
      for (const a of layers[li]) for (const b of layers[li + 1]) {
        const act = Math.max(a.a, b.a);
        ctx.strokeStyle = `rgba(61,240,255,${0.05 + act * 0.25})`;
        ctx.lineWidth = k;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }

    // pulses
    for (let i = pulses.length - 1; i >= 0; i--) {
      const p = pulses[i];
      p.t += dt * p.s;
      const A = layers[p.l][p.a], B = layers[p.l + 1][p.b];
      if (p.t >= 1) { pulses.splice(i, 1); fire(p.l + 1, p.b); continue; }
      const x = lerp(A.x, B.x, p.t), y = lerp(A.y, B.y, p.t);
      const tx = lerp(A.x, B.x, Math.max(0, p.t - 0.12)), ty = lerp(A.y, B.y, Math.max(0, p.t - 0.12));
      const g = ctx.createLinearGradient(tx, ty, x, y);
      g.addColorStop(0, "rgba(198,255,61,0)"); g.addColorStop(1, "rgba(198,255,61,.9)");
      ctx.strokeStyle = g; ctx.lineWidth = 2 * k;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(x, y); ctx.stroke();
      ctx.fillStyle = "#c6ff3d";
      ctx.beginPath(); ctx.arc(x, y, 2.2 * k, 0, 6.29); ctx.fill();
    }

    // nodes
    ctx.font = `${11 * k}px 'JetBrains Mono', monospace`;
    for (let li = 0; li < layers.length; li++) for (const n of layers[li]) {
      const r = (3.5 + n.a * 4) * k;
      if (n.a > 0.05) {
        const glow = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, 26 * k);
        glow.addColorStop(0, `rgba(198,255,61,${0.35 * n.a})`); glow.addColorStop(1, "rgba(198,255,61,0)");
        ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(n.x, n.y, 26 * k, 0, 6.29); ctx.fill();
      }
      ctx.fillStyle = n.a > 0.3 ? "#c6ff3d" : "#0b0d14";
      ctx.strokeStyle = n.a > 0.3 ? "#c6ff3d" : "rgba(61,240,255,.6)";
      ctx.lineWidth = 1.4 * k;
      ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, 6.29); ctx.fill(); ctx.stroke();
      if (n.label && W >= 900) {
        ctx.fillStyle = `rgba(232,236,241,${0.35 + n.a * 0.6})`;
        ctx.textAlign = li === 0 ? "right" : "left";
        ctx.fillText(n.label, n.x + (li === 0 ? -14 : 14) * k, n.y + 4);
      }
    }
    requestAnimationFrame(frame);
  }

  build();
  addEventListener("resize", build);
  document.fonts && document.fonts.ready.then(build);
  const hero = $("#hero");
  hero.addEventListener("mousemove", (e) => { const r = c.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  hero.addEventListener("mouseleave", () => (mouse.x = mouse.y = -9999));
  hero.addEventListener("click", (e) => { if (!e.target.closest("a,button")) burst(); });
  new IntersectionObserver(([en]) => {
    const was = running; running = en.isIntersecting;
    if (running && !was) { last = performance.now(); requestAnimationFrame(frame); }
  }).observe(hero);
  last = performance.now();
  requestAnimationFrame(frame);
  return { burst };
})();

/* ---------------- HERO ROTATOR + CLOCK ---------------- */
(function () {
  const words = ["see", "hear", "speak", "move safely", "stay healthy"];
  const el = $("#rotWord"); let i = 0;
  setInterval(() => {
    el.classList.add("out");
    setTimeout(() => { i = (i + 1) % words.length; el.textContent = words[i]; el.classList.remove("out"); }, 350);
  }, 2200);
  const clock = $("#clock");
  const tick = () => (clock.textContent = new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata" }));
  tick(); setInterval(tick, 1000);
})();

/* ---------------- REVEALS, COUNTERS, RINGS ---------------- */
function countUp(el) {
  const target = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), start = performance.now(), dur = 1600;
  (function f(now) {
    const p = clamp((now - start) / dur, 0, 1), e = 1 - Math.pow(1 - p, 4);
    el.textContent = (target * e).toFixed(dec);
    if (p < 1) requestAnimationFrame(f);
  })(start);
}
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    const el = en.target;
    el.classList.add("in");
    $$("[data-scramble]", el).forEach((h) => scramble(h));
    $$("[data-count]", el).forEach(countUp);
    $$(".ring[data-val]", el).forEach((r) => ($(".arc", r).style.strokeDashoffset = 163.4 * (1 - parseFloat(r.dataset.val) / 100)));
    io.unobserve(el);
  });
}, { threshold: 0.15 });
$$(".reveal").forEach((el) => io.observe(el));

/* active nav link */
const navIO = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (en.isIntersecting) $$(".nav-links a").forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
$$("section[id]").forEach((s) => navIO.observe(s));

/* ---------------- EPOCH HUD + TIMELINE FILL ---------------- */
(function () {
  const hud = $("#hud"), ep = $("#hEpoch"), lo = $("#hLoss"), ac = $("#hAcc");
  const spark = $("#lossSpark"), sctx = spark.getContext("2d");
  const lossAt = (p) => 2.3 * Math.exp(-4.2 * p) + 0.03;
  const tl = $("#timeline"), fill = $("#tlFill");
  function update() {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = clamp(scrollY / Math.max(max, 1), 0, 1);
    hud.classList.toggle("show", scrollY > innerHeight * 0.3);
    const noise = (Math.sin(scrollY * 0.05) * 0.5 + 0.5) * 0.04 * (1 - p);
    ep.textContent = String(Math.round(p * 100)).padStart(3, "0");
    lo.textContent = (lossAt(p) + noise).toFixed(3);
    ac.textContent = (98.4 * (1 - Math.exp(-4.5 * p))).toFixed(1);
    // sparkline
    sctx.clearRect(0, 0, 120, 34);
    sctx.strokeStyle = "rgba(232,236,241,.12)"; sctx.beginPath(); sctx.moveTo(0, 33); sctx.lineTo(120, 33); sctx.stroke();
    sctx.strokeStyle = "#c6ff3d"; sctx.lineWidth = 1.5; sctx.beginPath();
    const N = 40;
    for (let i = 0; i <= N; i++) {
      const q = (i / N) * p, x = (i / N) * 120 * Math.max(p, 0.02), y = 32 - (lossAt(q) / 2.33) * 30;
      i ? sctx.lineTo(x, y) : sctx.moveTo(x, y);
    }
    sctx.stroke();
    // timeline
    const r = tl.getBoundingClientRect();
    fill.style.height = clamp((innerHeight * 0.6 - r.top) / r.height, 0, 1) * 100 + "%";
  }
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  update();
})();

/* ---------------- TILT, SPOTLIGHT, MAGNETIC ---------------- */
if (finePointer && !reduceMotion) {
  $$(".spot").forEach((el) => el.addEventListener("mousemove", (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", e.clientX - r.left + "px");
    el.style.setProperty("--my", e.clientY - r.top + "px");
  }));
  $$(".tilt").forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg)`;
    });
    el.addEventListener("mouseleave", () => (el.style.transform = ""));
  });
  $$(".magnetic").forEach((el) => {
    el.style.transition = (getComputedStyle(el).transition || "") + ", transform .35s cubic-bezier(.2,.8,.2,1)";
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
    });
    el.addEventListener("mouseleave", () => (el.style.transform = ""));
  });
}

/* run an animation loop only while its element is on screen */
function whileVisible(el, start, stop) {
  new IntersectionObserver(([en]) => (en.isIntersecting ? start() : stop())).observe(el);
}

/* ---------------- YOLO DEMO (Divya-Drishti) ---------------- */
(function () {
  const box = $("#bbox"), lbl = $("#bboxLbl"), voice = $("#yoloVoice");
  const frames = [
    { x: 14, y: 26, w: 15, h: 64, l: "person 0.97", v: "person on your left, 2 meters" },
    { x: 43, y: 41, w: 18, h: 50, l: "chair 0.94", v: "chair straight ahead, 1 meter" },
    { x: 72, y: 12, w: 6.5, h: 78, l: "pole 0.96", v: "pole on your right, 3 meters" },
    { x: 78, y: 69, w: 21, h: 24, l: "stairs 0.92", v: "stairs ahead on the right, watch your step" },
  ];
  let i = 0, timer = null;
  function show() {
    const f = frames[i];
    Object.assign(box.style, { left: f.x + "%", top: f.y + "%", width: f.w + "%", height: f.h + "%" });
    lbl.textContent = f.l;
    voice.textContent = `🔊 "${f.v}"`;
    i = (i + 1) % frames.length;
  }
  show();
  whileVisible($("#yolo"), () => { if (!timer) timer = setInterval(show, 2200); }, () => { clearInterval(timer); timer = null; });
})();

/* ---------------- HAND LANDMARK DEMO (Hasth-Akshar) ---------------- */
(function () {
  const c = $("#hand"), ctx = c.getContext("2d");
  let W, H, hk = 1, raf = null;
  const fingers = [
    { base: [-0.09, -0.07], ang: -2.3, lens: [0.1, 0.085, 0.07], thumb: true },
    { base: [-0.075, -0.3], ang: -1.74, lens: [0.13, 0.08, 0.07] },
    { base: [0, -0.315], ang: -1.57, lens: [0.145, 0.09, 0.075] },
    { base: [0.07, -0.295], ang: -1.42, lens: [0.13, 0.085, 0.07] },
    { base: [0.13, -0.25], ang: -1.27, lens: [0.1, 0.065, 0.06] },
  ];
  const CONN = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[0,17],[17,18],[18,19],[19,20]];
  // illustrative poses -> Devanagari predictions
  const poses = [
    { f: [0, 0, 0, 0, 0], ch: "नमस्ते" },
    { f: [0.9, 1, 1, 1, 1], ch: "अ" },
    { f: [0.9, 0, 1, 1, 1], ch: "क" },
    { f: [0.9, 0, 0, 1, 1], ch: "ख" },
    { f: [0.9, 0, 0, 0, 1], ch: "ग" },
    { f: [0.9, 1, 1, 1, 0], ch: "इ" },
  ];
  let cur = poses[0].f.slice(), pi = 0, poseT = 0, last = 0;
  const charEl = $("#hpChar"), confEl = $("#hpConf"), barEl = $("#hpBar");

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = c.clientWidth; H = c.clientHeight;
    hk = Math.max(1, W / 650);
    c.width = W * dpr; c.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function setPred() {
    const conf = (0.92 + Math.random() * 0.07).toFixed(2);
    charEl.textContent = poses[pi].ch;
    charEl.style.fontSize = poses[pi].ch.length > 1 ? "1.9rem" : "";
    confEl.textContent = conf;
    barEl.style.width = conf * 100 + "%";
    charEl.classList.add("pop"); setTimeout(() => charEl.classList.remove("pop"), 300);
  }

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    const t = now / 1000;
    poseT += dt;
    if (poseT > 2.2) { poseT = 0; pi = (pi + 1) % poses.length; setPred(); }
    const target = poses[pi].f;
    for (let k = 0; k < 5; k++) cur[k] = lerp(cur[k], target[k], 0.09);

    ctx.clearRect(0, 0, W, H);
    // dotted backdrop
    ctx.fillStyle = "rgba(232,236,241,.06)";
    for (let x = 12 * hk; x < W; x += 24 * hk) for (let y = 12 * hk; y < H; y += 24 * hk) ctx.fillRect(x, y, 1.5 * hk, 1.5 * hk);

    const S = Math.min(H * 1.05, W * 1.1), wx = W * 0.4, wy = H * 0.9;
    const sway = Math.sin(t * 0.8) * 0.06;
    const rot = (x, y) => [wx + (x * Math.cos(sway) - y * Math.sin(sway)) * S, wy + (x * Math.sin(sway) + y * Math.cos(sway)) * S];

    const pts = [[0, 0, 0]]; // [x, y, depth]
    fingers.forEach((fg, k) => {
      const f = clamp(cur[k] + Math.sin(t * 2 + k) * 0.03, 0, 1);
      let x = fg.base[0], y = fg.base[1];
      pts.push([x, y, 0]);
      let pitch = 0;
      fg.lens.forEach((len, j) => {
        if (fg.thumb) {
          const a = fg.ang + f * (0.55 + 0.35 * j);
          const l = len * (1 - f * 0.25);
          x += Math.cos(a) * l; y += Math.sin(a) * l;
          pts.push([x, y, f * 0.5]);
        } else {
          pitch += f * [1.5, 1.7, 1.1][j];
          const l = len * Math.cos(pitch);
          x += Math.cos(fg.ang) * l; y += Math.sin(fg.ang) * l;
          pts.push([x, y, Math.sin(Math.min(pitch, Math.PI / 2))]);
        }
      });
    });
    const P = pts.map(([x, y, d]) => [...rot(x, y), d]);

    // detection box around hand
    const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]);
    const pad = 18 * hk, bx = Math.min(...xs) - pad, by = Math.min(...ys) - pad, bw = Math.max(...xs) - bx + pad, bh = Math.max(...ys) - by + pad;
    ctx.strokeStyle = "rgba(198,255,61,.5)"; ctx.setLineDash([6 * hk, 6 * hk]); ctx.lineWidth = hk;
    ctx.strokeRect(bx, by, bw, bh); ctx.setLineDash([]);
    ctx.fillStyle = "rgba(198,255,61,.85)"; ctx.font = `${11 * hk}px 'JetBrains Mono', monospace`; ctx.textAlign = "left";
    ctx.fillText("hand 0.99", bx, by - 6 * hk);

    // bones
    ctx.shadowColor = "#3df0ff"; ctx.shadowBlur = 12 * hk;
    ctx.strokeStyle = "rgba(61,240,255,.85)"; ctx.lineWidth = 2.5 * hk; ctx.lineCap = "round";
    CONN.forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(P[a][0], P[a][1]); ctx.lineTo(P[b][0], P[b][1]); ctx.stroke(); });
    // joints
    ctx.shadowColor = "#c6ff3d";
    P.forEach((p, i) => {
      const tip = [4, 8, 12, 16, 20].includes(i);
      ctx.fillStyle = tip ? "#c6ff3d" : "#e8ecf1";
      ctx.beginPath(); ctx.arc(p[0], p[1], ((tip ? 5 : 3.5) + p[2] * 1.5) * hk, 0, 6.29); ctx.fill();
    });
    ctx.shadowBlur = 0;
    raf = requestAnimationFrame(frame);
  }
  resize(); addEventListener("resize", resize); setPred();
  whileVisible(c, () => { if (!raf) { last = performance.now(); resize(); raf = requestAnimationFrame(frame); } },
    () => { cancelAnimationFrame(raf); raf = null; });
})();

/* ---------------- COPY EMAIL + TOAST ---------------- */
async function copyEmail() {
  try { await navigator.clipboard.writeText(EMAIL); } catch { location.href = "mailto:" + EMAIL; return; }
  const s = $("#copyState"); s.textContent = "copied ✓";
  setTimeout(() => (s.textContent = "copy"), 1800);
}
$("#copyEmail").addEventListener("click", copyEmail);

/* ---------------- SOUMIK GPT ---------------- */
const chat = (function () {
  const panel = $("#chat"), body = $("#chatBody"), sugg = $("#chatSugg"), form = $("#chatForm"), input = $("#chatInput");
  const KB = [
    { k: ["hi", "hello", "hey", "yo", "namaste"], a: "Hey! 👋 I'm a tiny model trained on Soumik's résumé. Ask me about his projects, research, experience or how to hire him." },
    { k: ["project", "build", "built", "work", "divya", "hasth", "sign", "drishti", "akshar"],
      a: "Two favourites:\n\n◆ Divya-Drishti: gesture→speech for the hearing-impaired (91% accuracy) plus YOLOv5 obstacle detection for the visually impaired (96% precision), with a GPS SOS system.\n\n◆ Hasth-Akshar: Devanagari sign-language detection with MediaPipe + LSTM, trained on 1,000+ custom samples, 94.5% accurate and light enough for low-end hardware." },
    { k: ["research", "paper", "publication", "publish", "springer", "cambridge", "immunyx", "onco", "cardio", "vaccine", "ctgan", "breast", "twitter", "sentiment"],
      a: "Published research:\n\n◆ Immunyx: \"Vaccine Sentiment Analysis: A Twitter Study Using NLP and ML Approach\" (Springer Nature, CCIS vol 2334)\n◆ OncoSynth: \"Evaluation of Synthetic Data Generation Using CTGAN for Breast Cancer Classification\" (Cambridge Scholars, 2026)\n◆ CardioX (ongoing): Boruta + TabTransformer heart-disease prediction, 87% accuracy / 0.86 F1\n\nLinks to both published papers are on the Research cards." },
    { k: ["experience", "intern", "job", "company", "veup", "enerquest", "worked", "qwiiksy", "startup", "current", "now", "working on", "currently"],
      a: "◆ Now: ML Engineer @ Qwiiksy (startup, since Oct 2025): creates ML models in Python and integrates them into the product, builds with React + TypeScript, and leads the business side.\n\n◆ ML Intern @ Veup Technologies: LLM chatbot with LangChain, React Native + TypeScript front-end, Typesense search.\n\n◆ Software Dev Intern @ EnerQuest Solutions: React/TS front-end (+35% engagement), Express API with a Transformer NLP chatbot (+40% perf, +25% SEO)." },
    { k: ["skill", "stack", "tech", "language", "framework", "tool", "know"],
      a: "AI/ML: PyTorch, TensorFlow, Keras, Hugging Face, scikit-learn, OpenCV, MediaPipe, YOLOv5, LangChain.\nCode: Python, Java, JavaScript/TypeScript, MySQL.\nShip: React, React Native, Node.js, Express, AWS, Power BI, Tableau, Git." },
    { k: ["award", "achievement", "win", "won", "hackathon", "rank", "amazon", "aws", "competition"],
      a: "🏆 #2 of 1,500+ teams at the Zelestra × AWS ML Ascend Challenge 2025\n🏆 Top 100 of 30,000+ teams at the Amazon ML Challenge 2025\n🏆 Finalist at Jatayu S5 (Virtusa) with TradeDocAI, an AI legal-form auditor" },
    { k: ["education", "college", "university", "vit", "degree", "study"],
      a: "B.Tech in AI & Machine Learning at VIT (2022–2026). He also founded Eureka Club (100+ members, 7+ papers) and was on the IoT Club core tech team." },
    { k: ["location", "based", "where", "city", "live", "bengaluru", "bangalore", "relocate", "remote"],
      a: "📍 Soumik is based in Bengaluru, India, and is open to on-site, hybrid or remote AI/ML roles." },
    { k: ["hire", "contact", "email", "reach", "available", "job offer", "role", "mail", "linkedin", "github", "social"],
      a: `Soumik is open to AI/ML engineering roles. 🚀\nEmail: ${EMAIL}\nLinkedIn: linkedin.com/in/mesoumikr\nGitHub: github.com/Soumik-R\nOr scroll to the contact section; the email button copies the address in one click.` },
    { k: ["eden", "bot", "assistant", "your name", "are you"],
      a: "I'm E.D.E.N ✦ Soumik's AI assistant. I live inside this portfolio and know everything on his résumé: projects, research, experience, wins and how to reach him. Ask away!" },
    { k: ["who", "about", "yourself", "soumik"],
      a: "Soumik Roy is an AI/ML engineer from VIT who builds models that help people see, hear and speak. He does computer vision, NLP and healthcare ML, and ships full-stack products around them." },
  ];
  const SUGG = ["Best projects?", "Publications?", "Experience?", "Wins?", "How to hire?"];
  let greeted = false;

  function add(text, who) {
    const m = document.createElement("div");
    m.className = "msg " + who; m.textContent = text;
    body.appendChild(m); body.scrollTop = body.scrollHeight;
    return m;
  }
  function stream(text) {
    const m = add("", "bot typing"); let i = 0;
    const iv = setInterval(() => {
      i += 3; m.textContent = text.slice(0, i); body.scrollTop = body.scrollHeight;
      if (i >= text.length) { clearInterval(iv); m.classList.remove("typing"); }
    }, 16);
  }
  function answer(q) {
    const s = q.toLowerCase().replace(/\be\.\s*d\.\s*e\.\s*n\.?/g, "eden"), words = s.match(/[a-z]+/g) || [];
    // short keywords must match a whole word ("yo" shouldn't match "your"); longer ones match word prefixes
    const hit = (k) => (k.includes(" ") ? s.includes(k) : words.some((w) => (k.length <= 3 ? w === k : w.startsWith(k))));
    let best = null, score = 0;
    KB.forEach((e) => { const sc = e.k.filter(hit).length; if (sc > score) { score = sc; best = e; } });
    return best ? best.a : "Hmm, that's outside my tiny training set 😅 Try asking about projects, research, experience, skills, wins or hiring.";
  }
  function ask(q) {
    if (!q.trim()) return;
    add(q, "me");
    setTimeout(() => stream(answer(q)), 350);
  }
  SUGG.forEach((s) => {
    const b = document.createElement("button"); b.textContent = s; b.type = "button";
    b.onclick = () => ask(s); sugg.appendChild(b);
  });
  form.addEventListener("submit", (e) => { e.preventDefault(); ask(input.value); input.value = ""; });

  function open() {
    panel.classList.add("open"); panel.setAttribute("aria-hidden", "false"); $("#chatOrb").classList.add("active");
    if (!greeted) { greeted = true; stream("Hi, I'm E.D.E.N ✦\nSoumik's AI assistant. Ask me anything about his projects, research, experience or how to hire him."); }
    setTimeout(() => input.focus(), 200);
  }
  function close() { panel.classList.remove("open"); panel.setAttribute("aria-hidden", "true"); $("#chatOrb").classList.remove("active"); }
  $("#chatOrb").addEventListener("click", () => (panel.classList.contains("open") ? close() : open()));
  $("#chatClose").addEventListener("click", close);
  $("#heroChat").addEventListener("click", open);
  return { open, close };
})();

/* ---------------- COMMAND PALETTE ---------------- */
(function () {
  const pal = $("#palette"), input = $("#palInput"), list = $("#palList");
  const go = (id) => () => scrollToTarget(document.getElementById(id));
  const CMDS = [
    { t: "Go to About", h: "section", run: go("about") },
    { t: "Go to Experience", h: "section", run: go("experience") },
    { t: "Go to Projects", h: "section", run: go("projects") },
    { t: "Go to Research", h: "section", run: go("research") },
    { t: "Go to Wins", h: "section", run: go("wins") },
    { t: "Go to Stack", h: "section", run: go("skills") },
    { t: "Go to Contact", h: "section", run: go("contact") },
    { t: "Copy email address", h: "action", run: copyEmail },
    { t: "Ask E.D.E.N", h: "action", run: () => chat.open() },
    { t: "Fire a forward pass", h: "fun", run: () => { scrollToTarget(0); setTimeout(() => net && net.burst(), 1200); } },
    { t: "Open LinkedIn", h: "link", run: () => open(LINKS.linkedin, "_blank") },
    { t: "Open GitHub", h: "link", run: () => open(LINKS.github, "_blank") },
    { t: "Request résumé", h: "email", run: () => (location.href = LINKS.resume) },
  ];
  let items = CMDS, sel = 0;
  function render() {
    const q = input.value.toLowerCase();
    items = CMDS.filter((c) => c.t.toLowerCase().includes(q));
    sel = clamp(sel, 0, Math.max(items.length - 1, 0));
    list.innerHTML = "";
    items.forEach((c, i) => {
      const li = document.createElement("li");
      li.className = i === sel ? "sel" : "";
      li.innerHTML = `<span></span><small>${c.h}</small>`;
      li.firstChild.textContent = c.t;
      li.onmouseenter = () => { sel = i; [...list.children].forEach((x, j) => x.classList.toggle("sel", j === sel)); };
      li.onclick = () => run(i);
      list.appendChild(li);
    });
  }
  function run(i) { const c = items[i]; if (!c) return; close(); c.run(); }
  function openP() { pal.classList.add("open"); pal.setAttribute("aria-hidden", "false"); input.value = ""; sel = 0; render(); setTimeout(() => input.focus(), 50); }
  function close() { pal.classList.remove("open"); pal.setAttribute("aria-hidden", "true"); }
  input.addEventListener("input", () => { sel = 0; render(); });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); sel = (sel + 1) % items.length; render(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); sel = (sel - 1 + items.length) % items.length; render(); }
    else if (e.key === "Enter") run(sel);
  });
  addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); pal.classList.contains("open") ? close() : openP(); }
    else if (e.key === "Escape") { close(); chat.close(); }
  });
  pal.addEventListener("click", (e) => { if (e.target === pal) close(); });
  $("#openPalette").addEventListener("click", openP);
})();

/* ---------------- SCROLL FX: progress, layer rail, hero exit, velocity ---------------- */
(function () {
  const root = document.documentElement, bar = $("#scrollBar"), rail = $("#rail");
  const hero = $("#hero");
  const LAYERS = [
    ["about", "input"], ["experience", "hidden"], ["projects", "inference"], ["research", "weights"],
    ["wins", "leaderboard"], ["skills", "params"], ["contact", "output"],
  ];
  const secs = LAYERS.map(([id]) => document.getElementById(id));
  rail.innerHTML = '<div class="rail-fill"></div>' + LAYERS.map(([id, name], i) =>
    `<a href="#${id}"><span><b>0${i + 1}</b>${name}</span><i></i></a>`).join("");
  const links = $$("a", rail), fill = $(".rail-fill", rail);

  let lastY = scrollY, vel = 0, lastSkew = 0, lastHeroP = -1;
  function frame() {
    const y = scrollY, max = root.scrollHeight - innerHeight;
    // progress line
    bar.style.transform = `scaleX(${clamp(y / Math.max(max, 1), 0, 1)})`;

    // velocity -> skew (marquee leans into the scroll)
    vel = lerp(vel, y - lastY, 0.15); lastY = y;
    const skew = Math.round(clamp(vel * 0.25, -6, 6) * 10) / 10;
    if (skew !== lastSkew) { root.style.setProperty("--skew", skew); lastSkew = skew; }

    // hero dissolves as you scroll away from it
    const hp = clamp(y / hero.offsetHeight, 0, 1);
    if (!reduceMotion && Math.abs(hp - lastHeroP) > 0.001) {
      lastHeroP = hp;
      hero.style.setProperty("--hp", hp.toFixed(4)); // CSS turns this into the dissolve
    }

    // layer rail: which section is the "signal" in?
    rail.classList.toggle("show", y > innerHeight * 0.5);
    const mid = y + innerHeight * 0.45;
    let active = -1;
    secs.forEach((s, i) => { if (s.offsetTop <= mid) active = i; });
    let f = 0;
    if (active >= 0) {
      const a = secs[active], b = secs[active + 1];
      const frac = b ? clamp((mid - a.offsetTop) / (b.offsetTop - a.offsetTop), 0, 1) : 0;
      f = (active + frac) / (secs.length - 1);
    }
    if (y >= max - 2) { active = secs.length - 1; f = 1; }
    const first = links[0].offsetTop + links[0].offsetHeight / 2, last = links[links.length - 1].offsetTop + links[0].offsetHeight / 2;
    fill.style.top = first + "px";
    fill.style.height = Math.max(0, f) * (last - first) + "px";
    links.forEach((l, i) => { l.classList.toggle("active", i === active); l.classList.toggle("passed", i < active); });

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
