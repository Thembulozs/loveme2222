(() => {
  "use strict";

  const CFG = Object.assign(
    {
      herName: "Em Yêu",
      fromName: "Anh",
      introText: "Anh có một món quà nhỏ dành cho em",
      introButton: "Chạm để mở 💌",
      message: ["Anh yêu em ❤"],
      startDate: "",
      counterText: "Chúng mình đã bên nhau {days} ngày",
      music: "",
      pageTitle: "Gửi em ❤",
    },
    window.LOVE_CONFIG || {}
  );

  const $ = (id) => document.getElementById(id);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- Điền nội dung từ config ---------------- */
  document.title = CFG.pageTitle;
  $("introText").textContent = CFG.introText;
  $("openBtn").textContent = CFG.introButton;
  $("herName").textContent = CFG.herName;
  $("letterSign").textContent = CFG.fromName ? "— " + CFG.fromName + " ❤" : "";

  if (CFG.startDate) {
    const start = new Date(CFG.startDate + "T00:00:00");
    if (!isNaN(start)) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const days = Math.max(0, Math.round((today - start) / 86400000));
      const el = $("counter");
      el.textContent = CFG.counterText.replace("{days}", days.toLocaleString("vi-VN"));
      el.hidden = false;
    }
  }

  /* ---------------- Canvas setup ---------------- */
  const sky = $("sky");
  const skyCtx = sky.getContext("2d");
  const cvs = $("heart");
  const ctx = cvs.getContext("2d");

  let W = 0, H = 0, DPR = 1;
  const layout = { hx: 0, hy: 0, k: 1, wide: false };

  // Trái tim tham số: x = 16 sin³t, y = 13cos t − 5cos2t − 2cos3t − cos4t
  // y nằm trong khoảng [-17, 12] → dời 2.5 để tâm khung nằm ở giữa.
  const HX = (t) => 16 * Math.pow(Math.sin(t), 3);
  const HY = (t) => 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 2.5;

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    for (const c of [sky, cvs]) {
      c.width = Math.round(W * DPR);
      c.height = Math.round(H * DPR);
    }
    skyCtx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

    layout.wide = W > H * 1.15 && W >= 640;
    if (layout.wide) {
      layout.hx = W * 0.3;
      layout.hy = H * 0.5;
      layout.k = Math.min((H * 0.62) / 29, (W * 0.44) / 32);
    } else {
      layout.hx = W / 2;
      layout.hy = Math.max(H * 0.29, 150);
      layout.k = Math.min((W * 0.78) / 32, (H * 0.38) / 29);
    }
    document.body.classList.toggle("wide", layout.wide);
    const root = document.documentElement.style;
    root.setProperty("--hx", layout.hx + "px");
    root.setProperty("--hy", layout.hy + "px");
    root.setProperty("--hh", 29 * layout.k + "px");

    buildStars();
  }

  /* ---------------- Bầu trời sao ---------------- */
  let stars = [];
  let shooting = null;
  function buildStars() {
    const n = Math.round(Math.min(220, (W * H) / 5000));
    stars = Array.from({ length: n }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.3 + 0.2,
      a: Math.random() * 0.6 + 0.2,
      sp: Math.random() * 2 + 0.5,
      ph: Math.random() * Math.PI * 2,
    }));
  }

  function drawSky(t) {
    skyCtx.clearRect(0, 0, W, H);
    for (const s of stars) {
      const a = s.a * (0.55 + 0.45 * Math.sin(t * s.sp + s.ph));
      skyCtx.fillStyle = `rgba(255,230,240,${a.toFixed(3)})`;
      skyCtx.beginPath();
      skyCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      skyCtx.fill();
    }
    if (!reduceMotion) {
      if (!shooting && Math.random() < 0.004) {
        shooting = { x: Math.random() * W * 0.8 + W * 0.2, y: Math.random() * H * 0.4, life: 0 };
      }
      if (shooting) {
        shooting.life += 0.02;
        const len = 120;
        const x = shooting.x - shooting.life * W * 0.5;
        const y = shooting.y + shooting.life * W * 0.25;
        const g = skyCtx.createLinearGradient(x, y, x + len, y - len / 2);
        g.addColorStop(0, `rgba(255,255,255,${0.9 * (1 - shooting.life)})`);
        g.addColorStop(1, "rgba(255,255,255,0)");
        skyCtx.strokeStyle = g;
        skyCtx.lineWidth = 1.5;
        skyCtx.beginPath();
        skyCtx.moveTo(x, y);
        skyCtx.lineTo(x + len, y - len / 2);
        skyCtx.stroke();
        if (shooting.life >= 1) shooting = null;
      }
    }
  }

  /* ---------------- Trái tim hạt ---------------- */
  const COLORS = ["#ff2e6e", "#ff4d8d", "#ff7aa8", "#ffb3cf", "#ffffff"];
  let particles = [];
  let heartStart = -1; // thời điểm bắt đầu tụ hạt

  function buildParticles() {
    const n = Math.round(Math.min(3600, Math.max(2300, (W * H) / 200)));
    particles = new Array(n);
    for (let i = 0; i < n; i++) {
      const t = Math.random() * Math.PI * 2;
      const roll = Math.random();
      let r, group;
      if (roll < 0.52) {
        r = 1 - Math.pow(Math.random(), 2) * 0.09; // viền sáng, dày
        group = 0;
      } else if (roll < 0.82) {
        r = 0.25 + 0.7 * Math.pow(Math.random(), 0.6); // phần ruột, thưa
        group = 1;
      } else {
        r = 1.02 + Math.random() * 0.18; // quầng sáng bên ngoài
        group = 2;
      }
      const ang = Math.random() * Math.PI * 2;
      const dist = Math.max(W, H) * (0.6 + Math.random() * 0.5);
      particles[i] = {
        ux: HX(t) * r,
        uy: HY(t) * r,
        group,
        size: group === 0 ? 1 + Math.random() * 1.6 : 0.8 + Math.random() * 1.2,
        color: group === 2 ? (Math.random() < 0.5 ? 1 : 2) : Math.floor(Math.random() * (group === 0 ? 5 : 4)),
        alpha: group === 2 ? 0.25 + Math.random() * 0.35 : 0.55 + Math.random() * 0.45,
        sx: W / 2 + Math.cos(ang) * dist, // vị trí xuất phát
        sy: H / 2 + Math.sin(ang) * dist,
        delay: Math.random() * 1.2,
        ph: Math.random() * Math.PI * 2,
      };
    }
    // Sắp theo màu để giảm số lần đổi fillStyle
    particles.sort((a, b) => a.color - b.color);
  }

  // Nhịp đập "thình thịch" (hai nhịp liên tiếp rồi nghỉ)
  function beat(t) {
    const p = (t % 1.15) / 1.15;
    const b1 = Math.exp(-Math.pow((p - 0.08) / 0.06, 2));
    const b2 = Math.exp(-Math.pow((p - 0.28) / 0.07, 2)) * 0.6;
    return b1 + b2;
  }

  const easeOut = (x) => 1 - Math.pow(1 - x, 3);

  function drawHeart(t) {
    if (heartStart < 0) return;
    const since = t - heartStart;
    const b = reduceMotion ? 0.3 : beat(t);
    const { hx, hy, k } = layout;

    // Quầng sáng phía sau
    const glowR = 17 * k * (1.1 + b * 0.08);
    const appear = Math.min(1, since / 2.2);
    const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, glowR);
    g.addColorStop(0, `rgba(255,60,130,${0.32 * appear})`);
    g.addColorStop(0.6, `rgba(255,40,110,${0.12 * appear})`);
    g.addColorStop(1, "rgba(255,40,110,0)");
    ctx.fillStyle = g;
    ctx.fillRect(hx - glowR, hy - glowR, glowR * 2, glowR * 2);

    ctx.globalCompositeOperation = "lighter";
    let current = -1;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const scale = 1 + b * (p.group === 2 ? 0.14 : p.group === 0 ? 0.07 : 0.045);
      const jitter = p.group === 2 ? 2.2 : 0.7;
      let x = hx + p.ux * k * scale + Math.sin(t * 3 + p.ph) * jitter;
      let y = hy - p.uy * k * scale + Math.cos(t * 2.6 + p.ph) * jitter;

      const prog = reduceMotion ? 1 : Math.min(1, Math.max(0, (since - p.delay) / 1.8));
      if (prog < 1) {
        const e = easeOut(prog);
        x = p.sx + (x - p.sx) * e;
        y = p.sy + (y - p.sy) * e;
      }

      if (p.color !== current) {
        current = p.color;
        ctx.fillStyle = COLORS[current];
      }
      const tw = p.group === 2 ? 0.6 + 0.4 * Math.sin(t * 4 + p.ph) : 1;
      ctx.globalAlpha = p.alpha * tw * (0.3 + 0.7 * prog);
      ctx.fillRect(x, y, p.size, p.size);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  /* ---------------- Tim bay & tim nổ khi chạm ---------------- */
  const heartPath = new Path2D(
    "M0,-0.3 C-0.05,-0.75 -0.75,-0.8 -0.75,-0.25 C-0.75,0.15 -0.3,0.45 0,0.75 C0.3,0.45 0.75,0.15 0.75,-0.25 C0.75,-0.8 0.05,-0.75 0,-0.3 Z"
  );
  const floaters = [];
  let lastSpawn = 0;

  function spawnFloater(x, y, burst) {
    const ang = Math.random() * Math.PI * 2;
    const spd = 2 + Math.random() * 4;
    floaters.push({
      x: x ?? Math.random() * W,
      y: y ?? H + 20,
      size: burst ? 8 + Math.random() * 14 : 8 + Math.random() * 16,
      vx: burst ? Math.cos(ang) * spd : 0,
      vy: burst ? Math.sin(ang) * spd - 1.5 : -(0.5 + Math.random() * 1.1),
      sway: Math.random() * Math.PI * 2,
      rot: (Math.random() - 0.5) * 0.6,
      life: 1,
      decay: burst ? 0.012 + Math.random() * 0.01 : 0,
      hue: 330 + Math.random() * 25,
      light: 60 + Math.random() * 18,
      burst,
    });
  }

  function drawFloaters(t, dt) {
    if (heartStart >= 0 && !reduceMotion && t - lastSpawn > (W < 600 ? 0.45 : 0.3) && floaters.length < 60) {
      lastSpawn = t;
      spawnFloater();
    }
    const f = dt * 60;
    for (let i = floaters.length - 1; i >= 0; i--) {
      const h = floaters[i];
      if (h.burst) {
        h.vx *= 0.96;
        h.vy = h.vy * 0.96 - 0.02;
        h.life -= h.decay * f;
      } else if (h.y < H * 0.25) {
        h.life -= 0.012 * f;
      }
      h.x += (h.vx + (h.burst ? 0 : Math.sin(t * 1.5 + h.sway) * 0.4)) * f;
      h.y += h.vy * f;
      if (h.life <= 0 || h.y < -40) {
        floaters.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.translate(h.x, h.y);
      ctx.rotate(h.rot + Math.sin(t * 2 + h.sway) * 0.15);
      ctx.scale(h.size, h.size);
      ctx.globalAlpha = Math.max(0, Math.min(1, h.life)) * 0.85;
      ctx.shadowColor = `hsl(${h.hue},100%,60%)`;
      ctx.shadowBlur = 10;
      ctx.fillStyle = `hsl(${h.hue},100%,${h.light}%)`;
      ctx.fill(heartPath);
      ctx.restore();
    }
  }

  /* ---------------- Vòng lặp chính ---------------- */
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = now / 1000;
    drawSky(t);
    ctx.clearRect(0, 0, W, H);
    drawHeart(t);
    drawFloaters(t, dt);
    requestAnimationFrame(frame);
  }

  /* ---------------- Lời nhắn đánh máy ---------------- */
  let skipTyping = false;
  const sleep = (ms) => new Promise((r) => setTimeout(r, skipTyping ? 0 : ms));

  async function typeLetter() {
    const body = $("letterBody");
    const box = $("letter");
    const caret = document.createElement("span");
    caret.className = "caret";
    for (const line of CFG.message) {
      const p = document.createElement("p");
      const text = document.createTextNode("");
      p.append(text, caret);
      body.appendChild(p);
      const chars = Array.from(String(line).normalize("NFC"));
      for (const ch of chars) {
        text.data += ch;
        box.scrollTop = box.scrollHeight;
        if (!skipTyping) await sleep(/[,.!?…]/.test(ch) ? 260 : 42);
      }
      await sleep(450);
    }
    caret.remove();
    $("letterSign").classList.add("is-visible");
    box.scrollTop = box.scrollHeight;
  }

  /* ---------------- Mở quà ---------------- */
  const audio = $("bgm");
  const musicBtn = $("musicBtn");
  if (CFG.music) {
    audio.src = CFG.music;
    musicBtn.hidden = false;
    musicBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (audio.paused) {
        audio.play().catch(() => {});
      } else {
        audio.pause();
      }
    });
    audio.addEventListener("play", () => { musicBtn.classList.add("is-playing"); musicBtn.classList.remove("is-muted"); });
    audio.addEventListener("pause", () => { musicBtn.classList.remove("is-playing"); musicBtn.classList.add("is-muted"); });
  }

  let opened = false;
  function openGift() {
    if (opened) return;
    opened = true;
    if (CFG.music) audio.play().catch(() => {});
    const intro = $("intro");
    intro.classList.add("is-leaving");
    setTimeout(() => intro.remove(), 900);

    $("stage").hidden = false;
    heartStart = performance.now() / 1000;
    buildParticles();

    setTimeout(() => $("nameWrap").classList.add("is-visible"), reduceMotion ? 0 : 2200);
    setTimeout(() => {
      $("letter").classList.add("is-visible");
      $("hint").classList.add("is-visible");
      typeLetter();
    }, reduceMotion ? 300 : 3200);
  }

  $("openBtn").addEventListener("click", (e) => {
    e.stopPropagation();
    openGift();
  });

  // Chạm vào thư để hiện hết chữ ngay
  $("letter").addEventListener("click", () => { skipTyping = true; });

  // Chạm bất kỳ đâu để thả tim
  window.addEventListener("pointerdown", (e) => {
    if (!opened) return;
    const n = reduceMotion ? 4 : 12;
    for (let i = 0; i < n; i++) spawnFloater(e.clientX, e.clientY, true);
  });

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 120);
  });

  resize();
  requestAnimationFrame(frame);
})();
