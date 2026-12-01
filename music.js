/*
 * Nhạc nền "hộp nhạc" tự soạn, phát bằng Web Audio API (không cần file mp3,
 * không dính bản quyền). Vòng hợp âm C – G – Am – F, giai điệu gốc.
 */
window.MusicBox = (() => {
  "use strict";

  const BPM = 84;
  const BEAT = 60 / BPM;
  const BAR = BEAT * 4;

  // Hợp âm mỗi ô nhịp: [nốt gốc MIDI, thứ (minor)?]
  const CHORDS = [
    [48, false], [43, false], [45, true], [41, false],
    [48, false], [43, false], [41, false], [43, false],
  ];

  // Giai điệu: mỗi ô nhịp là danh sách [nốt MIDI, số phách]
  const MELODY = [
    [[76, 1], [79, 1], [76, 1], [74, 1]],
    [[74, 2], [71, 1], [74, 1]],
    [[72, 1], [76, 1], [81, 1.5], [79, 0.5]],
    [[77, 2], [76, 1], [72, 1]],
    [[76, 1], [79, 1], [84, 1.5], [83, 0.5]],
    [[83, 1], [81, 0.5], [79, 0.5], [74, 2]],
    [[81, 1], [79, 1], [77, 1], [76, 1]],
    [[77, 1], [76, 1], [74, 2]],
  ];

  let ctx = null, master = null, wet = null;
  let timer = null, nextBarTime = 0, barIndex = 0, playing = false;

  const freq = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function setup() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}
    ctx = new AC();

    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(ctx.destination);

    // Vang nhẹ bằng delay có phản hồi
    const delay = ctx.createDelay(1);
    delay.delayTime.value = BEAT * 0.75;
    const fb = ctx.createGain();
    fb.gain.value = 0.32;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 2400;
    wet = ctx.createGain();
    wet.gain.value = 0.35;
    wet.connect(delay);
    delay.connect(lp);
    lp.connect(fb);
    fb.connect(delay);
    lp.connect(master);
    return true;
  }

  // Tiếng hộp nhạc: sóng sin + bồi âm, tắt dần
  function bell(m, t, vol, len) {
    const f = freq(m);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    g.connect(master);
    g.connect(wet);
    [[1, 1], [2, 0.28], [3.01, 0.08]].forEach(([mul, amp]) => {
      const o = ctx.createOscillator();
      const og = ctx.createGain();
      o.type = "sine";
      o.frequency.value = f * mul;
      og.gain.value = amp;
      o.connect(og).connect(g);
      o.start(t);
      o.stop(t + len + 0.05);
    });
  }

  function pad(m, t, len) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "triangle";
    o.frequency.value = freq(m - 12);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.07, t + 0.4);
    g.gain.linearRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + len + 0.05);
  }

  function scheduleBar(i, t) {
    const [root, minor] = CHORDS[i % CHORDS.length];
    const third = minor ? 15 : 16;
    const arp = [0, 7, 12, third, 19, third, 12, 7];
    arp.forEach((iv, k) => bell(root + 12 + iv, t + k * BEAT / 2, 0.06, 1.4));
    pad(root, t, BAR);
    let beat = 0;
    for (const [m, d] of MELODY[i % MELODY.length]) {
      bell(m, t + beat * BEAT, 0.16, Math.max(1.2, d * BEAT * 1.6));
      beat += d;
    }
  }

  function tick() {
    while (nextBarTime < ctx.currentTime + 0.4) {
      scheduleBar(barIndex++, nextBarTime);
      nextBarTime += BAR;
    }
  }

  function play() {
    if (!ctx && !setup()) return;
    ctx.resume();
    if (!timer) {
      nextBarTime = ctx.currentTime + 0.15;
      tick();
      timer = setInterval(tick, 100);
    }
    playing = true;
  }

  function pause() {
    if (!ctx) return;
    clearInterval(timer);
    timer = null;
    ctx.suspend();
    playing = false;
  }

  return { play, pause, isPlaying: () => playing };
})();
