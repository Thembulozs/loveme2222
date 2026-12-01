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
      memes: [],
      question: "",
      yesText: "Có 💖",
      noText: "Không 😤",
      noDodges: ["Bấm nhầm rồi 😏"],
      yesReply: "Anh biết mà 🥰",
      pageTitle: "Gửi em ❤",
    },
    window.LOVE_CONFIG || {}
  );

  const $ = (id) => document.getElementById(id);
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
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
      if (!shooting && Math.random() < 0.006) {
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

  /* ---------------- Trái tim hạt cầu vồng ---------------- */
  // Màu chạy vòng quanh trái tim: mỗi hạt thuộc một "dải màu" theo vị trí góc,
  // và bảng màu xoay theo thời gian → dải cầu vồng chảy quanh tim.
  const BANDS = 36;
  const WHITE = BANDS; // nhóm hạt trắng lấp lánh
  const bandStyle = new Array(BANDS + 1);
  let particles = [];
  let heartStart = -1;
  let rainbowBoost = 0; // tăng khi em bấm "Có"

  function buildParticles() {
    const n = Math.round(Math.min(3600, Math.max(2300, (W * H) / 200)));
    particles = new Array(n);
    for (let i = 0; i < n; i++) {
      const t = Math.random() * Math.PI * 2;
      const roll = Math.random();
      let r, group;
      if (roll < 0.52) {
        r = 1 - Math.pow(Math.random(), 2) * 0.09;
        group = 0; // viền
      } else if (roll < 0.82) {
        r = 0.25 + 0.7 * Math.pow(Math.random(), 0.6);
        group = 1; // ruột
      } else {
        r = 1.02 + Math.random() * 0.2;
        group = 2; // quầng
      }
      const ang = Math.random() * Math.PI * 2;
      const dist = Math.max(W, H) * (0.6 + Math.random() * 0.5);
      particles[i] = {
        ux: HX(t) * r,
        uy: HY(t) * r,
        group,
        size: group === 0 ? 1.1 + Math.random() * 1.7 : 0.8 + Math.random() * 1.3,
        band: Math.random() < 0.12 ? WHITE : Math.floor((t / (Math.PI * 2)) * BANDS) % BANDS,
        alpha: group === 2 ? 0.3 + Math.random() * 0.35 : 0.6 + Math.random() * 0.4,
        sx: W / 2 + Math.cos(ang) * dist,
        sy: H / 2 + Math.sin(ang) * dist,
        delay: Math.random() * 1.2,
        ph: Math.random() * Math.PI * 2,
      };
    }
    particles.sort((a, b) => a.band - b.band);
  }

  function beat(t) {
    const p = (t % 1.05) / 1.05;
    const b1 = Math.exp(-Math.pow((p - 0.08) / 0.06, 2));
    const b2 = Math.exp(-Math.pow((p - 0.28) / 0.07, 2)) * 0.6;
    return b1 + b2;
  }

  const easeOut = (x) => 1 - Math.pow(1 - x, 3);

  // Vòng sáng quay quanh tim
  const ORBITERS = 3;

  function drawHeart(t, dt) {
    if (heartStart < 0) return;
    const since = t - heartStart;
    const b = reduceMotion ? 0.3 : beat(t);
    const { hx, hy, k } = layout;
    rainbowBoost = Math.max(0, rainbowBoost - dt * 0.15);

    // Bảng màu: dải cầu vồng xoay quanh tim
    const shift = t * 50 * (1 + rainbowBoost * 4);
    for (let i = 0; i < BANDS; i++) {
      const hue = (i * (360 / BANDS) + shift) % 360;
      bandStyle[i] = `hsl(${hue.toFixed(0)},100%,${66 + 8 * Math.sin(i * 0.7 + t * 2)}%)`;
    }
    bandStyle[WHITE] = "#ffffff";

    // Quầng sáng phía sau, đổi màu
    const glowR = 17 * k * (1.12 + b * 0.1);
    const appear = Math.min(1, since / 2.2);
    const gh = (330 + 30 * Math.sin(t * 0.5) + shift * 0.2) % 360;
    const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, glowR);
    g.addColorStop(0, `hsla(${gh},100%,60%,${0.36 * appear})`);
    g.addColorStop(0.6, `hsla(${(gh + 40) % 360},100%,55%,${0.12 * appear})`);
    g.addColorStop(1, "hsla(0,0%,0%,0)");
    ctx.fillStyle = g;
    ctx.fillRect(hx - glowR, hy - glowR, glowR * 2, glowR * 2);

    ctx.globalCompositeOperation = "lighter";
    let current = -1;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const scale = 1 + b * (p.group === 2 ? 0.16 : p.group === 0 ? 0.08 : 0.05);
      const jitter = p.group === 2 ? 2.6 : 0.8;
      let x = hx + p.ux * k * scale + Math.sin(t * 3 + p.ph) * jitter;
      let y = hy - p.uy * k * scale + Math.cos(t * 2.6 + p.ph) * jitter;

      const prog = reduceMotion ? 1 : Math.min(1, Math.max(0, (since - p.delay) / 1.8));
      if (prog < 1) {
        const e = easeOut(prog);
        x = p.sx + (x - p.sx) * e;
        y = p.sy + (y - p.sy) * e;
      }

      if (p.band !== current) {
        current = p.band;
        ctx.fillStyle = bandStyle[current];
      }
      const tw = p.band === WHITE || p.group === 2 ? 0.5 + 0.5 * Math.sin(t * 5 + p.ph) : 1;
      ctx.globalAlpha = p.alpha * tw * (0.3 + 0.7 * prog);
      ctx.fillRect(x, y, p.size, p.size);
    }

    // Đốm sáng chạy vòng quanh viền tim, có đuôi
    if (since > 2 && !reduceMotion) {
      for (let o = 0; o < ORBITERS; o++) {
        for (let tail = 0; tail < 14; tail++) {
          const tt = t * 1.3 + (o * Math.PI * 2) / ORBITERS - tail * 0.025;
          const sc = 1.12 + b * 0.08;
          const x = hx + HX(tt) * k * sc;
          const y = hy - HY(tt) * k * sc;
          ctx.globalAlpha = (1 - tail / 14) * 0.9;
          ctx.fillStyle = bandStyle[(o * 12 + tail) % BANDS];
          const s = 3.2 - tail * 0.18;
          ctx.fillRect(x - s / 2, y - s / 2, s, s);
        }
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  /* ---------------- Pháo hoa ---------------- */
  const rockets = [];
  const sparks = [];
  let nextFirework = 0;

  function launchFirework(x, targetY) {
    rockets.push({
      x: x ?? rand(W * 0.1, W * 0.9),
      y: H + 10,
      vy: -rand(9, 12) * Math.max(0.75, H / 900),
      ty: targetY ?? rand(H * 0.1, H * 0.4),
      hue: rand(0, 360),
    });
  }

  function explode(x, y, hue) {
    const heartShape = Math.random() < 0.4;
    const n = W < 600 ? 55 : 85;
    const multi = Math.random() < 0.35;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      let vx, vy;
      if (heartShape) {
        const s = rand(0.17, 0.2);
        vx = HX(a) * s;
        vy = -HY(a) * s;
      } else {
        const sp = rand(1.5, 5.5);
        vx = Math.cos(a) * sp;
        vy = Math.sin(a) * sp;
      }
      sparks.push({
        x, y, vx, vy,
        life: 1,
        decay: rand(0.008, 0.014),
        hue: multi ? rand(0, 360) : hue + rand(-20, 20),
        size: rand(1.5, 2.8),
      });
    }
  }

  function drawFireworks(t, dt) {
    if (heartStart < 0 || reduceMotion) return;
    if (t > nextFirework && t - heartStart > 2.5) {
      launchFirework();
      if (W > 700 && Math.random() < 0.4) launchFirework();
      nextFirework = t + rand(1.6, 3.4);
    }
    const f = dt * 60;
    ctx.globalCompositeOperation = "lighter";
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.y += r.vy * f;
      r.vy *= Math.pow(0.985, f);
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = `hsl(${r.hue},100%,75%)`;
      ctx.fillRect(r.x - 1.2, r.y, 2.4, 6);
      if (r.y <= r.ty || r.vy > -1.5) {
        explode(r.x, r.y, r.hue);
        rockets.splice(i, 1);
      }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.vx *= Math.pow(0.97, f);
      s.vy = s.vy * Math.pow(0.97, f) + 0.045 * f;
      s.x += s.vx * f;
      s.y += s.vy * f;
      s.life -= s.decay * f;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.globalAlpha = Math.min(1, s.life * 1.3) * (0.7 + 0.3 * Math.sin(t * 30 + i));
      ctx.fillStyle = `hsl(${s.hue},100%,${60 + 20 * s.life}%)`;
      ctx.fillRect(s.x, s.y, s.size, s.size);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  /* ---------------- Tim bay, emoji bay & tim nổ khi chạm ---------------- */
  const heartPath = new Path2D(
    "M0,-0.3 C-0.05,-0.75 -0.75,-0.8 -0.75,-0.25 C-0.75,0.15 -0.3,0.45 0,0.75 C0.3,0.45 0.75,0.15 0.75,-0.25 C0.75,-0.8 0.05,-0.75 0,-0.3 Z"
  );
  const EMOJIS = ["💖", "💕", "🌸", "✨", "🥰", "🌹", "💘", "🦋", "🍓", "🎀", "😘", "💝"];
  const floaters = [];
  let lastSpawn = 0;

  function spawnFloater(x, y, burst, power = 1) {
    const ang = Math.random() * Math.PI * 2;
    const spd = (2 + Math.random() * 4.5) * power;
    floaters.push({
      x: x ?? Math.random() * W,
      y: y ?? H + 20,
      size: burst ? 8 + Math.random() * 14 : 8 + Math.random() * 16,
      vx: burst ? Math.cos(ang) * spd : 0,
      vy: burst ? Math.sin(ang) * spd - 1.5 : -(0.6 + Math.random() * 1.3),
      sway: Math.random() * Math.PI * 2,
      spin: burst ? rand(-0.08, 0.08) : 0,
      rot: (Math.random() - 0.5) * 0.6,
      life: 1,
      decay: burst ? 0.011 + Math.random() * 0.01 : 0,
      hue: Math.random() * 360,
      emoji: Math.random() < 0.4 ? pick(EMOJIS) : null,
      burst,
    });
  }

  function drawFloaters(t, dt) {
    const limit = W < 600 ? 70 : 110;
    if (heartStart >= 0 && !reduceMotion && t - lastSpawn > (W < 600 ? 0.3 : 0.18) && floaters.length < limit) {
      lastSpawn = t;
      spawnFloater();
    }
    const f = dt * 60;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = floaters.length - 1; i >= 0; i--) {
      const h = floaters[i];
      if (h.burst) {
        h.vx *= Math.pow(0.96, f);
        h.vy = h.vy * Math.pow(0.96, f) - 0.02 * f;
        h.life -= h.decay * f;
        h.rot += h.spin * f;
      } else if (h.y < H * 0.2) {
        h.life -= 0.012 * f;
      }
      h.x += (h.vx + (h.burst ? 0 : Math.sin(t * 1.5 + h.sway) * 0.5)) * f;
      h.y += h.vy * f;
      if (h.life <= 0 || h.y < -40) {
        floaters.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.translate(h.x, h.y);
      ctx.rotate(h.rot + Math.sin(t * 2 + h.sway) * 0.2);
      const pulse = 1 + 0.08 * Math.sin(t * 6 + h.sway);
      ctx.globalAlpha = Math.max(0, Math.min(1, h.life)) * 0.9;
      if (h.emoji) {
        ctx.font = `${Math.round(h.size * 1.6 * pulse)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
        ctx.fillText(h.emoji, 0, 0);
      } else {
        ctx.scale(h.size * pulse, h.size * pulse);
        ctx.shadowColor = `hsl(${h.hue},100%,60%)`;
        ctx.shadowBlur = 10;
        ctx.fillStyle = `hsl(${(h.hue + t * 40) % 360},100%,65%)`;
        ctx.fill(heartPath);
      }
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
    drawFireworks(t, dt);
    drawHeart(t, dt);
    drawFloaters(t, dt);
    requestAnimationFrame(frame);
  }

  /* ---------------- Meme ---------------- */
  let memeQueue = [];
  function showMeme() {
    if (!CFG.memes || !CFG.memes.length) return;
    if (!memeQueue.length) memeQueue = CFG.memes.slice().sort(() => Math.random() - 0.5);
    const m = memeQueue.pop();
    const layer = $("memes");
    const el = document.createElement("div");
    el.className = "meme";
    const emo = document.createElement("span");
    emo.className = "meme__emoji";
    emo.textContent = m.emoji || "💘";
    const txt = document.createElement("span");
    txt.textContent = m.text;
    el.append(emo, txt);
    el.style.setProperty("--rot", rand(-7, 7).toFixed(1) + "deg");
    layer.appendChild(el);

    // Đặt ở vùng trống: điện thoại → quanh trái tim; máy tính → nửa phải phía trên/dưới thư
    const w = el.offsetWidth, h = el.offsetHeight;
    let x, y;
    if (layout.wide) {
      x = rand(W * 0.55, W - w - 16);
      y = Math.random() < 0.5 ? rand(12, H * 0.12) : rand(H * 0.82, H - h - 12);
      if (Math.random() < 0.4) { x = rand(12, W * 0.5 - w); y = rand(12, H - h - 12); }
    } else {
      // Tránh che tên ở giữa tim: chọn vùng phía trên tên hoặc giữa tên và lá thư
      x = rand(10, Math.max(10, W - w - 10));
      const letterTop = $("letter").getBoundingClientRect().top || H * 0.6;
      const zones = [
        [Math.max(10, layout.hy - 29 * layout.k * 0.55), layout.hy - 60 - h],
        [layout.hy + 40, letterTop - h - 6],
      ].filter(([a, b]) => b >= a);
      const [a, b] = zones.length ? pick(zones) : [10, 10];
      y = rand(a, b);
    }
    el.style.left = Math.max(8, x) + "px";
    el.style.top = Math.max(8, y) + "px";

    const close = () => {
      if (el.classList.contains("is-out")) return;
      el.classList.add("is-out");
      setTimeout(() => el.remove(), 450);
    };
    el.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      for (let i = 0; i < 10; i++) spawnFloater(e.clientX, e.clientY, true);
      close();
    });
    setTimeout(close, 4200);
  }

  function startMemes() {
    if (!CFG.memes || !CFG.memes.length) return;
    const loop = () => {
      if (!document.hidden) showMeme();
      setTimeout(loop, rand(5500, 8500));
    };
    setTimeout(loop, 1500);
  }

  /* ---------------- Câu hỏi có / không ---------------- */
  function setupQuestion() {
    if (!CFG.question) return;
    const ask = $("ask");
    const yes = $("yesBtn");
    const no = $("noBtn");
    $("askQ").textContent = CFG.question;
    yes.textContent = CFG.yesText;
    no.textContent = CFG.noText;
    ask.hidden = false;

    let dodges = 0;
    const dodge = (e) => {
      if (e) { e.preventDefault(); e.stopPropagation(); }
      dodges++;
      if (!no.classList.contains("is-running")) {
        const r = no.getBoundingClientRect();
        no.style.left = r.left + "px";
        no.style.top = r.top + "px";
        no.classList.add("is-running");
        document.body.appendChild(no); // thoát khỏi khung thư để chạy khắp màn hình
      }
      no.textContent = CFG.noDodges[(dodges - 1) % CFG.noDodges.length];
      const bw = no.offsetWidth, bh = no.offsetHeight;
      no.style.left = rand(10, W - bw - 10) + "px";
      no.style.top = rand(10, H - bh - 10) + "px";
      yes.style.transform = `scale(${Math.min(1.9, 1 + dodges * 0.12)})`;
    };
    no.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") dodge(e); });
    no.addEventListener("pointerdown", dodge);
    no.addEventListener("click", (e) => { if (e.detail === 0) dodge(e); }); // bàn phím

    yes.addEventListener("click", (e) => {
      e.stopPropagation();
      no.remove();
      yes.disabled = true;
      yes.style.transform = "scale(1.1)";
      const reply = $("askReply");
      reply.textContent = CFG.yesReply;
      reply.hidden = false;
      $("letter").scrollTop = $("letter").scrollHeight;
      celebrate();
    });
  }

  function celebrate() {
    rainbowBoost = 1;
    if (reduceMotion) return;
    const r = $("yesBtn").getBoundingClientRect();
    for (let i = 0; i < 40; i++) spawnFloater(r.left + r.width / 2, r.top, true, 1.6);
    for (let i = 0; i < 6; i++) {
      setTimeout(() => launchFirework(rand(W * 0.1, W * 0.9)), i * 260);
    }
    let n = 0;
    const rain = setInterval(() => {
      for (let i = 0; i < 4; i++) spawnFloater(rand(0, W), -20, true, 0.6);
      if (++n > 40) clearInterval(rain);
    }, 120);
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
    await sleep(900);
    setupQuestion();
    box.scrollTop = box.scrollHeight;
  }

  /* ---------------- Nhạc ---------------- */
  const audio = $("bgm");
  const musicBtn = $("musicBtn");
  const musicMode = !CFG.music ? "builtin" : CFG.music === "off" ? "off" : "file";
  const music = {
    play() {
      if (musicMode === "file") audio.play().catch(() => {});
      else if (musicMode === "builtin" && window.MusicBox) window.MusicBox.play();
      musicBtn.classList.add("is-playing");
      musicBtn.classList.remove("is-muted");
    },
    pause() {
      if (musicMode === "file") audio.pause();
      else if (window.MusicBox) window.MusicBox.pause();
      musicBtn.classList.remove("is-playing");
      musicBtn.classList.add("is-muted");
    },
    playing() {
      return musicMode === "file" ? !audio.paused : !!(window.MusicBox && window.MusicBox.isPlaying());
    },
  };
  if (musicMode !== "off") {
    if (musicMode === "file") audio.src = CFG.music;
    musicBtn.hidden = false;
    musicBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      music.playing() ? music.pause() : music.play();
    });
    musicBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
  }

  /* ---------------- Mở quà ---------------- */
  let opened = false;
  function openGift() {
    if (opened) return;
    opened = true;
    if (musicMode !== "off") music.play();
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
      startMemes();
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
    if (!opened || e.target.closest("button")) return;
    const n = reduceMotion ? 4 : 16;
    for (let i = 0; i < n; i++) spawnFloater(e.clientX, e.clientY, true);
  });

  // Tạm dừng nhạc khi chuyển tab / tắt màn hình, mở lại khi quay về
  let pausedByHide = false;
  document.addEventListener("visibilitychange", () => {
    if (!opened || musicMode === "off") return;
    if (document.hidden && music.playing()) { music.pause(); pausedByHide = true; }
    else if (!document.hidden && pausedByHide) { music.play(); pausedByHide = false; }
  });

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 120);
  });

  resize();
  requestAnimationFrame(frame);
})();
