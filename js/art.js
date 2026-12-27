'use strict';

const Art = (() => {
  const cache = {};
  let ready = false;

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = true;
    return { c, g };
  }

  function hash(n) {
    const x = Math.sin(n * 127.1) * 43758.5453;
    return x - Math.floor(x);
  }

  function bake(name, w, h, paint) {
    const { c, g } = makeCanvas(w, h);
    paint(g, w, h);
    cache[name] = c;
    return c;
  }

  function noiseFill(g, w, h, base, variance, seed) {
    const img = g.createImageData(w, h);
    const d = img.data;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const n = hash(x * 12.2 + y * 78.1 + seed) * variance;
        const i = (y * w + x) * 4;
        d[i] = Math.max(0, Math.min(255, base[0] + n));
        d[i + 1] = Math.max(0, Math.min(255, base[1] + n * 0.9));
        d[i + 2] = Math.max(0, Math.min(255, base[2] + n * 0.7));
        d[i + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
  }

  function bakeTextures() {
    bake('cobble', 128, 64, (g, w, h) => {
      noiseFill(g, w, h, [42, 50, 60], 18, 3);
      for (let y = 0; y < h; y += 10) {
        for (let x = -((y / 10) % 2) * 8; x < w; x += 16) {
          g.strokeStyle = 'rgba(18,22,28,0.55)';
          g.strokeRect(x + 0.5, y + 0.5, 15, 9);
          g.fillStyle = `rgba(255,255,255,${0.03 + hash(x + y) * 0.05})`;
          g.fillRect(x + 2, y + 2, 8, 2);
        }
      }
    });
    bake('plank', 128, 64, (g, w, h) => {
      noiseFill(g, w, h, [78, 54, 36], 16, 9);
      for (let y = 0; y < h; y += 8) {
        g.fillStyle = 'rgba(40,24,14,0.35)';
        g.fillRect(0, y, w, 1);
        for (let x = 0; x < w; x += 3) {
          g.fillStyle = `rgba(255,210,150,${0.03 + hash(x * y + 2) * 0.05})`;
          g.fillRect(x, y + 2, 2, 4);
        }
      }
    });
    bake('stone', 96, 96, (g, w, h) => {
      noiseFill(g, w, h, [92, 96, 90], 22, 11);
      g.strokeStyle = 'rgba(40,44,40,0.45)';
      for (let i = 0; i < 18; i++) {
        g.beginPath();
        g.moveTo(hash(i) * w, hash(i + 3) * h);
        g.lineTo(hash(i + 7) * w, hash(i + 9) * h);
        g.stroke();
      }
    });
    bake('tile', 64, 32, (g, w, h) => {
      g.fillStyle = '#2a3344';
      g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 8) {
        for (let x = -((y / 8) % 2) * 8; x < w; x += 16) {
          g.fillStyle = y % 16 === 0 ? '#3a465c' : '#313c50';
          g.beginPath();
          g.moveTo(x, y + 8);
          g.quadraticCurveTo(x + 8, y, x + 16, y + 8);
          g.lineTo(x + 16, y + 10);
          g.lineTo(x, y + 10);
          g.fill();
          g.strokeStyle = 'rgba(10,12,18,0.45)';
          g.stroke();
        }
      }
    });
    bake('water', 128, 64, (g, w, h) => {
      const grd = g.createLinearGradient(0, 0, 0, h);
      grd.addColorStop(0, '#163044');
      grd.addColorStop(1, '#0c1c2a');
      g.fillStyle = grd;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 40; i++) {
        g.fillStyle = `rgba(140,190,210,${0.05 + hash(i) * 0.08})`;
        g.fillRect(hash(i + 2) * w, hash(i + 5) * h, 10 + hash(i) * 18, 1);
      }
    });
    bake('cloth', 64, 32, (g, w, h) => {
      for (let x = 0; x < w; x += 8) {
        g.fillStyle = x % 16 === 0 ? '#8a2e2a' : '#d8c7a2';
        g.fillRect(x, 0, 8, h);
      }
      g.fillStyle = 'rgba(0,0,0,0.12)';
      g.fillRect(0, h - 4, w, 4);
    });
  }

  function paintHero(g, pose) {
    const run = pose.run || 0;
    const atk = pose.atk || 0;
    const dash = pose.dash;
    const air = pose.air;
    const leg = Math.sin(run) * 7;
    const hem = Math.sin(run * 0.9) * 4;
    const scarf = Math.sin(run * 1.1 + 0.6) * 6;
    const tassel = Math.sin(run * 1.4) * 3;
    g.clearRect(0, 0, 96, 112);
    g.save();
    g.translate(48, 104);

    g.fillStyle = 'rgba(0,0,0,0.28)';
    g.beginPath();
    g.ellipse(0, 2, dash ? 20 : 16, 4.5, 0, 0, Math.PI * 2);
    g.fill();

    g.fillStyle = '#2a1c14';
    g.fillRect(-11, -16 + Math.max(0, leg), 8, 16 - Math.max(0, air ? 4 : 0));
    g.fillRect(3, -16 + Math.max(0, -leg), 8, 16 - Math.max(0, air ? 2 : 0));
    g.fillStyle = '#4a3424';
    g.fillRect(-11, -6, 8, 3);
    g.fillRect(3, -6, 8, 3);

    g.fillStyle = '#1a3148';
    g.beginPath();
    g.moveTo(-16, -58);
    g.lineTo(16, -58);
    g.lineTo(18 + hem, -18);
    g.lineTo(-18 - hem, -18);
    g.closePath();
    g.fill();
    g.fillStyle = '#2b4d6c';
    g.fillRect(-12, -56, 10, 28);
    g.fillStyle = '#c9a36a';
    g.fillRect(-16, -34, 32, 2);
    g.fillStyle = '#142838';
    g.beginPath();
    g.moveTo(-18 - hem, -20);
    g.quadraticCurveTo(0, -12 + hem, 18 + hem, -20);
    g.lineTo(16, -16);
    g.lineTo(-16, -16);
    g.fill();

    g.fillStyle = '#b43333';
    g.beginPath();
    g.moveTo(-12, -56);
    g.quadraticCurveTo(8, -50, 14, -46);
    g.quadraticCurveTo(22 + scarf, -40, 26 + scarf, -28);
    g.lineTo(20 + scarf, -30);
    g.quadraticCurveTo(12, -44, -10, -50);
    g.fill();

    g.fillStyle = '#e6c2a4';
    g.beginPath();
    g.ellipse(0, -68, 10, 11, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#1a1410';
    g.beginPath();
    g.ellipse(0, -76, 12, 8, 0, Math.PI, 0);
    g.fill();
    g.fillRect(-12, -76, 5, 12);
    g.fillStyle = '#1a1410';
    g.fillRect(-4, -69, 2, 2);
    g.fillRect(3, -69, 2, 2);
    g.fillStyle = '#b07a68';
    g.fillRect(-2, -63, 5, 1);

    const staffX = atk ? 18 + atk * 10 : 16;
    const staffY = atk ? -78 - Math.sin(atk * Math.PI) * 8 : -82;
    g.strokeStyle = '#6a4a30';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(10, -48);
    g.lineTo(staffX, staffY);
    g.stroke();
    g.fillStyle = '#c9843a';
    g.beginPath();
    g.moveTo(staffX - 7, staffY + 2);
    g.lineTo(staffX + 7, staffY + 2);
    g.lineTo(staffX + 8, staffY + 16);
    g.lineTo(staffX - 8, staffY + 16);
    g.closePath();
    g.fill();
    g.fillStyle = '#ffe2a0';
    g.fillRect(staffX - 5, staffY + 5, 10, 8);
    g.strokeStyle = '#7a2a18';
    g.beginPath();
    g.moveTo(staffX, staffY + 16);
    g.quadraticCurveTo(staffX + tassel, staffY + 24, staffX, staffY + 28);
    g.stroke();

    g.strokeStyle = 'rgba(255,220,170,0.55)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(14, -58);
    g.lineTo(16, -20);
    g.stroke();
    g.restore();
  }

  function bakeHero() {
    const frames = [];
    for (let i = 0; i < 8; i++) {
      const { c, g } = makeCanvas(96, 112);
      paintHero(g, { run: (i / 8) * Math.PI * 2 });
      frames.push(c);
    }
    cache.heroRun = frames;
    const idle = [];
    for (let i = 0; i < 4; i++) {
      const { c, g } = makeCanvas(96, 112);
      paintHero(g, { run: i * 0.4 });
      idle.push(c);
    }
    cache.heroIdle = idle;
    const atk = [];
    for (let i = 0; i < 4; i++) {
      const { c, g } = makeCanvas(96, 112);
      paintHero(g, { atk: i / 3, run: 0.2 });
      atk.push(c);
    }
    cache.heroAtk = atk;
    const jump = makeCanvas(96, 112);
    paintHero(jump.g, { air: true, run: 1.2 });
    cache.heroJump = jump.c;
    const dash = makeCanvas(96, 112);
    paintHero(dash.g, { dash: true, run: 2 });
    cache.heroDash = dash.c;
  }

  function paintFrog(g, hop) {
    g.clearRect(0, 0, 72, 56);
    g.save();
    g.translate(36, 50 - hop);
    g.fillStyle = 'rgba(0,0,0,0.28)';
    g.beginPath();
    g.ellipse(0, hop + 2, 16, 4, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#2f6a54';
    g.beginPath();
    g.ellipse(0, -12, 18, 12, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#4e9a78';
    g.beginPath();
    g.ellipse(-2, -16, 12, 7, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#3d7a62';
    g.beginPath();
    g.ellipse(-10, -24, 6, 6, 0, 0, Math.PI * 2);
    g.ellipse(10, -24, 6, 6, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#f0e2b0';
    g.beginPath();
    g.arc(-10, -25, 3, 0, Math.PI * 2);
    g.arc(10, -25, 3, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#102018';
    g.fillRect(-11, -26, 2, 2);
    g.fillRect(9, -26, 2, 2);
    g.fillStyle = '#245844';
    g.fillRect(-16, -6, 8, 4);
    g.fillRect(8, -6, 8, 4);
    g.restore();
  }

  function bakeEnemies() {
    cache.frog = [];
    for (let i = 0; i < 4; i++) {
      const { c, g } = makeCanvas(72, 56);
      paintFrog(g, i === 2 ? 8 : i * 1.5);
      cache.frog.push(c);
    }
    bake('spirit', 64, 72, (g) => {
      g.translate(32, 40);
      g.fillStyle = 'rgba(232,224,206,0.92)';
      g.beginPath();
      g.moveTo(0, -28);
      g.lineTo(16, 8);
      g.lineTo(8, 4);
      g.lineTo(2, 22);
      g.lineTo(-4, 8);
      g.lineTo(-10, 18);
      g.lineTo(-16, 6);
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgba(80,70,60,0.45)';
      g.stroke();
      g.fillStyle = '#3a3040';
      g.fillRect(-6, -10, 3, 3);
      g.fillRect(4, -10, 3, 3);
      g.fillStyle = 'rgba(180,50,50,0.7)';
      g.fillRect(-3, -2, 6, 2);
    });
    bake('wraith', 72, 80, (g) => {
      g.translate(36, 70);
      g.fillStyle = 'rgba(0,0,0,0.25)';
      g.beginPath();
      g.ellipse(0, 2, 14, 4, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#4a3468';
      g.beginPath();
      g.moveTo(-14, -8);
      g.quadraticCurveTo(-18, -36, 0, -52);
      g.quadraticCurveTo(18, -36, 14, -8);
      g.quadraticCurveTo(8, 2, 0, -4);
      g.quadraticCurveTo(-8, 2, -14, -8);
      g.fill();
      g.fillStyle = '#6a4a88';
      g.beginPath();
      g.ellipse(0, -40, 10, 11, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#f0d8ff';
      g.fillRect(-5, -42, 3, 3);
      g.fillRect(3, -42, 3, 3);
      g.fillStyle = '#c9a0ff';
      g.beginPath();
      g.arc(12, -24, 6, 0, Math.PI * 2);
      g.fill();
    });
  }

  function paintBoss(g, phase) {
    g.clearRect(0, 0, 200, 180);
    g.save();
    g.translate(100, 168);
    g.fillStyle = 'rgba(0,0,0,0.38)';
    g.beginPath();
    g.ellipse(0, 4, 64, 9, 0, 0, Math.PI * 2);
    g.fill();

    g.fillStyle = '#5c635c';
    g.beginPath();
    g.moveTo(-28, -8);
    g.lineTo(-34, -36);
    g.lineTo(-18, -40);
    g.lineTo(-16, -8);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(16, -8);
    g.lineTo(18, -40);
    g.lineTo(34, -36);
    g.lineTo(28, -8);
    g.closePath();
    g.fill();

    g.fillStyle = '#747b72';
    g.beginPath();
    g.moveTo(-48, -42);
    g.quadraticCurveTo(-58, -88, -36, -112);
    g.lineTo(36, -112);
    g.quadraticCurveTo(58, -88, 48, -42);
    g.quadraticCurveTo(0, -28, -48, -42);
    g.fill();
    g.fillStyle = '#8d9488';
    g.beginPath();
    g.moveTo(-30, -108);
    g.quadraticCurveTo(0, -124, 30, -108);
    g.lineTo(24, -78);
    g.lineTo(-24, -78);
    g.fill();

    g.fillStyle = '#4d5648';
    for (let i = -3; i <= 3; i++) {
      g.beginPath();
      g.moveTo(i * 10, -118);
      g.lineTo(i * 12, -142);
      g.lineTo(i * 10 + 8, -118);
      g.fill();
    }
    g.fillStyle = '#3d5a3a';
    g.fillRect(-22, -116, 44, 8);

    g.fillStyle = '#2a2e28';
    g.beginPath();
    g.ellipse(-14, -96, 6, 4, 0, 0, Math.PI * 2);
    g.ellipse(14, -96, 6, 4, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = phase >= 2 ? '#9ee7ff' : '#ffe2a0';
    g.fillRect(-16, -97, 3, 2);
    g.fillRect(12, -97, 3, 2);

    const glow = phase >= 2 ? '#7ad4ff' : '#ffd27a';
    g.fillStyle = '#3a4038';
    g.beginPath();
    g.arc(0, -68, 18, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = glow;
    g.beginPath();
    g.arc(0, -68, 12, 0, Math.PI * 2);
    g.fill();

    g.strokeStyle = phase >= 2 ? 'rgba(140,220,255,0.9)' : 'rgba(255,180,80,0.75)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(-20, -58);
    g.lineTo(-8, -46);
    g.lineTo(-22, -32);
    if (phase >= 2) {
      g.moveTo(18, -100);
      g.lineTo(30, -78);
      g.lineTo(14, -58);
      g.moveTo(-36, -80);
      g.lineTo(-24, -64);
    }
    if (phase >= 3) {
      g.moveTo(-8, -120);
      g.lineTo(6, -100);
      g.lineTo(-10, -84);
      g.moveTo(10, -40);
      g.lineTo(26, -22);
      g.moveTo(-40, -50);
      g.lineTo(-28, -30);
    }
    g.stroke();

    if (phase < 2) {
      g.fillStyle = '#7d847a';
      g.beginPath();
      g.moveTo(-48, -100);
      g.lineTo(-78, -92);
      g.lineTo(-86, -70);
      g.lineTo(-70, -62);
      g.lineTo(-52, -78);
      g.fill();
      g.fillStyle = '#6a7068';
      g.fillRect(-92, -68, 16, 34);
    } else {
      g.fillStyle = '#4a5048';
      g.fillRect(-58, -96, 14, 10);
    }
    if (phase < 3) {
      g.fillStyle = '#7d847a';
      g.beginPath();
      g.moveTo(48, -100);
      g.lineTo(78, -92);
      g.lineTo(86, -70);
      g.lineTo(70, -62);
      g.lineTo(52, -78);
      g.fill();
      g.fillStyle = '#6a7068';
      g.fillRect(76, -68, 16, 34);
    } else {
      g.fillStyle = '#4a5048';
      g.fillRect(44, -96, 14, 10);
    }
    g.restore();
  }

  function bakeBoss() {
    cache.boss = [];
    for (let p = 1; p <= 3; p++) {
      const { c, g } = makeCanvas(200, 180);
      paintBoss(g, p);
      cache.boss.push(c);
    }
  }

  function init() {
    if (ready) return;
    bakeTextures();
    bakeHero();
    bakeEnemies();
    bakeBoss();
    ready = true;
  }

  function glow(ctx, x, y, r, color, a) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color.replace('ALPHA', String(a)));
    g.addColorStop(1, color.replace('ALPHA', '0'));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function lantern(ctx, x, y, scale, t) {
    const s = scale || 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.strokeStyle = '#3a2416';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(0, -12);
    ctx.stroke();
    ctx.fillStyle = '#8a4a22';
    ctx.fillRect(-9, -12, 18, 3);
    ctx.fillStyle = '#d4893a';
    ctx.beginPath();
    ctx.moveTo(-8, -9);
    ctx.quadraticCurveTo(-11, 2, -8, 12);
    ctx.lineTo(8, 12);
    ctx.quadraticCurveTo(11, 2, 8, -9);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = `rgba(255, 220, 140, ${0.7 + Math.sin(t * 7 + x) * 0.12})`;
    ctx.fillRect(-5, -5, 10, 12);
    ctx.strokeStyle = 'rgba(90,40,16,0.7)';
    ctx.beginPath();
    ctx.moveTo(-8, -2);
    ctx.lineTo(8, -2);
    ctx.moveTo(-8, 5);
    ctx.lineTo(8, 5);
    ctx.stroke();
    ctx.fillStyle = '#7a2a18';
    ctx.fillRect(-3, 12, 6, 3);
    ctx.strokeStyle = '#c9a36a';
    ctx.beginPath();
    ctx.moveTo(0, 15);
    ctx.quadraticCurveTo(Math.sin(t * 3 + x) * 3, 22, 0, 26);
    ctx.stroke();
    ctx.restore();
  }

  function sky(ctx, w, h, camX, t, palette) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    if (palette === 'pier') {
      g.addColorStop(0, '#101c30');
      g.addColorStop(0.55, '#1a3044');
      g.addColorStop(1, '#243848');
    } else if (palette === 'temple') {
      g.addColorStop(0, '#16121c');
      g.addColorStop(0.5, '#261e2a');
      g.addColorStop(1, '#322830');
    } else {
      g.addColorStop(0, '#101828');
      g.addColorStop(0.5, '#1a2a40');
      g.addColorStop(1, '#243444');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const moonX = w * 0.78 - (camX * 0.02) % 40;
    glow(ctx, moonX, 78, 54, 'rgba(236,226,196,ALPHA)', 0.18);
    ctx.fillStyle = 'rgba(236, 226, 196, 0.94)';
    ctx.beginPath();
    ctx.arc(moonX, 78, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = palette === 'temple' ? '#16121c' : '#101828';
    ctx.beginPath();
    ctx.arc(moonX + 10, 72, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(180, 200, 220, 0.07)';
    for (let i = 0; i < 16; i++) {
      const x = ((i * 97 - camX * 0.05) % (w + 80)) - 40;
      ctx.fillRect(x, 36 + (i * 37) % 80, 30 + (i % 5) * 8, 7);
    }
  }

  function farCity(ctx, w, h, camX, palette) {
    const base = h * 0.62;
    ctx.fillStyle = palette === 'temple' ? '#241e28' : '#182230';
    for (let i = -2; i < 18; i++) {
      const x = i * 70 - (camX * 0.18) % 70;
      const bh = 50 + ((i * 13) % 40);
      ctx.fillRect(x, base - bh, 58, bh + 40);
    }
    ctx.fillStyle = palette === 'pier' ? '#223240' : '#223040';
    for (let i = -2; i < 16; i++) {
      const x = i * 90 - (camX * 0.32) % 90;
      const bh = 80 + ((i * 19) % 50);
      ctx.beginPath();
      ctx.moveTo(x, base - bh + 18);
      ctx.lineTo(x + 40, base - bh);
      ctx.lineTo(x + 80, base - bh + 18);
      ctx.lineTo(x + 80, base + 30);
      ctx.lineTo(x, base + 30);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(20, 30, 44, 0.28)';
    ctx.fillRect(0, base - 20, w, 50);
  }

  function midBuildings(ctx, camX, groundY, t, palette) {
    const start = Math.floor((camX - 80) / 168) * 168;
    for (let x = start; x < camX + 1120; x += 168) {
      const sx = x - camX;
      const kind = Math.abs(Math.floor(x / 168)) % 3;
      const h = 124 + kind * 16;
      ctx.fillStyle = palette === 'temple' ? '#3a3236' : '#314258';
      ctx.fillRect(sx, groundY - h, 140, h);
      ctx.save();
      ctx.beginPath();
      ctx.rect(sx, groundY - h, 140, h);
      ctx.clip();
      ctx.globalAlpha = 0.18;
      ctx.drawImage(cache.stone, sx, groundY - h, 140, h);
      ctx.restore();

      ctx.save();
      ctx.translate(sx - 10, groundY - h - 26);
      for (let i = 0; i < 10; i++) ctx.drawImage(cache.tile, i * 16, 8, 18, 22);
      ctx.restore();
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(sx - 8, groundY - h, 156, 8);

      if (palette === 'alley') {
        ctx.save();
        ctx.translate(sx + 18, groundY - 78);
        const sway = Math.sin(t * 1.7 + x) * 3;
        ctx.transform(1, 0, sway * 0.02, 1, 0, 0);
        ctx.drawImage(cache.cloth, 0, 0, 104, 22);
        ctx.restore();
        ctx.fillStyle = '#4a3424';
        ctx.fillRect(sx + 16, groundY - 56, 108, 8);
      }

      ctx.fillStyle = '#1a140e';
      ctx.fillRect(sx + 18, groundY - 48, 28, 48);
      ctx.fillStyle = '#6a4a30';
      ctx.fillRect(sx + 20, groundY - 46, 24, 2);
      const lit = ((x / 168) | 0) % 2 === 0;
      ctx.fillStyle = lit ? 'rgba(255, 196, 110, 0.62)' : 'rgba(40, 50, 70, 0.9)';
      ctx.fillRect(sx + 64, groundY - h + 30, 24, 20);
      ctx.fillRect(sx + 98, groundY - h + 30, 24, 20);
      ctx.strokeStyle = 'rgba(20,16,12,0.7)';
      ctx.strokeRect(sx + 64, groundY - h + 30, 24, 20);
      ctx.strokeRect(sx + 98, groundY - h + 30, 24, 20);
      if (lit) glow(ctx, sx + 76, groundY - h + 40, 30, 'rgba(255,180,80,ALPHA)', 0.2);

      const sway = Math.sin(t * 1.6 + x * 0.01) * 4;
      lantern(ctx, sx + 22 + sway, groundY - h + 10, 0.9, t);
      glow(ctx, sx + 22 + sway, groundY - h + 8, 36, 'rgba(255,180,80,ALPHA)', 0.16);

      if (palette === 'pier') {
        ctx.drawImage(cache.plank, sx + 140, groundY - 78, 10, 78);
        ctx.strokeStyle = '#c9b48a';
        ctx.beginPath();
        ctx.moveTo(sx + 144, groundY - 70);
        ctx.quadraticCurveTo(sx + 160, groundY - 50 + Math.sin(t + x) * 3, sx + 168, groundY - 40);
        ctx.stroke();
      }
      if (palette === 'temple') {
        ctx.drawImage(cache.stone, sx + 8, groundY - 92, 16, 92);
        ctx.drawImage(cache.stone, sx + 116, groundY - 92, 16, 92);
        ctx.fillStyle = '#7a3a2a';
        ctx.fillRect(sx + 58, groundY - 78, 22, 78);
        ctx.fillStyle = '#d8c27a';
        ctx.fillRect(sx + 86, groundY - h + 8, 8, 22 + Math.sin(t * 3 + x) * 2);
      }
    }
  }

  function ground(ctx, w, groundY, camX, palette, t) {
    ctx.fillStyle = palette === 'pier' ? '#2a3a44' : '#2a3642';
    ctx.fillRect(0, groundY, w, 540 - groundY);
    const tex = palette === 'pier' ? cache.plank : cache.cobble;
    const ox = -((camX | 0) % 128);
    for (let x = ox; x < w; x += 128) ctx.drawImage(tex, x, groundY, 128, 64);
    ctx.fillStyle = 'rgba(180, 210, 230, 0.08)';
    ctx.fillRect(0, groundY, w, 10);

    if (palette === 'pier') {
      const wx = -((camX * 0.4) % 128);
      ctx.globalAlpha = 0.85;
      for (let x = wx; x < w; x += 128) ctx.drawImage(cache.water, x, groundY + 52, 128, 50);
      ctx.globalAlpha = 1;
    }

    for (let i = 0; i < 7; i++) {
      const px = ((i * 150 - camX * 0.95) % (w + 80)) - 20;
      const py = groundY + 18 + (i % 3) * 8;
      ctx.strokeStyle = 'rgba(190,220,235,0.22)';
      ctx.beginPath();
      ctx.ellipse(px, py, 16 + (i % 3) * 4, 4, 0, 0, Math.PI * 2);
      ctx.stroke();
      const ripple = (t * 1.6 + i) % 1;
      ctx.strokeStyle = `rgba(210,230,240,${0.28 * (1 - ripple)})`;
      ctx.beginPath();
      ctx.ellipse(px, py, 6 + ripple * 14, 2 + ripple * 4, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function platform(ctx, p, camX) {
    const x = p.x - camX;
    ctx.drawImage(cache.plank, x, p.y, p.w, 12);
    ctx.fillStyle = 'rgba(180,210,230,0.14)';
    ctx.fillRect(x, p.y + 12, p.w, 3);
  }

  function foliage(ctx, camX, groundY, t, palette) {
    for (let i = 0; i < 8; i++) {
      const x = i * 220 - (camX * 0.9) % 220;
      const sway = Math.sin(t * 2 + i) * 6;
      ctx.strokeStyle = palette === 'temple' ? '#3a2a28' : '#1d3328';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 20, groundY);
      ctx.quadraticCurveTo(x + 20 + sway, groundY - 40, x + 28 + sway, groundY - 70);
      ctx.stroke();
      ctx.fillStyle = palette === 'temple' ? '#4a3830' : '#244434';
      ctx.beginPath();
      ctx.ellipse(x + 30 + sway, groundY - 74, 16, 10, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function foreground(ctx, w, h, camX, t) {
    ctx.fillStyle = 'rgba(6, 8, 12, 0.62)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 78);
    for (let x = 0; x <= w; x += 36) {
      const y = 52 + Math.sin((x + camX * 1.2) * 0.02 + t) * 8;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, 0);
    ctx.fill();
    for (let i = 0; i < 5; i++) {
      const x = ((i * 210 - camX * 1.25) % (w + 120)) - 40;
      const sway = Math.sin(t * 1.8 + i) * 7;
      lantern(ctx, x + sway, 82, 1.2, t);
      glow(ctx, x + sway, 80, 50, 'rgba(255,180,80,ALPHA)', 0.18);
    }
    ctx.fillStyle = 'rgba(4,6,10,0.45)';
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h - 28);
    for (let x = 0; x <= w; x += 50) {
      ctx.lineTo(x, h - 18 - Math.sin(x * 0.04 + camX * 0.01) * 8);
    }
    ctx.lineTo(w, h);
    ctx.fill();
  }

  function drawSprite(ctx, img, x, y, facing, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing * scale, scale);
    ctx.drawImage(img, -img.width / 2, -img.height + 6);
    ctx.restore();
  }

  function hero(ctx, p, t) {
    let img = cache.heroIdle[Math.floor(t * 4) % 4];
    if (p.anim === 'run') img = cache.heroRun[Math.floor(t * 12) % 8];
    else if (p.anim === 'attack') img = cache.heroAtk[Math.min(3, Math.floor((p.attackT || 0) * 4))];
    else if (p.anim === 'dash') img = cache.heroDash;
    else if (p.anim === 'jump' || p.anim === 'fall') img = cache.heroJump;
    if (p.hurtFlash && Math.floor(t * 20) % 2 === 0) ctx.globalAlpha = 0.45;
    drawSprite(ctx, img, p.x, p.y, p.facing, 1.22);
    ctx.globalAlpha = 1;
    glow(ctx, p.x + p.facing * 18, p.y - 62, 34, 'rgba(255,190,90,ALPHA)', 0.28);
    if (p.anim === 'attack') slash(ctx, p);
    if (p.anim === 'dash') {
      ctx.globalAlpha = 0.22;
      drawSprite(ctx, cache.heroDash, p.x - p.facing * 16, p.y, p.facing, 1.22);
      ctx.globalAlpha = 1;
    }
  }

  function frog(ctx, e, t) {
    const img = cache.frog[Math.floor(t * 6 + e.id) % 4];
    drawSprite(ctx, img, e.x, e.y, e.facing, 1.28);
    if (e.telegraph > 0) telegraph(ctx, e.x, e.y - 42, 22);
  }

  function spirit(ctx, e, t) {
    const bob = Math.sin(t * 3 + e.x) * 5;
    drawSprite(ctx, cache.spirit, e.x, e.y - 8 + bob, e.facing, 1.22);
    if (e.telegraph > 0) telegraph(ctx, e.x, e.y - 58, 24);
  }

  function wraith(ctx, e, t) {
    const bob = Math.sin(t * 4 + e.id) * 4;
    drawSprite(ctx, cache.wraith, e.x, e.y + bob, e.facing, 1.22);
    glow(ctx, e.x + e.facing * 12, e.y - 28 + bob, 20, 'rgba(180,120,255,ALPHA)', 0.24);
    if (e.telegraph > 0) telegraph(ctx, e.x, e.y - 62, 24);
  }

  function boss(ctx, b, t) {
    const img = cache.boss[Math.max(0, Math.min(2, b.phase - 1))];
    const shake = b.hurtFlash ? (Math.random() - 0.5) * 3 : 0;
    drawSprite(ctx, img, b.x + shake, b.y, b.facing, 1.28);
    glow(ctx, b.x, b.y - 78, 48, b.phase >= 2 ? 'rgba(120,200,255,ALPHA)' : 'rgba(255,170,70,ALPHA)', 0.34);
    if (b.telegraph > 0) {
      ctx.fillStyle = 'rgba(255, 70, 60, 0.22)';
      ctx.fillRect(b.teleBox.x - (b._cam || 0), b.teleBox.y, b.teleBox.w, b.teleBox.h);
      ctx.strokeStyle = 'rgba(255,90,70,0.7)';
      ctx.strokeRect(b.teleBox.x - (b._cam || 0), b.teleBox.y, b.teleBox.w, b.teleBox.h);
    }
  }

  function telegraph(ctx, x, y, w) {
    ctx.fillStyle = 'rgba(255, 80, 60, 0.8)';
    ctx.fillRect(x - w / 2, y, w, 3);
  }

  function pickup(ctx, p, t) {
    const bob = Math.sin(t * 5 + p.x) * 3;
    lantern(ctx, p.x, p.y - 10 + bob, 0.58, t);
    glow(ctx, p.x, p.y - 14 + bob, 22, 'rgba(255,200,90,ALPHA)', 0.26);
  }

  function projectile(ctx, s) {
    ctx.fillStyle = s.color || '#ffb347';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
    glow(ctx, s.x, s.y, s.r * 3.2, 'rgba(255,180,80,ALPHA)', 0.32);
  }

  function particle(ctx, p) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    if (p.kind === 'spark') {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03);
      ctx.stroke();
    } else if (p.kind === 'debris') {
      ctx.fillStyle = p.color;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.life * 8);
      ctx.fillRect(-p.s, -p.s, p.s * 2, p.s * 1.4);
      ctx.restore();
    } else {
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.s, p.s);
    }
    ctx.globalAlpha = 1;
  }

  function slash(ctx, p) {
    const a = (p.attackT || 0) * Math.PI;
    ctx.save();
    ctx.translate(p.x, p.y - 36);
    ctx.scale(p.facing, 1);
    ctx.strokeStyle = 'rgba(255, 214, 140, 0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(8, 0, 34, -1.1 + a * 0.2, 0.5 + a * 0.15);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 120, 50, 0.45)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(8, 0, 30, -0.9, 0.35);
    ctx.stroke();
    ctx.restore();
  }

  function rain(ctx, drops, camX) {
    ctx.strokeStyle = 'rgba(210, 226, 240, 0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const d of drops) {
      const x = d.x - camX * d.z;
      ctx.moveTo(x, d.y);
      ctx.lineTo(x - 2.2, d.y + d.len);
    }
    ctx.stroke();
  }

  function mist(ctx, w, h, t, camX) {
    ctx.fillStyle = 'rgba(160, 184, 210, 0.06)';
    for (let i = 0; i < 5; i++) {
      const x = ((i * 220 - camX * 0.2 + t * 12) % (w + 160)) - 80;
      ctx.beginPath();
      ctx.ellipse(x, 300 + i * 18, 120, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function lighting(ctx, w, h, lights, darkness) {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = `rgba(16, 22, 38, ${darkness})`;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    for (const L of lights) {
      glow(ctx, L.x, L.y, L.r, L.color || 'rgba(255,186,90,ALPHA)', L.a);
      ctx.fillStyle = 'rgba(255, 190, 100, 0.04)';
      ctx.beginPath();
      ctx.moveTo(L.x, L.y);
      ctx.lineTo(L.x - L.r * 0.35, L.y + L.r * 0.9);
      ctx.lineTo(L.x + L.r * 0.35, L.y + L.r * 0.9);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function reflectWet(ctx, source, groundY, t) {
    if (!cache.reflect) cache.reflect = makeCanvas(960, 540);
    cache.reflect.g.clearRect(0, 0, 960, 540);
    cache.reflect.g.drawImage(source, 0, 0);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, groundY, 960, 540 - groundY);
    ctx.clip();
    ctx.globalAlpha = 0.22;
    for (let y = 0; y < 540 - groundY; y += 3) {
      const srcY = Math.max(0, groundY - y - 2);
      const ox = Math.sin(t * 2.4 + y * 0.18) * 2.4;
      ctx.drawImage(cache.reflect.c, 0, srcY, 960, 3, ox, groundY + y, 960, 3);
    }
    ctx.restore();
    ctx.fillStyle = 'rgba(20, 40, 55, 0.16)';
    ctx.fillRect(0, groundY, 960, 540 - groundY);
  }

  return {
    init, sky, farCity, midBuildings, ground, platform, foliage, foreground,
    hero, frog, spirit, wraith, boss, pickup, projectile, particle,
    rain, mist, lighting, reflectWet, lantern, glow,
  };
})();
