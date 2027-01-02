'use strict';

(() => {
  const canvas = document.getElementById('game');
  const hud = document.getElementById('hud');
  const title = document.getElementById('title-screen');
  const pauseScreen = document.getElementById('pause-screen');
  const endScreen = document.getElementById('end-screen');
  const boothEnd = document.getElementById('booth-end-screen');
  const boardScreen = document.getElementById('board-screen');
  const attractScreen = document.getElementById('attract-screen');
  const touch = document.getElementById('touch');
  const hint = document.getElementById('hint');
  const hpFill = document.getElementById('hp-fill');
  const staminaFill = document.getElementById('stamina-fill');
  const specialFill = document.getElementById('special-fill');
  const progressFill = document.getElementById('progress-fill');
  const stageName = document.getElementById('stage-name');
  const stageProgress = document.getElementById('stage-progress');
  const boothHud = document.getElementById('booth-hud');
  const boothTimer = document.getElementById('booth-timer');
  const boothScore = document.getElementById('booth-score');
  const boothCombo = document.getElementById('booth-combo');
  const boothMult = document.getElementById('booth-mult');
  const boothWave = document.getElementById('booth-wave');
  const bossHud = document.getElementById('boss-hud');
  const bossFill = document.getElementById('boss-fill');
  const bossPhase = document.getElementById('boss-phase');
  const btnBgm = document.getElementById('btn-bgm');
  const btnMute = document.getElementById('btn-mute');
  const initialsBox = document.getElementById('initials-box');
  const initialsInput = document.getElementById('initials-input');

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
  let lastInput = performance.now();
  let pendingScore = null;
  let scoreSaved = false;
  let boardOpen = false;

  function t(key, vars) { return I18n.t(key, vars); }

  function markInput() {
    lastInput = performance.now();
  }

  function fitLayout() {
    document.body.classList.toggle('portrait', innerHeight > innerWidth * 1.05);
  }

  function showTouch(on) {
    touch.hidden = !on;
  }

  function renderBoard(listEl) {
    const rows = Board.list();
    listEl.innerHTML = '';
    if (!rows.length) {
      const li = document.createElement('li');
      li.textContent = t('board.empty');
      listEl.appendChild(li);
      return;
    }
    for (const row of rows) {
      const li = document.createElement('li');
      li.innerHTML = `<span>#${row.rank}</span><span>${row.initials}</span><span>${row.score}</span><span class="demo">${row.demo ? t('board.demo') : ''}</span>`;
      listEl.appendChild(li);
    }
  }

  function syncAudioChips() {
    btnMute.setAttribute('aria-pressed', AudioSys.muted ? 'true' : 'false');
    btnMute.textContent = AudioSys.muted ? t('hud.muted') : t('hud.mute');
    btnBgm.setAttribute('aria-pressed', AudioSys.bgmOn ? 'true' : 'false');
    btnBgm.textContent = t('hud.bgm');
  }

  function setLang(next) {
    I18n.set(next);
    Game.refreshCopy();
    syncAudioChips();
    syncHud();
  }

  function maybeAttract() {
    if (boardOpen) return;
    if (Game.mode !== 'title') return;
    if (performance.now() - lastInput < 10000) return;
    Game.startAttract();
  }

  function syncHud() {
    const s = Game.hud();
    const boothRun = s.runKind === 'booth';
    const playing = s.mode === 'play' || s.mode === 'attract' || s.mode === 'win' || s.mode === 'lose';
    const storyEnded = !boothRun && (s.mode === 'win' || s.mode === 'lose');
    const boothEnded = boothRun && (s.mode === 'win' || s.mode === 'lose');
    hud.hidden = s.mode === 'title' || boardOpen || boothEnded;
    title.hidden = s.mode !== 'title' || boardOpen;
    attractScreen.hidden = s.mode !== 'attract';
    pauseScreen.hidden = !(s.mode === 'play' && s.paused);
    endScreen.hidden = !storyEnded;
    boothEnd.hidden = !boothEnded;
    boardScreen.hidden = !boardOpen;

    if (storyEnded) {
      document.getElementById('end-eyebrow').textContent = s.mode === 'win' ? t('end.win.eyebrow') : t('end.lose.eyebrow');
      document.getElementById('end-title').textContent = s.mode === 'win' ? t('end.win.title') : t('end.lose.title');
      document.getElementById('end-copy').textContent = s.mode === 'win' ? t('end.win.copy') : t('end.lose.copy');
      document.getElementById('end-stats').textContent = t('end.stats', {
        kills: s.kills,
        score: s.score,
        time: Math.max(1, Math.round(s.time)),
      });
      document.getElementById('btn-replay').textContent = t('end.replay');
    }

    if (boothEnded) {
      document.getElementById('booth-end-eyebrow').textContent = s.mode === 'win' ? t('booth.win.eyebrow') : t('booth.lose.eyebrow');
      document.getElementById('booth-end-title').textContent = s.mode === 'win' ? t('booth.win.title') : t('booth.lose.title');
      document.getElementById('booth-end-copy').textContent = s.mode === 'win' ? t('booth.win.copy') : t('booth.lose.copy');
      document.getElementById('booth-end-stats').textContent = t('booth.stats', {
        score: s.score,
        kills: s.kills,
        combo: s.maxCombo,
        bursts: s.bursts,
      });
      if (pendingScore == null) {
        pendingScore = s.score;
        scoreSaved = false;
        const canSave = Board.qualifies(s.score);
        initialsBox.hidden = !canSave;
        if (canSave) initialsInput.value = 'AAA';
      }
      const rank = scoreSaved ? Board.rankFor(pendingScore) : Board.rankFor(s.score);
      document.getElementById('booth-end-rank').textContent = rank
        ? `${t('booth.rank')}  #${rank}`
        : t('booth.unranked');
      renderBoard(document.getElementById('booth-board-list'));
    } else if (!boothEnded) {
      pendingScore = null;
    }

    if (s.mode === 'play' && s.paused) {
      document.getElementById('pause-copy').textContent = boothRun ? t('pause.copy.booth') : t('pause.copy');
    }

    if (playing) {
      hpFill.style.transform = `scaleX(${s.maxHp ? s.hp / s.maxHp : 0})`;
      staminaFill.style.transform = `scaleX(${s.stamina / 100})`;
      specialFill.style.transform = `scaleX(${s.special / 100})`;
      progressFill.style.width = `${Math.round(s.progress * 100)}%`;
      stageName.textContent = s.stageName;
      stageProgress.hidden = boothRun;
      boothHud.hidden = !boothRun || s.mode === 'attract';
      if (boothRun) {
        boothTimer.textContent = Math.max(0, s.boothLeft).toFixed(1);
        boothTimer.classList.toggle('urgent', s.boothLeft <= 10);
        boothScore.textContent = String(s.score);
        boothCombo.textContent = String(s.combo);
        boothMult.textContent = `x${s.multiplier}`;
        boothWave.textContent = String(s.wave);
      }
      if (s.boss) {
        bossHud.hidden = false;
        document.getElementById('boss-name').textContent = t('boss.name');
        bossFill.style.transform = `scaleX(${s.boss.hp / s.boss.maxHp})`;
        bossPhase.textContent = s.boss.phase === 1 ? t('boss.p1') : s.boss.phase === 2 ? t('boss.p2') : t('boss.p3');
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
    maybeAttract();
    if (boothEnded && performance.now() - lastInput > 18000 && initialsBox.hidden) {
      goTitle();
    }
  }

  function startStory() {
    AudioSys.wake();
    markInput();
    boardOpen = false;
    Game.start();
    Game.paused = false;
    syncHud();
  }

  function startBooth() {
    AudioSys.wake();
    markInput();
    boardOpen = false;
    pendingScore = null;
    scoreSaved = false;
    initialsBox.hidden = true;
    Game.startBooth();
    Game.paused = false;
    syncHud();
  }

  function restartRun() {
    if (Game.runKind === 'booth') startBooth();
    else startStory();
  }

  function goTitle() {
    markInput();
    boardOpen = false;
    pendingScore = null;
    Game.toTitle();
    syncHud();
  }

  function togglePause() {
    if (Game.mode !== 'play') return;
    Game.paused = !Game.paused;
    if (Game.paused) Game.clearKeys();
    AudioSys.play('ui');
    markInput();
    syncHud();
  }

  function openBoard() {
    boardOpen = true;
    markInput();
    renderBoard(document.getElementById('title-board-list'));
    syncHud();
  }

  function closeBoard() {
    boardOpen = false;
    markInput();
    syncHud();
  }

  function saveScore() {
    if (pendingScore == null || scoreSaved) return;
    Board.insert(initialsInput.value, pendingScore);
    scoreSaved = true;
    initialsBox.hidden = true;
    markInput();
    syncHud();
  }

  function resetBoard() {
    if (!window.confirm(t('board.reset.confirm'))) return;
    Board.reset();
    renderBoard(document.getElementById('title-board-list'));
    renderBoard(document.getElementById('booth-board-list'));
    markInput();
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
      markInput();
      const typing = e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA');
      if (typing) {
        if (e.code === 'Enter' && Game.runKind === 'booth' && (Game.mode === 'win' || Game.mode === 'lose')) {
          e.preventDefault();
          saveScore();
        }
        return;
      }
      if (Game.mode === 'attract' && e.code !== 'Tab') {
        e.preventDefault();
        startBooth();
        return;
      }
      if (e.repeat) {
        const hold = KEYMAP[e.code];
        if (hold) e.preventDefault();
        return;
      }
      AudioSys.wake();
      if (boardOpen && e.code === 'Escape') {
        e.preventDefault();
        closeBoard();
        return;
      }
      if (e.code === 'Enter' && Game.mode === 'title' && !boardOpen) {
        e.preventDefault();
        startStory();
        return;
      }
      if ((e.code === 'Enter' || e.code === 'KeyR') && (Game.mode === 'win' || Game.mode === 'lose')) {
        if (Game.runKind === 'booth' && document.activeElement === initialsInput) return;
        e.preventDefault();
        restartRun();
        return;
      }
      if (e.code === 'Escape' || e.code === 'KeyP') {
        e.preventDefault();
        togglePause();
        return;
      }
      if (e.code === 'KeyR' && Game.mode === 'play') {
        restartRun();
        return;
      }
      if (e.code === 'KeyM') {
        AudioSys.setMuted(!AudioSys.muted);
        syncAudioChips();
        return;
      }
      if (e.code === 'KeyB') {
        AudioSys.setBgm(!AudioSys.bgmOn);
        syncAudioChips();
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
    addEventListener('pointerdown', (e) => {
      AudioSys.wake();
      markInput();
      if (Game.mode === 'attract' && !e.target.closest('button')) startBooth();
    });
    addEventListener('resize', fitLayout);

    document.getElementById('btn-start').addEventListener('click', startStory);
    document.getElementById('btn-booth').addEventListener('click', startBooth);
    document.getElementById('btn-board').addEventListener('click', openBoard);
    document.getElementById('btn-board-close').addEventListener('click', closeBoard);
    document.getElementById('btn-board-reset').addEventListener('click', resetBoard);
    document.getElementById('btn-attract-play').addEventListener('click', startBooth);
    document.getElementById('btn-attract-story').addEventListener('click', startStory);
    document.getElementById('btn-resume').addEventListener('click', togglePause);
    document.getElementById('btn-restart-pause').addEventListener('click', restartRun);
    document.getElementById('btn-title-pause').addEventListener('click', goTitle);
    document.getElementById('btn-replay').addEventListener('click', startStory);
    document.getElementById('btn-booth-again').addEventListener('click', startBooth);
    document.getElementById('btn-booth-title').addEventListener('click', goTitle);
    document.getElementById('btn-booth-reset').addEventListener('click', resetBoard);
    document.getElementById('btn-save-score').addEventListener('click', saveScore);
    document.getElementById('btn-skip-score').addEventListener('click', () => {
      initialsBox.hidden = true;
      scoreSaved = true;
      markInput();
      syncHud();
    });
    initialsInput.addEventListener('input', () => {
      initialsInput.value = initialsInput.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3);
    });
    document.getElementById('btn-pause').addEventListener('click', togglePause);
    btnMute.addEventListener('click', () => {
      AudioSys.wake();
      AudioSys.setMuted(!AudioSys.muted);
      syncAudioChips();
    });
    btnBgm.addEventListener('click', () => {
      AudioSys.wake();
      AudioSys.setBgm(!AudioSys.bgmOn);
      syncAudioChips();
    });
    for (const btn of document.querySelectorAll('[data-lang]')) {
      btn.addEventListener('click', () => {
        AudioSys.wake();
        markInput();
        setLang(btn.getAttribute('data-lang'));
      });
    }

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
        markInput();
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

  I18n.init();
  Game.init(canvas);
  bind();
  fitLayout();
  syncAudioChips();
  syncHud();
  requestAnimationFrame(frame);

  window.LanternGame = {
    start: startStory,
    startBooth,
    startAttract: () => Game.startAttract(),
    finishBooth: (reason) => Game.finishBooth(reason || 'time'),
    toTitle: goTitle,
    setLang,
    hud: () => Game.hud(),
    debug: () => Game.debug(),
    warp: (i) => Game.warp(i),
    setKey: (k, d) => Game.setKey(k, d),
    board: () => Board.list(),
  };
})();
