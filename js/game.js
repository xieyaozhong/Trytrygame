'use strict';

const Game = (() => {
  const W = 960;
  const H = 540;
  const GROUND = 448;
  const GRAVITY = 2100;
  const STAGES = [
    { id: 0, nameKey: 'stage.0', hintKey: 'hint.0', length: 3200, palette: 'alley' },
    { id: 1, nameKey: 'stage.1', hintKey: 'hint.1', length: 3400, palette: 'pier' },
    { id: 2, nameKey: 'stage.2', hintKey: 'hint.2', length: 1680, palette: 'temple' },
  ];
  const BOOTH = { id: 3, nameKey: 'stage.booth', hintKey: 'hint.booth', length: 1480, palette: 'alley' };
  const BOOTH_DURATION = 90;
  const BOOTH_WAVES = [
    { at: 0, kinds: ['frog', 'frog', 'spirit'] },
    { at: 18, kinds: ['frog', 'spirit', 'frog', 'wraith'] },
    { at: 36, kinds: ['spirit', 'wraith', 'frog', 'spirit', 'frog'] },
    { at: 54, kinds: ['wraith', 'frog', 'spirit', 'wraith', 'frog'] },
    { at: 72, kinds: ['wraith', 'wraith', 'spirit', 'frog', 'spirit', 'wraith'] },
  ];

  const keys = {
    left: false, right: false, jump: false, attack: false, dash: false, special: false,
  };
  const pressed = { jump: false, attack: false, dash: false, special: false };

  let canvas, ctx;
  let mode = 'title';
  let paused = false;
  let stageIndex = 0;
  let cameraX = 0;
  let time = 0;
  let hitstop = 0;
  let shake = 0;
  let hintTimer = 0;
  let hintText = '';
  let combo = 0;
  let score = 0;
  let kills = 0;
  let startedAt = 0;
  let runKind = 'story';
  let boothLeft = BOOTH_DURATION;
  let wave = 1;
  let waveClock = 0;
  let maxCombo = 0;
  let bursts = 0;
  let attract = false;
  let boothOver = false;
  let floaters = [];
  let aiJumpCd = 0;
  let aiDashCd = 0;

  const player = {};
  let enemies = [];
  let pickups = [];
  let shots = [];
  let particles = [];
  let platforms = [];
  let drops = [];
  let boss = null;
  let exitOpen = false;
  let stageClearing = 0;

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function aabb(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function tx(key, vars) {
    return (typeof I18n !== 'undefined' && I18n.t) ? I18n.t(key, vars) : key;
  }
  function isBooth() { return runKind === 'booth'; }
  function currentStage() { return isBooth() ? BOOTH : STAGES[stageIndex]; }
  function comboMult() {
    if (!isBooth()) return 1;
    if (combo >= 12) return 5;
    if (combo >= 8) return 4;
    if (combo >= 5) return 3;
    if (combo >= 3) return 2;
    return 1;
  }
  function addScore(base) {
    const gained = Math.round(base * comboMult());
    score += gained;
    return gained;
  }
  function floatText(x, y, text, color) {
    floaters.push({ x, y, text, color: color || '#ffe0a0', life: 0.8, max: 0.8 });
  }
  function livingEnemies() {
    return enemies.filter((e) => e.hp > 0);
  }

  function resetPlayer() {
    Object.assign(player, {
      x: 120, y: GROUND, vx: 0, vy: 0, facing: 1,
      w: 22, h: 54, hp: 6, maxHp: 6,
      stamina: 100, special: 20,
      onGround: true, coyote: 0, jumpBuf: 0,
      anim: 'idle', attackT: 0, attackCd: 0, comboStep: 0, comboTimer: 0,
      dashT: 0, dashCd: 0, invuln: 0, hurtFlash: false,
      specialT: 0,
    });
  }

  function makeRain() {
    drops = [];
    for (let i = 0; i < 140; i++) {
      drops.push({
        x: Math.random() * (W + 200),
        y: Math.random() * H,
        len: 8 + Math.random() * 10,
        spd: 420 + Math.random() * 280,
        z: 0.4 + Math.random() * 0.8,
      });
    }
  }

  function burst(x, y, color, n, spd, kind) {
    for (let i = 0; i < n; i++) {
      particles.push({
        x, y,
        vx: rand(-spd, spd),
        vy: rand(-spd, spd * 0.2),
        life: rand(0.25, 0.55),
        max: 0.55,
        s: rand(2, 4),
        color,
        kind: kind || (i % 3 === 0 ? 'spark' : 'ember'),
      });
    }
  }

  function spawnStage(i) {
    stageIndex = i;
    const stage = STAGES[i];
    enemies = [];
    pickups = [];
    shots = [];
    particles = [];
    platforms = [];
    boss = null;
    exitOpen = false;
    stageClearing = 0;
    cameraX = 0;
    resetPlayer();
    if (stage.palette === 'temple') {
      player.x = 860;
      cameraX = 520;
    }
    hintText = tx(stage.hintKey);
    hintTimer = 4.2;

    if (stage.palette !== 'temple') {
      for (let x = 420; x < stage.length - 280; x += 380) {
        platforms.push({ x, y: GROUND - 78 - ((x / 380) % 2) * 24, w: 110, h: 12 });
      }
      const kinds = stage.palette === 'pier' ? ['frog', 'wraith', 'spirit'] : ['frog', 'spirit', 'frog'];
      for (let x = 380; x < stage.length - 220; x += 260) {
        const kind = kinds[(x / 260 | 0) % kinds.length];
        enemies.push(makeEnemy(kind, x, GROUND));
        if (x % 520 < 260) pickups.push({ x: x + 80, y: GROUND - 10, taken: false, kind: x % 780 < 260 ? 'hp' : 'special' });
      }
    } else {
      platforms.push({ x: 280, y: GROUND - 86, w: 120, h: 12 });
      platforms.push({ x: 1180, y: GROUND - 86, w: 120, h: 12 });
      boss = {
        x: 1280, y: GROUND, vx: 0, facing: -1,
        hp: 42, maxHp: 42, phase: 1,
        armL: 1, armR: 1,
        state: 'idle', timer: 1.2, telegraph: 0,
        teleBox: { x: 0, y: 0, w: 0, h: 0 },
        hurtFlash: false, invuln: 0,
        w: 80, h: 96,
      };
      pickups.push({ x: 980, y: GROUND - 10, taken: false, kind: 'hp' });
    }
    AudioSys.setMood(stage.palette === 'temple' ? 'boss' : 'fight');
  }

  function makeEnemy(kind, x, y) {
    const hp = kind === 'wraith' ? 3 : kind === 'spirit' ? 2 : 2;
    return {
      id: Math.random() * 9999,
      kind, x, y, vx: 0, vy: 0, facing: -1,
      hp, maxHp: hp, state: 'patrol', timer: rand(0.4, 1.2),
      telegraph: 0, invuln: 0, hurtFlash: false,
      home: x, w: kind === 'frog' ? 26 : 22, h: kind === 'frog' ? 20 : 32,
    };
  }

  function spawnBoothWave(n) {
    const spec = BOOTH_WAVES[Math.min(n, BOOTH_WAVES.length) - 1];
    wave = n;
    waveClock = 0;
    const living = livingEnemies().length;
    const room = Math.max(0, 8 - living);
    const count = Math.min(room, spec.kinds.length + Math.max(0, n - 3));
    for (let i = 0; i < count; i++) {
      const kind = spec.kinds[i % spec.kinds.length];
      const side = i % 2 === 0 ? 1 : -1;
      const x = clamp(player.x + side * (220 + i * 70 + rand(0, 40)), 80, BOOTH.length - 80);
      enemies.push(makeEnemy(kind, x, GROUND));
    }
    if (n === 1 || n % 2 === 0) {
      pickups.push({
        x: clamp(player.x + rand(-180, 180), 90, BOOTH.length - 90),
        y: GROUND - 10,
        taken: false,
        kind: n >= 3 ? 'hp' : 'special',
      });
    }
    hintText = tx('wave.banner', { n });
    hintTimer = 1.6;
    floatText(player.x, player.y - 80, tx('wave.banner', { n }), '#f0b45a');
  }

  function spawnBooth() {
    stageIndex = 0;
    enemies = [];
    pickups = [];
    shots = [];
    particles = [];
    platforms = [];
    floaters = [];
    boss = null;
    exitOpen = false;
    stageClearing = 0;
    cameraX = 0;
    resetPlayer();
    player.x = 240;
    player.special = 35;
    boothLeft = BOOTH_DURATION;
    wave = 1;
    waveClock = 0;
    maxCombo = 0;
    bursts = 0;
    boothOver = false;
    platforms.push({ x: 360, y: GROUND - 82, w: 120, h: 12 });
    platforms.push({ x: 760, y: GROUND - 108, w: 130, h: 12 });
    platforms.push({ x: 1120, y: GROUND - 82, w: 120, h: 12 });
    spawnBoothWave(1);
    hintText = tx('hint.booth');
    hintTimer = 3.4;
    AudioSys.setMood('fight');
  }

  function beginRun(kind, asAttract) {
    runKind = kind === 'booth' ? 'booth' : 'story';
    attract = !!asAttract;
    mode = attract ? 'attract' : 'play';
    paused = false;
    score = 0;
    kills = 0;
    combo = 0;
    startedAt = time;
    if (isBooth()) spawnBooth();
    else spawnStage(0);
    if (!attract) AudioSys.play('ui');
  }

  function start() {
    beginRun('story', false);
  }

  function startBooth() {
    beginRun('booth', false);
  }

  function startAttract() {
    beginRun('booth', true);
  }

  function restart() {
    beginRun(runKind, false);
  }

  function toTitle() {
    attract = false;
    paused = false;
    boothOver = false;
    runKind = 'story';
    mode = 'title';
    spawnStage(0);
    mode = 'title';
    AudioSys.setMood('title');
  }

  function finishBooth(reason) {
    if (!isBooth() || boothOver) return;
    boothOver = true;
    boothLeft = Math.max(0, boothLeft);
    if (reason !== 'down') {
      const remain = Math.round(boothLeft);
      addScore(remain * 12);
      boothLeft = 0;
    }
    mode = reason === 'down' ? 'lose' : 'win';
    attract = false;
    AudioSys.play(reason === 'down' ? 'lose' : 'win');
    AudioSys.setMood('title');
  }

  function playerBox() {
    return { x: player.x - 10, y: player.y - player.h, w: 20, h: player.h };
  }

  function attackBox() {
    const reach = 34 + player.comboStep * 6;
    return {
      x: player.facing > 0 ? player.x + 4 : player.x - 4 - reach,
      y: player.y - 48,
      w: reach,
      h: 36,
    };
  }

  function tryJump() {
    if (player.coyote > 0) {
      player.vy = -620;
      player.onGround = false;
      player.coyote = 0;
      player.jumpBuf = 0;
      AudioSys.play('jump');
      burst(player.x, player.y, '#c9d6e0', 6, 80);
    }
  }

  function tryDash() {
    if (player.dashCd > 0 || player.stamina < 28 || player.dashT > 0) return;
    player.dashT = 0.16;
    player.dashCd = 0.42;
    player.stamina -= 28;
    player.invuln = Math.max(player.invuln, 0.18);
    player.vx = player.facing * 520;
    player.anim = 'dash';
    AudioSys.play('dash');
    burst(player.x, player.y - 20, '#9ad4ff', 8, 120);
  }

  function tryAttack() {
    if (player.attackCd > 0 || player.specialT > 0) return;
    if (player.comboTimer > 0) player.comboStep = (player.comboStep + 1) % 3;
    else player.comboStep = 0;
    player.attackT = 0.001;
    player.attackCd = 0.22;
    player.comboTimer = 0.38;
    player.anim = 'attack';
    AudioSys.play('swing');
  }

  function trySpecial() {
    if (player.special < 100 || player.specialT > 0) return;
    player.special = 0;
    player.specialT = 0.35;
    player.invuln = Math.max(player.invuln, 0.35);
    AudioSys.play('special');
    shake = 8;
    burst(player.x, player.y - 30, '#ffd27a', 22, 220);
    const r = 92;
    let swept = 0;
    for (const e of enemies) {
      if (e.hp <= 0) continue;
      if (Math.hypot(e.x - player.x, e.y - 20 - (player.y - 24)) < r) {
        hurtEnemy(e, 3, player.facing);
        swept += 1;
      }
    }
    if (boss && Math.hypot(boss.x - player.x, boss.y - 40 - (player.y - 24)) < r + 20) {
      hurtBoss(3);
    }
    shots = shots.filter((s) => Math.hypot(s.x - player.x, s.y - (player.y - 24)) > r);
    if (isBooth()) {
      bursts += 1;
      const bonus = addScore(120 + swept * 90);
      floatText(player.x, player.y - 96, tx('burst.banner', { n: bonus }), '#ffd27a');
    }
  }

  function hurtPlayer(dmg, fromX) {
    if (player.invuln > 0 || mode !== 'play') return;
    player.hp -= dmg;
    player.invuln = 0.9;
    player.hurtFlash = true;
    player.vx = (player.x < fromX ? -1 : 1) * 220;
    player.vy = -180;
    combo = 0;
    shake = 10;
    hitstop = 0.06;
    AudioSys.play('hurt');
    burst(player.x, player.y - 28, '#e25a4a', 10, 140);
    if (player.hp <= 0) {
      player.hp = 0;
      if (attract) {
        player.hp = player.maxHp;
        player.invuln = 1.2;
        combo = 0;
        return;
      }
      if (isBooth()) finishBooth('down');
      else {
        mode = 'lose';
        AudioSys.play('lose');
        AudioSys.setMood('title');
      }
    }
  }

  function hurtEnemy(e, dmg, dir) {
    if (e.invuln > 0 || e.hp <= 0) return;
    e.hp -= dmg;
    e.invuln = 0.18;
    e.hurtFlash = true;
    e.x += dir * 18;
    hitstop = 0.045;
    shake = Math.max(shake, 5);
    combo += 1;
    maxCombo = Math.max(maxCombo, combo);
    const gained = addScore(40 + combo * 5);
    player.special = clamp(player.special + 12, 0, 100);
    AudioSys.play('hit');
    burst(e.x, e.y - 16, '#ffe0a0', 8, 130);
    if (isBooth()) floatText(e.x, e.y - 36, `+${gained}`, '#ffe0a0');
    if (e.hp <= 0) {
      kills += 1;
      addScore(80);
      burst(e.x, e.y - 16, '#f0b45a', 14, 160);
      if (Math.random() < 0.35) pickups.push({ x: e.x, y: GROUND - 10, taken: false, kind: 'special' });
    }
  }

  function hurtBoss(dmg) {
    if (!boss || boss.invuln > 0 || boss.hp <= 0) return;
    boss.hp -= dmg;
    boss.invuln = 0.16;
    boss.hurtFlash = true;
    hitstop = 0.05;
    shake = 7;
    combo += 1;
    score += 60;
    player.special = clamp(player.special + 10, 0, 100);
    AudioSys.play('hit');
    burst(boss.x, boss.y - 50, '#ffe0a0', 10, 150);
    if (boss.hp <= boss.maxHp * 0.66 && boss.phase === 1) {
      boss.phase = 2;
      boss.armL = 0;
      hintText = tx('hint.boss.armL');
      hintTimer = 3;
      AudioSys.play('roar');
    }
    if (boss.hp <= boss.maxHp * 0.33 && boss.phase === 2) {
      boss.phase = 3;
      boss.armR = 0;
      hintText = tx('hint.boss.armR');
      hintTimer = 3;
      AudioSys.play('roar');
    }
    if (boss.hp <= 0) {
      boss.hp = 0;
      burst(boss.x, boss.y - 50, '#ffd27a', 36, 260);
      AudioSys.play('win');
      mode = 'win';
      AudioSys.setMood('title');
      score += 1200;
    }
  }

  function landOnPlatforms() {
    player.onGround = false;
    if (player.y >= GROUND && player.vy >= 0) {
      player.y = GROUND;
      player.vy = 0;
      player.onGround = true;
    }
    for (const p of platforms) {
      const feet = player.y;
      const prev = player.y - player.vy * (1 / 60);
      if (player.vy >= 0 && player.x > p.x && player.x < p.x + p.w && prev <= p.y + 4 && feet >= p.y && feet <= p.y + 16) {
        player.y = p.y;
        player.vy = 0;
        player.onGround = true;
      }
    }
  }

  function updatePlayer(dt) {
    if (player.invuln > 0) player.invuln -= dt;
    else player.hurtFlash = false;
    if (player.dashCd > 0) player.dashCd -= dt;
    if (player.attackCd > 0) player.attackCd -= dt;
    if (player.comboTimer > 0) player.comboTimer -= dt;
    if (player.specialT > 0) player.specialT -= dt;
    player.stamina = clamp(player.stamina + dt * 28, 0, 100);

    if (pressed.jump) player.jumpBuf = 0.12;
    if (player.jumpBuf > 0) player.jumpBuf -= dt;
    if (player.onGround) player.coyote = 0.1;
    else player.coyote -= dt;

    if (pressed.dash) tryDash();
    if (pressed.attack) tryAttack();
    if (pressed.special) trySpecial();
    if (player.jumpBuf > 0) tryJump();
    if (!keys.jump && player.vy < -180) player.vy += 1400 * dt;

    if (player.dashT > 0) {
      player.dashT -= dt;
      player.vx = player.facing * 520;
      player.anim = 'dash';
    } else {
      const ax = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      if (ax) player.facing = ax;
      const speed = player.onGround ? 210 : 180;
      player.vx += ax * 1600 * dt;
      player.vx *= player.onGround ? 0.78 : 0.9;
      player.vx = clamp(player.vx, -speed, speed);
      if (player.attackT > 0) player.anim = 'attack';
      else if (!player.onGround) player.anim = player.vy < 0 ? 'jump' : 'fall';
      else if (Math.abs(player.vx) > 30) player.anim = 'run';
      else player.anim = 'idle';
    }

    if (player.attackT > 0) {
      player.attackT += dt * 3.2;
      if (player.attackT > 0.18 && player.attackT < 0.55) {
        const box = attackBox();
        for (const e of enemies) {
          if (e.hp <= 0) continue;
          const eb = { x: e.x - e.w / 2, y: e.y - e.h, w: e.w, h: e.h };
          if (aabb(box, eb)) hurtEnemy(e, 1 + (player.comboStep === 2 ? 1 : 0), player.facing);
        }
        if (boss) {
          const bb = { x: boss.x - 40, y: boss.y - boss.h, w: 80, h: boss.h };
          if (aabb(box, bb)) hurtBoss(1 + (player.comboStep === 2 ? 1 : 0));
        }
      }
      if (player.attackT >= 1) player.attackT = 0;
    }

    player.vy += GRAVITY * dt;
    player.x += player.vx * dt;
    player.y += player.vy * dt;
    const wasAir = !player.onGround;
    landOnPlatforms();
    if (wasAir && player.onGround) {
      AudioSys.play('land');
      burst(player.x, player.y, '#9aa8b4', 5, 70);
    }

    const stage = currentStage();
    player.x = clamp(player.x, 40, stage.length - 40);
    if (player.anim === 'run' && player.onGround && Math.floor(time * 10) !== Math.floor((time - dt) * 10)) {
      AudioSys.play('step');
    }

    for (const p of pickups) {
      if (p.taken) continue;
      if (Math.hypot(p.x - player.x, p.y - player.y) < 28) {
        p.taken = true;
        AudioSys.play('pickup');
        if (p.kind === 'hp') player.hp = clamp(player.hp + 1, 0, player.maxHp);
        else player.special = clamp(player.special + 35, 0, 100);
        score += 25;
        burst(p.x, p.y - 10, '#ffd27a', 8, 90);
      }
    }
  }

  function updateEnemies(dt) {
    for (const e of enemies) {
      if (e.hp <= 0) continue;
      if (e.invuln > 0) e.invuln -= dt;
      else e.hurtFlash = false;
      e.timer -= dt;
      const dx = player.x - e.x;
      if (Math.abs(dx) < 280) e.facing = dx > 0 ? 1 : -1;

      if (e.kind === 'frog') {
        if (e.state === 'patrol') {
          e.x += Math.sin(time * 1.4 + e.id) * 30 * dt;
          if (Math.abs(dx) < 150 && e.timer <= 0) {
            e.state = 'tell';
            e.telegraph = 0.38;
            e.timer = 0.38;
            AudioSys.play('telegraph');
          }
        } else if (e.state === 'tell') {
          e.telegraph -= dt;
          if (e.timer <= 0) {
            e.state = 'hop';
            e.vx = e.facing * 240;
            e.vy = -280;
            e.timer = 0.55;
          }
        } else if (e.state === 'hop') {
          e.vy += GRAVITY * dt;
          e.x += e.vx * dt;
          e.y += e.vy * dt;
          if (e.y >= GROUND) { e.y = GROUND; e.vy = 0; e.state = 'patrol'; e.timer = 0.8; }
          if (Math.abs(e.x - player.x) < 22 && Math.abs(e.y - player.y) < 28) hurtPlayer(1, e.x);
        }
      } else if (e.kind === 'spirit') {
        e.y = GROUND - 8;
        e.x += Math.sin(time * 2 + e.id) * 40 * dt;
        if (e.state === 'patrol' && Math.abs(dx) < 180 && e.timer <= 0) {
          e.state = 'tell';
          e.telegraph = 0.4;
          e.timer = 0.4;
          AudioSys.play('telegraph');
        } else if (e.state === 'tell') {
          e.telegraph -= dt;
          if (e.timer <= 0) {
            e.state = 'dive';
            e.timer = 0.45;
            e.vx = e.facing * 280;
          }
        } else if (e.state === 'dive') {
          e.x += e.vx * dt;
          if (Math.abs(e.x - player.x) < 20 && Math.abs((GROUND - 24) - (player.y - 24)) < 30) hurtPlayer(1, e.x);
          if (e.timer <= 0) { e.state = 'patrol'; e.timer = 1.1; e.telegraph = 0; }
        }
      } else if (e.kind === 'wraith') {
        e.x += (e.facing * 40 + Math.sin(time * 3 + e.id) * 20) * dt;
        if (e.state === 'patrol' && Math.abs(dx) < 220 && e.timer <= 0) {
          e.state = 'tell';
          e.telegraph = 0.42;
          e.timer = 0.42;
          AudioSys.play('telegraph');
        } else if (e.state === 'tell') {
          e.telegraph -= dt;
          if (e.timer <= 0) {
            shots.push({ x: e.x, y: e.y - 24, vx: e.facing * 220, vy: 0, r: 6, life: 2.2, color: '#c9a0ff', dmg: 1 });
            e.state = 'patrol';
            e.timer = 1.3;
            e.telegraph = 0;
          }
        }
      }
      e.x = clamp(e.x, 60, currentStage().length - 60);
    }
    enemies = enemies.filter((e) => e.hp > 0);
  }

  function updateBoss(dt) {
    if (!boss || boss.hp <= 0) return;
    if (boss.invuln > 0) boss.invuln -= dt;
    else boss.hurtFlash = false;
    boss.facing = player.x < boss.x ? -1 : 1;
    boss.timer -= dt;
    const speed = boss.phase === 3 ? 70 : boss.phase === 2 ? 52 : 38;
    if (boss.state === 'idle') {
      boss.x += Math.sign(player.x - boss.x) * speed * dt;
      if (boss.timer <= 0) {
        const roll = Math.random();
        if (boss.phase >= 3 && roll < 0.34) boss.state = 'quake';
        else if (boss.phase >= 2 && roll < 0.55) boss.state = 'breath';
        else if (roll < 0.5) boss.state = 'slam';
        else boss.state = 'swipe';
        boss.telegraph = boss.state === 'breath' ? 0.7 : 0.55;
        boss.timer = boss.telegraph;
        AudioSys.play('telegraph');
        if (boss.state === 'slam' || boss.state === 'quake') {
          boss.teleBox = { x: boss.x - 90, y: GROUND - 18, w: 180, h: 18 };
        } else if (boss.state === 'swipe') {
          boss.teleBox = { x: boss.facing > 0 ? boss.x : boss.x - 110, y: GROUND - 70, w: 110, h: 70 };
        } else {
          boss.teleBox = { x: boss.facing > 0 ? boss.x + 20 : boss.x - 220, y: GROUND - 80, w: 200, h: 70 };
        }
      }
    } else {
      boss.telegraph -= dt;
      if (boss.timer <= 0) {
        if (boss.state === 'slam' || boss.state === 'quake') {
          AudioSys.play('slam');
          shake = 12;
          const box = { x: boss.x - (boss.state === 'quake' ? 160 : 90), y: GROUND - 24, w: boss.state === 'quake' ? 320 : 180, h: 24 };
          const pb = playerBox();
          if (aabb(box, pb) && player.y > GROUND - 30) hurtPlayer(boss.phase === 3 ? 2 : 1, boss.x);
          burst(boss.x, GROUND, '#c9b48a', 16, 180, 'debris');
          burst(boss.x, GROUND - 8, '#f0d2a0', 10, 220, 'spark');
        } else if (boss.state === 'swipe') {
          const box = { x: boss.facing > 0 ? boss.x : boss.x - 110, y: GROUND - 70, w: 110, h: 70 };
          if (aabb(box, playerBox())) hurtPlayer(1, boss.x);
          AudioSys.play('swing');
        } else if (boss.state === 'breath') {
          for (let i = 0; i < (boss.phase === 3 ? 5 : 3); i++) {
            shots.push({
              x: boss.x + boss.facing * 30,
              y: boss.y - 54,
              vx: boss.facing * (160 + i * 30),
              vy: -40 + i * 18,
              r: 8, life: 2.4,
              color: '#7ad4ff', dmg: 1,
            });
          }
          AudioSys.play('roar');
        }
        boss.state = 'idle';
        boss.timer = boss.phase === 3 ? 0.7 : 1.05;
        boss.telegraph = 0;
      }
    }
    boss.x = clamp(boss.x, 980, 1500);
    if (Math.abs(player.x - boss.x) < 42 && Math.abs(player.y - boss.y) < 50) hurtPlayer(1, boss.x);
  }

  function updateShots(dt) {
    for (const s of shots) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      if (Math.hypot(s.x - player.x, s.y - (player.y - 26)) < s.r + 12) {
        hurtPlayer(s.dmg, s.x);
        s.life = 0;
      }
    }
    shots = shots.filter((s) => s.life > 0);
  }

  function updateWorld(dt) {
    for (const d of drops) {
      d.y += d.spd * dt;
      d.x -= 40 * dt;
      if (d.y > H) { d.y = -10; d.x = Math.random() * (W + 240); }
    }
    for (const p of particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 400 * dt;
    }
    particles = particles.filter((p) => p.life > 0);
    for (const f of floaters) {
      f.life -= dt;
      f.y -= 28 * dt;
    }
    floaters = floaters.filter((f) => f.life > 0);
    if (shake > 0) shake = Math.max(0, shake - dt * 28);
    if (hintTimer > 0) hintTimer -= dt;

    const stage = currentStage();
    const target = clamp(player.x - W * 0.38, 0, Math.max(0, stage.length - W));
    cameraX += (target - cameraX) * Math.min(1, dt * 6);

    if (mode !== 'title' && isBooth()) {
      if (!attract) boothLeft -= dt;
      else boothLeft = Math.max(18, boothLeft - dt * 0.35);
      waveClock += dt;
      const living = livingEnemies().length;
      const next = BOOTH_WAVES[wave];
      if (wave < BOOTH_WAVES.length && next && (living === 0 || waveClock >= (next.at - (BOOTH_WAVES[wave - 1] ? BOOTH_WAVES[wave - 1].at : 0)))) {
        if (living === 0) addScore(180 * wave);
        spawnBoothWave(wave + 1);
      } else if (living === 0 && wave >= BOOTH_WAVES.length) {
        spawnBoothWave(BOOTH_WAVES.length);
      }
      if (!attract && boothLeft <= 0) finishBooth('time');
      if (attract && (boothLeft <= 18 || player.hp <= 0)) {
        spawnBooth();
        boothLeft = BOOTH_DURATION;
      }
      return;
    }

    if (stageIndex < 2) {
      const living = enemies.length;
      exitOpen = living === 0 && player.x > STAGES[stageIndex].length - 260;
      if (living === 0 && player.x > STAGES[stageIndex].length - 180) {
        stageClearing += dt;
        if (stageClearing > 0.6) spawnStage(stageIndex + 1);
      }
    }
  }

  function updateAttractAI(dt) {
    const living = livingEnemies();
    let target = living[0];
    for (const e of living) {
      if (!target || Math.abs(e.x - player.x) < Math.abs(target.x - player.x)) target = e;
    }
    keys.left = false;
    keys.right = false;
    keys.jump = false;
    if (aiJumpCd > 0) aiJumpCd -= dt;
    if (aiDashCd > 0) aiDashCd -= dt;
    if (!target) {
      keys.right = player.x < BOOTH.length * 0.55;
      keys.left = player.x > BOOTH.length * 0.55;
      return;
    }
    const dx = target.x - player.x;
    if (dx > 36) keys.right = true;
    else if (dx < -36) keys.left = true;
    if (Math.abs(dx) < 52) pressed.attack = true;
    if (target.telegraph > 0 && aiJumpCd <= 0) {
      pressed.jump = true;
      keys.jump = true;
      aiJumpCd = 0.55;
    }
    if (Math.abs(dx) < 90 && player.stamina > 40 && aiDashCd <= 0 && target.state !== 'patrol') {
      pressed.dash = true;
      aiDashCd = 0.9;
    }
    if (player.special >= 100 && living.length >= 2) pressed.special = true;
  }

  function lights() {
    const list = [];
    list.push({ x: player.x - cameraX + player.facing * 16, y: player.y - 48, r: 120, a: 0.42, color: 'rgba(255,186,90,ALPHA)' });
    const stage = STAGES[stageIndex];
    for (let i = 0; i < 8; i++) {
      const wx = i * 220 - (cameraX * 0.9);
      list.push({ x: ((wx % (W + 160)) + W + 160) % (W + 160) - 40, y: 86, r: 86, a: 0.26, color: 'rgba(255,180,80,ALPHA)' });
    }
    for (const p of pickups) {
      if (!p.taken) list.push({ x: p.x - cameraX, y: p.y - 16, r: 40, a: 0.2, color: 'rgba(255,200,90,ALPHA)' });
    }
    if (boss) list.push({ x: boss.x - cameraX, y: boss.y - 52, r: 80, a: 0.28, color: boss.phase >= 2 ? 'rgba(120,200,255,ALPHA)' : 'rgba(255,170,70,ALPHA)' });
    void stage;
    return list;
  }

  function drawWorld() {
    const stage = currentStage() || STAGES[0];
    const palette = mode === 'title' ? 'alley' : stage.palette;
    const cam = mode === 'title' ? time * 18 : cameraX;
    Art.sky(ctx, W, H, cam, time, palette);
    Art.farCity(ctx, W, H, cam, palette);
    Art.midBuildings(ctx, cam, GROUND, time, palette);
    Art.foliage(ctx, cam, GROUND, time, palette);
    Art.ground(ctx, W, GROUND, cam, palette, time);
    Art.mist(ctx, W, H, time, cam);

    if (mode !== 'title') {
      for (const p of platforms) Art.platform(ctx, p, cameraX);
      for (const p of pickups) if (!p.taken) Art.pickup(ctx, { x: p.x - cameraX, y: p.y }, time);
      for (const e of enemies) {
        const view = { ...e, x: e.x - cameraX };
        if (e.kind === 'frog') Art.frog(ctx, view, time);
        else if (e.kind === 'spirit') Art.spirit(ctx, view, time);
        else Art.wraith(ctx, view, time);
      }
      if (boss) Art.boss(ctx, { ...boss, x: boss.x - cameraX, _cam: cameraX }, time);
      Art.hero(ctx, { ...player, x: player.x - cameraX }, time);
      for (const s of shots) Art.projectile(ctx, { ...s, x: s.x - cameraX });
      for (const p of particles) Art.particle(ctx, { ...p, x: p.x - cameraX });
      for (const f of floaters) {
        ctx.globalAlpha = Math.max(0, f.life / f.max);
        ctx.fillStyle = f.color;
        ctx.font = '16px serif';
        ctx.fillText(f.text, f.x - cameraX, f.y);
        ctx.globalAlpha = 1;
      }

      if (!isBooth() && stageIndex < 2 && enemies.length === 0) {
        ctx.fillStyle = 'rgba(240,180,90,0.85)';
        ctx.font = '16px serif';
        ctx.fillText(tx('exit.open'), STAGES[stageIndex].length - 220 - cameraX, GROUND - 70);
      }
    } else {
      Art.hero(ctx, { x: 280, y: GROUND, facing: 1, anim: 'idle', onGround: true, attackT: 0, invuln: 0, hurtFlash: false }, time);
      Art.frog(ctx, { x: 520, y: GROUND, facing: -1, state: 'patrol', telegraph: 0, id: 1 }, time);
      Art.wraith(ctx, { x: 680, y: GROUND, facing: -1, id: 2, telegraph: 0 }, time);
    }

    Art.reflectWet(ctx, canvas, GROUND, time);
    Art.rain(ctx, drops, cam);
    Art.lighting(ctx, W, H, lights().map((L) => ({ ...L })), mode === 'title' ? 0.26 : 0.3);
    Art.foreground(ctx, W, H, cam, time);
  }

  function step(dt) {
    time += dt;
    if (mode === 'title') {
      updateWorld(dt * 0.4);
      pressed.jump = pressed.attack = pressed.dash = pressed.special = false;
      return;
    }
    if (paused || (mode !== 'play' && mode !== 'attract')) {
      pressed.jump = pressed.attack = pressed.dash = pressed.special = false;
      return;
    }
    if (mode === 'attract') updateAttractAI(dt);
    if (hitstop > 0) {
      hitstop -= dt;
      pressed.jump = pressed.attack = pressed.dash = pressed.special = false;
      return;
    }
    updatePlayer(dt);
    updateEnemies(dt);
    updateBoss(dt);
    updateShots(dt);
    updateWorld(dt);
    pressed.jump = pressed.attack = pressed.dash = pressed.special = false;
  }

  function draw() {
    ctx.save();
    if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    drawWorld();
    ctx.restore();
  }

  function hud() {
    const playing = mode === 'play' || mode === 'attract' || mode === 'win' || mode === 'lose';
    return {
      mode, paused, stageIndex, runKind, attract, boothOver,
      stageName: tx(currentStage().nameKey),
      hp: player.hp, maxHp: player.maxHp,
      stamina: player.stamina, special: player.special,
      progress: playing && !isBooth() ? clamp(player.x / STAGES[stageIndex].length, 0, 1) : (isBooth() ? 1 - boothLeft / BOOTH_DURATION : 0),
      boss: boss && boss.hp > 0 ? { hp: boss.hp, maxHp: boss.maxHp, phase: boss.phase } : null,
      hint: hintTimer > 0 ? hintText : '',
      score, kills, time: time - startedAt,
      combo, maxCombo, multiplier: comboMult(),
      wave, boothLeft, bursts,
    };
  }

  function setKey(name, down) {
    if (!(name in keys)) return;
    if (down && !keys[name] && name in pressed) pressed[name] = true;
    keys[name] = down;
  }

  function clearKeys() {
    for (const k of Object.keys(keys)) keys[k] = false;
  }

  function init(c) {
    canvas = c;
    ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    Art.init();
    makeRain();
    resetPlayer();
    spawnStage(0);
    mode = 'title';
    AudioSys.setMood('title');
  }

  function refreshCopy() {
    if (isBooth()) hintText = hintTimer > 0 && hintText ? hintText : tx('hint.booth');
    else if (STAGES[stageIndex]) hintText = tx(STAGES[stageIndex].hintKey);
  }

  return {
    init, step, draw, start, startBooth, startAttract, restart, toTitle, finishBooth, hud, setKey, clearKeys, refreshCopy,
    get mode() { return mode; },
    get runKind() { return runKind; },
    set paused(v) { paused = v; },
    get paused() { return paused; },
    player, STAGES,
    warp(i) {
      if (mode !== 'play') start();
      spawnStage(i);
    },
    debug() {
      return { mode, paused, stageIndex, runKind, attract, player: { ...player }, enemies: enemies.length, boss, cameraX, exitOpen, boothLeft, wave, score };
    },
  };
})();
