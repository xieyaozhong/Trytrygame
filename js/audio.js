'use strict';

const AudioSys = (() => {
  let ctx = null;
  let master = null;
  let musicGain = null;
  let sfxGain = null;
  let rainGain = null;
  let started = false;
  let muted = false;
  let bgmOn = true;
  let musicTimer = 0;
  let musicStep = 0;
  let mood = 'title';
  let rainNode = null;

  function ensure() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.7;
    master.connect(ctx.destination);
    musicGain = ctx.createGain();
    musicGain.gain.value = 0.22;
    musicGain.connect(master);
    sfxGain = ctx.createGain();
    sfxGain.gain.value = 0.55;
    sfxGain.connect(master);
    rainGain = ctx.createGain();
    rainGain.gain.value = 0.08;
    rainGain.connect(master);
  }

  function wake() {
    ensure();
    if (!ctx) return;
    if (ctx.state !== 'running') ctx.resume();
    if (!started) {
      started = true;
      startRain();
      startMusic();
    }
  }

  function envGain(duration, peak, dest) {
    const g = ctx.createGain();
    const t = ctx.currentTime;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    g.connect(dest || sfxGain);
    return g;
  }

  function tone(freq, duration, type, peak, dest, slide) {
    if (!ctx || muted) return;
    const o = ctx.createOscillator();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, slide), ctx.currentTime + duration);
    const g = envGain(duration, peak || 0.2, dest);
    o.connect(g);
    o.start();
    o.stop(ctx.currentTime + duration + 0.02);
  }

  function noiseBurst(duration, peak, hp, lp) {
    if (!ctx || muted) return;
    const n = Math.floor(ctx.sampleRate * duration);
    const buf = ctx.createBuffer(1, n, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = lp || 1200;
    filter.Q.value = 0.7;
    const high = ctx.createBiquadFilter();
    high.type = 'highpass';
    high.frequency.value = hp || 200;
    const g = envGain(duration, peak || 0.25);
    src.connect(high);
    high.connect(filter);
    filter.connect(g);
    src.start();
  }

  function startRain() {
    if (!ctx || rainNode) return;
    const n = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, n, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < n; i++) {
      last = last * 0.86 + (Math.random() * 2 - 1) * 0.14;
      data[i] = last;
    }
    rainNode = ctx.createBufferSource();
    rainNode.buffer = buf;
    rainNode.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 900;
    rainNode.connect(filter);
    filter.connect(rainGain);
    rainNode.start();
  }

  const TITLE = [220, 261.63, 293.66, 329.63, 392, 329.63, 293.66, 246.94];
  const FIGHT = [196, 233.08, 261.63, 311.13, 349.23, 311.13, 261.63, 233.08];
  const BOSS = [146.83, 174.61, 196, 233.08, 196, 174.61, 164.81, 146.83];

  function startMusic() {
    if (!ctx) return;
    const tick = () => {
      if (!ctx || !bgmOn || muted) {
        musicTimer = window.setTimeout(tick, 280);
        return;
      }
      const scale = mood === 'boss' ? BOSS : mood === 'fight' ? FIGHT : TITLE;
      const note = scale[musicStep % scale.length];
      const t = ctx.currentTime;
      const o = ctx.createOscillator();
      o.type = mood === 'title' ? 'triangle' : 'sawtooth';
      o.frequency.value = note;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(mood === 'title' ? 0.09 : 0.07, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = mood === 'title' ? 900 : 1400;
      o.connect(f);
      f.connect(g);
      g.connect(musicGain);
      o.start(t);
      o.stop(t + 0.45);

      if (mood !== 'title' && musicStep % 2 === 0) {
        noiseBurst(0.08, 0.08, 80, 240);
      }
      if (musicStep % 4 === 0) {
        tone(note / 2, 0.5, 'sine', 0.08, musicGain);
      }
      musicStep++;
      const tempo = mood === 'boss' ? 210 : mood === 'fight' ? 250 : 340;
      musicTimer = window.setTimeout(tick, tempo);
    };
    tick();
  }

  const SFX = {
    jump() { tone(320, 0.12, 'square', 0.08, sfxGain, 520); },
    land() { noiseBurst(0.08, 0.12, 80, 400); },
    dash() { noiseBurst(0.14, 0.18, 400, 1800); tone(180, 0.12, 'sawtooth', 0.05, sfxGain, 90); },
    swing() { noiseBurst(0.1, 0.16, 600, 2400); tone(420, 0.08, 'triangle', 0.06, sfxGain, 180); },
    hit() { noiseBurst(0.09, 0.28, 200, 1400); tone(140, 0.1, 'square', 0.1, sfxGain, 70); },
    hurt() { tone(180, 0.18, 'sawtooth', 0.12, sfxGain, 70); noiseBurst(0.12, 0.16, 100, 600); },
    pickup() { tone(660, 0.12, 'sine', 0.12); tone(880, 0.16, 'sine', 0.08); },
    special() { tone(220, 0.28, 'triangle', 0.12, sfxGain, 660); noiseBurst(0.22, 0.18, 300, 2000); },
    telegraph() { tone(140, 0.16, 'square', 0.06); },
    slam() { noiseBurst(0.22, 0.32, 40, 280); tone(70, 0.24, 'sine', 0.18, sfxGain, 40); },
    roar() { tone(90, 0.5, 'sawtooth', 0.14, sfxGain, 50); noiseBurst(0.4, 0.16, 60, 400); },
    ui() { tone(520, 0.08, 'triangle', 0.08); },
    win() { tone(392, 0.2, 'triangle', 0.1); tone(523, 0.28, 'triangle', 0.1); tone(659, 0.4, 'sine', 0.1); },
    lose() { tone(196, 0.4, 'triangle', 0.12, sfxGain, 90); },
    step() { noiseBurst(0.05, 0.06, 80, 300); },
  };

  function play(name) {
    if (!started) return;
    const fn = SFX[name];
    if (fn) fn();
  }

  function setMuted(v) {
    muted = !!v;
    if (master) master.gain.value = muted ? 0 : 0.7;
  }

  function setBgm(v) {
    bgmOn = !!v;
    if (musicGain) musicGain.gain.value = bgmOn ? 0.22 : 0;
  }

  function setMood(next) {
    mood = next;
    if (rainGain) rainGain.gain.value = next === 'title' ? 0.1 : 0.07;
  }

  return {
    wake,
    play,
    setMuted,
    setBgm,
    setMood,
    get muted() { return muted; },
    get bgmOn() { return bgmOn; },
  };
})();
