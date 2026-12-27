'use strict';

(() => {
  const canvas = document.getElementById('game');
  const hud = document.getElementById('hud');
  const title = document.getElementById('title-screen');
  const pauseScreen = document.getElementById('pause-screen');
  const endScreen = document.getElementById('end-screen');
  const touch = document.getElementById('touch');
  const hint = document.getElementById('hint');
  const hpFill = document.getElementById('hp-fill');
  const staminaFill = document.getElementById('stamina-fill');
  const specialFill = document.getElementById('special-fill');
  const progressFill = document.getElementById('progress-fill');
  const stageName = document.getElementById('stage-name');
  const bossHud = document.getElementById('boss-hud');
  const bossFill = document.getElementById('boss-fill');
  const bossPhase = document.getElementById('boss-phase');
  const btnBgm = document.getElementById('btn-bgm');
  const btnMute = document.getElementById('btn-mute');

  const KEYMAP = {
    KeyA: 'left', ArrowLeft: 'left',
    KeyD: 'right', ArrowRight: 'right',
    KeyW: 'jump', ArrowUp: 'jump', Space: 'jump',
    KeyJ: 'attack', KeyZ: 'attack',
    KeyK: 'dash', ShiftLeft: 'dash', ShiftRight: 'dash',
    KeyL: 'special', KeyX: 'special',
  };

  let last = performance.now();
  let acc = 0;
  const STEP = 1 / 60;
  let coarse = matchMedia('(pointer: coarse)').matches;

  function fitLayout() {
    document.body.classList.toggle('portrait', innerHeight > innerWidth * 1.05);
  }

  function showTouch(on) {
    touch.hidden = !on;
  }

  function syncHud() {
    const s = Game.hud();
    const playing = s.mode === 'play' || s.mode === 'win' || s.mode === 'lose';
    hud.hidden = s.mode === 'title';
    title.hidden = s.mode !== 'title';
    pauseScreen.hidden = !(s.mode === 'play' && s.paused);
    const ended = s.mode === 'win' || s.mode === 'lose';
    endScreen.hidden = !ended;
    if (ended) {
      document.getElementById('end-eyebrow').textContent = s.mode === 'win' ? '燈火未滅' : '雨還在下';
      document.getElementById('end-title').textContent = s.mode === 'win' ? '古廟重明' : '燈芯已盡';
      document.getElementById('end-copy').textContent = s.mode === 'win'
        ? '石獸散了，雨也小了。巷口的燈，一盞一盞亮回來。'
        : '紙燈滅了。雨巷還在等下一個守夜的人。';
      document.getElementById('end-stats').textContent =
        `擊退 ${s.kills}　得分 ${s.score}　時間 ${Math.max(1, Math.round(s.time))} 秒`;
    }
    if (playing || s.mode === 'play') {
      hpFill.style.transform = `scaleX(${s.maxHp ? s.hp / s.maxHp : 0})`;
      staminaFill.style.transform = `scaleX(${s.stamina / 100})`;
      specialFill.style.transform = `scaleX(${s.special / 100})`;
      progressFill.style.width = `${Math.round(s.progress * 100)}%`;
      stageName.textContent = s.stageName;
      if (s.boss) {
        bossHud.hidden = false;
        bossFill.style.transform = `scaleX(${s.boss.hp / s.boss.maxHp})`;
        bossPhase.textContent = s.boss.phase === 1 ? '第一相' : s.boss.phase === 2 ? '第二相' : '第三相';
      } else {
        bossHud.hidden = true;
      }
      if (s.hint) {
        hint.textContent = s.hint;
        hint.classList.add('show');
      } else {
        hint.classList.remove('show');
      }
    }
    showTouch(coarse && s.mode === 'play' && !s.paused);
  }

  function startGame() {
    AudioSys.wake();
    Game.start();
    Game.paused = false;
    syncHud();
  }

  function togglePause() {
    if (Game.mode !== 'play') return;
    Game.paused = !Game.paused;
    if (Game.paused) Game.clearKeys();
    AudioSys.play('ui');
    syncHud();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    acc += dt;
    let n = 0;
    while (acc >= STEP && n < 5) {
      Game.step(STEP);
      acc -= STEP;
      n++;
    }
    Game.draw();
    syncHud();
  }

  function bind() {
    addEventListener('keydown', (e) => {
      if (e.repeat) {
        const hold = KEYMAP[e.code];
        if (hold) e.preventDefault();
        return;
      }
      AudioSys.wake();
      if (e.code === 'Enter' && Game.mode === 'title') {
        e.preventDefault();
        startGame();
        return;
      }
      if ((e.code === 'Enter' || e.code === 'KeyR') && (Game.mode === 'win' || Game.mode === 'lose')) {
        e.preventDefault();
        startGame();
        return;
      }
      if (e.code === 'Escape' || e.code === 'KeyP') {
        e.preventDefault();
        togglePause();
        return;
      }
      if (e.code === 'KeyR' && Game.mode === 'play') {
        startGame();
        return;
      }
      if (e.code === 'KeyM') {
        AudioSys.setMuted(!AudioSys.muted);
        btnMute.setAttribute('aria-pressed', AudioSys.muted ? 'true' : 'false');
        btnMute.textContent = AudioSys.muted ? '靜' : '音';
        return;
      }
      if (e.code === 'KeyB') {
        AudioSys.setBgm(!AudioSys.bgmOn);
        btnBgm.setAttribute('aria-pressed', AudioSys.bgmOn ? 'true' : 'false');
        return;
      }
      const k = KEYMAP[e.code];
      if (k) {
        e.preventDefault();
        if (Game.paused) return;
        Game.setKey(k, true);
      }
    });
    addEventListener('keyup', (e) => {
      const k = KEYMAP[e.code];
      if (k) Game.setKey(k, false);
    });
    addEventListener('blur', () => Game.clearKeys());
    addEventListener('pointerdown', () => AudioSys.wake());
    addEventListener('resize', fitLayout);

    document.getElementById('btn-start').addEventListener('click', startGame);
    document.getElementById('btn-resume').addEventListener('click', togglePause);
    document.getElementById('btn-restart-pause').addEventListener('click', startGame);
    document.getElementById('btn-replay').addEventListener('click', startGame);
    document.getElementById('btn-pause').addEventListener('click', togglePause);
    btnMute.addEventListener('click', () => {
      AudioSys.wake();
      AudioSys.setMuted(!AudioSys.muted);
      btnMute.setAttribute('aria-pressed', AudioSys.muted ? 'true' : 'false');
      btnMute.textContent = AudioSys.muted ? '靜' : '音';
    });
    btnBgm.addEventListener('click', () => {
      AudioSys.wake();
      AudioSys.setBgm(!AudioSys.bgmOn);
      btnBgm.setAttribute('aria-pressed', AudioSys.bgmOn ? 'true' : 'false');
    });

    const held = {};
    const setHold = (name, down) => {
      if (held[name] === down) return;
      held[name] = down;
      Game.setKey(name, down);
    };
    for (const btn of touch.querySelectorAll('button')) {
      const name = btn.dataset.hold;
      const down = (e) => {
        e.preventDefault();
        AudioSys.wake();
        coarse = true;
        btn.classList.add('down');
        setHold(name, true);
      };
      const up = (e) => {
        e.preventDefault();
        btn.classList.remove('down');
        setHold(name, false);
      };
      btn.addEventListener('pointerdown', down);
      btn.addEventListener('pointerup', up);
      btn.addEventListener('pointercancel', up);
      btn.addEventListener('pointerleave', up);
    }
  }

  Game.init(canvas);
  bind();
  fitLayout();
  syncHud();
  requestAnimationFrame(frame);

  window.LanternGame = {
    start: startGame,
    hud: () => Game.hud(),
    debug: () => Game.debug(),
    warp: (i) => Game.warp(i),
    setKey: (k, d) => Game.setKey(k, d),
  };
})();
