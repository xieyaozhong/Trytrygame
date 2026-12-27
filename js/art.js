'use strict';

const Art = (() => {
  const PAL = {
    night: '#0b1220',
    fog: '#1a2740',
    roof: '#1c2433',
    roof2: '#273246',
    wall: '#2a3344',
    wallLit: '#3b465c',
    wood: '#4a3424',
    woodLit: '#6a4a30',
    wet: '#1a2430',
    wetLit: '#2c3c4c',
    gold: '#f0b45a',
    flame: '#ffd27a',
    ember: '#ff7a3a',
    paper: '#f3e6c8',
    coat: '#1d3348',
    coatLit: '#2d4d68',
    scarf: '#b43333',
    skin: '#e6c2a4',
    hair: '#1a1410',
    boot: '#2a1c14',
    frog: '#3d7a62',
    frogLit: '#5aa888',
    spirit: '#d9d3c4',
    wraith: '#6a4a88',
    stone: '#6a7068',
    stoneLit: '#8b9186',
    moss: '#3d5a3a',
  };

  function rect(ctx, x, y, w, h, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x | 0, y | 0, w, h);
  }

  function ellipse(ctx, x, y, rx, ry, c) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function shadow(ctx, x, y, w) {
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath();
    ctx.ellipse(x, y, w, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function lantern(ctx, x, y, scale, flicker, t) {
    const s = scale || 1;
    const glow = 0.65 + Math.sin(t * 7 + x) * 0.12 * (flicker || 1);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = '#3a2416';
    ctx.fillRect(-1, -18, 2, 8);
    ctx.fillStyle = '#c9843a';
    ctx.beginPath();
    ctx.moveTo(-8, -10);
    ctx.lineTo(8, -10);
    ctx.lineTo(10, 8);
    ctx.lineTo(-10, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = `rgba(255, 210, 120, ${0.55 + glow * 0.3})`;
    ctx.fillRect(-6, -6, 12, 10);
    ctx.fillStyle = '#7a2a18';
    ctx.fillRect(-3, 8, 6, 3);
    ctx.restore();
    return glow;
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

  function sky(ctx, w, h, camX, t, palette) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    if (palette === 'pier') {
      g.addColorStop(0, '#14243a');
      g.addColorStop(0.55, '#1c3148');
      g.addColorStop(1, '#243848');
    } else if (palette === 'temple') {
      g.addColorStop(0, '#1c1624');
      g.addColorStop(0.5, '#2a2030');
      g.addColorStop(1, '#322830');
    } else {
      g.addColorStop(0, '#142033');
      g.addColorStop(0.5, '#1c2c42');
      g.addColorStop(1, '#243444');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const moonX = w * 0.78 - (camX * 0.02) % 40;
    ctx.fillStyle = 'rgba(236, 226, 196, 0.92)';
    ctx.beginPath();
    ctx.arc(moonX, 78, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = palette === 'temple' ? '#1c1624' : '#142033';
    ctx.beginPath();
    ctx.arc(moonX + 10, 72, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(180, 200, 220, 0.08)';
    for (let i = 0; i < 18; i++) {
      const x = ((i * 97 - camX * 0.05) % (w + 80)) - 40;
      const y = 40 + (i * 37) % 90;
      ctx.fillRect(x, y, 28 + (i % 5) * 8, 8);
    }
  }

  function farCity(ctx, w, h, camX, palette) {
    const base = h * 0.62;
    ctx.fillStyle = palette === 'temple' ? '#2a2230' : '#1c2838';
    for (let i = -2; i < 18; i++) {
      const x = i * 70 - (camX * 0.18) % 70;
      const bh = 50 + ((i * 13) % 40);
      ctx.fillRect(x, base - bh, 58, bh + 40);
      ctx.fillStyle = palette === 'temple' ? '#2a2230' : '#1c2838';
    }
    ctx.fillStyle = palette === 'pier' ? '#243444' : '#243244';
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
  }

  function midBuildings(ctx, camX, groundY, t, palette) {
    const start = Math.floor((camX - 80) / 160) * 160;
    for (let x = start; x < camX + 1100; x += 160) {
      const sx = x - camX;
      const kind = Math.abs(Math.floor(x / 160)) % 3;
      const h = 118 + (kind * 18);
      ctx.fillStyle = palette === 'temple' ? '#3a3236' : '#33445a';
      ctx.fillRect(sx, groundY - h, 132, h);
      ctx.fillStyle = palette === 'temple' ? '#4a3e3c' : '#42566e';
      ctx.beginPath();
      ctx.moveTo(sx - 8, groundY - h);
      ctx.lineTo(sx + 66, groundY - h - 28);
      ctx.lineTo(sx + 140, groundY - h);
      ctx.fill();
      ctx.fillStyle = '#1a140e';
      ctx.fillRect(sx + 18, groundY - 46, 28, 46);
      const lit = ((x / 160) | 0) % 2 === 0;
      ctx.fillStyle = lit ? 'rgba(255, 196, 110, 0.55)' : 'rgba(40, 50, 70, 0.9)';
      ctx.fillRect(sx + 62, groundY - h + 28, 22, 18);
      ctx.fillRect(sx + 94, groundY - h + 28, 22, 18);
      if (lit) {
        glow(ctx, sx + 73, groundY - h + 36, 28, 'rgba(255,180,80,ALPHA)', 0.18);
      }
      const sway = Math.sin(t * 1.6 + x * 0.01) * 4;
      lantern(ctx, sx + 20 + sway, groundY - h + 8, 0.85, 1, t);
      if (palette === 'pier') {
        ctx.fillStyle = '#2a3340';
        ctx.fillRect(sx + 140, groundY - 70, 8, 70);
      }
      if (palette === 'temple' && kind === 1) {
        ctx.fillStyle = '#5a3030';
        ctx.fillRect(sx + 48, groundY - h - 8, 36, 10);
        ctx.fillStyle = '#7a3a2a';
        ctx.fillRect(sx + 54, groundY - 70, 24, 70);
      }
    }
  }

  function ground(ctx, w, groundY, camX, palette) {
    ctx.fillStyle = palette === 'pier' ? '#2a3a44' : '#2a3642';
    ctx.fillRect(0, groundY, w, 540 - groundY);
    ctx.fillStyle = palette === 'pier' ? '#3a4c56' : '#3a4a56';
    for (let x = -((camX | 0) % 28); x < w; x += 28) {
      ctx.fillRect(x, groundY, 26, 8);
    }
    ctx.fillStyle = 'rgba(180, 210, 230, 0.08)';
    ctx.fillRect(0, groundY + 10, w, 18);
    if (palette === 'pier') {
      ctx.fillStyle = 'rgba(40, 80, 100, 0.35)';
      ctx.fillRect(0, groundY + 48, w, 80);
    }
  }

  function platform(ctx, p, camX) {
    const x = p.x - camX;
    ctx.fillStyle = '#3a2a1c';
    ctx.fillRect(x, p.y, p.w, 12);
    ctx.fillStyle = '#5a4330';
    ctx.fillRect(x, p.y, p.w, 4);
    ctx.fillStyle = 'rgba(180,210,230,0.12)';
    ctx.fillRect(x, p.y + 12, p.w, 3);
  }

  function foliage(ctx, camX, groundY, t) {
    for (let i = 0; i < 8; i++) {
      const x = i * 220 - (camX * 0.9) % 220;
      const sway = Math.sin(t * 2 + i) * 6;
      ctx.strokeStyle = '#1d3328';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 20, groundY);
      ctx.quadraticCurveTo(x + 20 + sway, groundY - 40, x + 28 + sway, groundY - 70);
      ctx.stroke();
      ctx.fillStyle = '#244434';
      ctx.beginPath();
      ctx.ellipse(x + 30 + sway, groundY - 74, 16, 10, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function foreground(ctx, w, h, camX, t) {
    ctx.fillStyle = 'rgba(6, 8, 12, 0.55)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 70);
    for (let x = 0; x <= w; x += 40) {
      const y = 48 + Math.sin((x + camX * 1.2) * 0.02 + t) * 8;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, 0);
    ctx.fill();

    for (let i = 0; i < 5; i++) {
      const x = ((i * 210 - camX * 1.25) % (w + 120)) - 40;
      const sway = Math.sin(t * 1.8 + i) * 7;
      lantern(ctx, x + sway, 78, 1.15, 1.2, t);
      glow(ctx, x + sway, 78, 46, 'rgba(255,180,80,ALPHA)', 0.16);
    }
  }

  function hero(ctx, p, t) {
    const x = p.x;
    const y = p.y;
    const f = p.facing;
    const run = p.anim === 'run';
    const atk = p.anim === 'attack';
    const dash = p.anim === 'dash';
    const hurt = p.invuln > 0 && p.hurtFlash;
    const bob = p.onGround ? Math.sin(t * (run ? 14 : 4)) * (run ? 2 : 1) : 0;
    const leg = run ? Math.sin(t * 14) * 6 : 0;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(f * 1.45, 1.45);
    if (hurt && Math.floor(t * 20) % 2 === 0) ctx.globalAlpha = 0.45;
    shadow(ctx, 0, 2, dash ? 16 : 13);

    rect(ctx, -7, -18 + Math.max(0, leg), 6, 18 - Math.max(0, leg), PAL.boot);
    rect(ctx, 2, -18 + Math.max(0, -leg), 6, 18 - Math.max(0, -leg), PAL.boot);
    rect(ctx, -10, -40, 20, 24, PAL.coat);
    rect(ctx, -8, -38, 16, 8, PAL.coatLit);
    rect(ctx, -12, -36, 5, 16, PAL.coat);
    rect(ctx, 8, -36, 6, 14, PAL.coatLit);
    rect(ctx, -11, -28, 22, 5, PAL.scarf);
    rect(ctx, 8, -26, 10, 4, PAL.scarf);
    rect(ctx, -7, -54, 14, 14, PAL.skin);
    rect(ctx, -8, -58, 16, 8, PAL.hair);
    rect(ctx, -9, -54, 4, 8, PAL.hair);
    rect(ctx, -3, -49, 2, 2, '#1a1410');
    rect(ctx, 3, -49, 2, 2, '#1a1410');
    rect(ctx, -2, -44, 5, 1, '#b07a68');

    const staffX = atk ? 16 + p.attackT * 10 : 12;
    const staffY = atk ? -46 - Math.sin(p.attackT * Math.PI) * 10 : -50;
    ctx.strokeStyle = '#6a4a30';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(8, -30);
    ctx.lineTo(staffX, staffY);
    ctx.stroke();
    lantern(ctx, staffX + 2, staffY + 10, 0.7, 1.3, t);
    glow(ctx, staffX + 2, staffY + 6, 28, 'rgba(255,190,90,ALPHA)', 0.28);

    if (atk) {
      ctx.strokeStyle = 'rgba(255, 220, 150, 0.75)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(10, -34, 26, -0.9, 0.6);
      ctx.stroke();
    }
    if (dash) {
      ctx.fillStyle = 'rgba(180, 220, 255, 0.18)';
      ctx.fillRect(-22, -50, 16, 48);
    }
    ctx.restore();
  }

  function frog(ctx, e, t) {
    const hop = Math.abs(Math.sin(t * 8 + e.x)) * (e.state === 'hop' ? 10 : 3);
    ctx.save();
    ctx.translate(e.x, e.y - hop);
    ctx.scale(e.facing * 1.4, 1.4);
    shadow(ctx, 0, hop + 2, 12);
    ellipse(ctx, 0, -10, 13, 9, PAL.frog);
    ellipse(ctx, 0, -12, 10, 6, PAL.frogLit);
    ellipse(ctx, -6, -18, 4, 4, PAL.frogLit);
    ellipse(ctx, 6, -18, 4, 4, PAL.frogLit);
    rect(ctx, -7, -19, 2, 2, '#102018');
    rect(ctx, 5, -19, 2, 2, '#102018');
    if (e.telegraph > 0) {
      ctx.fillStyle = 'rgba(255, 80, 60, 0.7)';
      ctx.fillRect(-8, -28, 16, 3);
    }
    ctx.restore();
  }

  function spirit(ctx, e, t) {
    const bob = Math.sin(t * 3 + e.x) * 5;
    ctx.save();
    ctx.translate(e.x, e.y - 18 + bob);
    ctx.scale(e.facing * 1.4, 1.4);
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = PAL.spirit;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(12, 10);
    ctx.lineTo(4, 6);
    ctx.lineTo(0, 14);
    ctx.lineTo(-4, 6);
    ctx.lineTo(-12, 10);
    ctx.closePath();
    ctx.fill();
    rect(ctx, -3, -6, 2, 2, '#3a3040');
    rect(ctx, 2, -6, 2, 2, '#3a3040');
    if (e.telegraph > 0) {
      ctx.strokeStyle = 'rgba(255,90,70,0.8)';
      ctx.strokeRect(-14, -18, 28, 34);
    }
    ctx.restore();
  }

  function wraith(ctx, e, t) {
    const bob = Math.sin(t * 4 + e.id) * 4;
    ctx.save();
    ctx.translate(e.x, e.y - 8 + bob);
    ctx.scale(e.facing * 1.4, 1.4);
    shadow(ctx, 0, 10, 11);
    ellipse(ctx, 0, -16, 11, 16, PAL.wraith);
    ellipse(ctx, 0, -28, 8, 8, '#8a68a8');
    rect(ctx, -3, -30, 2, 2, '#f0d8ff');
    rect(ctx, 2, -30, 2, 2, '#f0d8ff');
    lantern(ctx, 10, -18, 0.45, 1.4, t);
    glow(ctx, 10, -22, 18, 'rgba(180,120,255,ALPHA)', 0.22);
    if (e.telegraph > 0) {
      ctx.fillStyle = 'rgba(255,80,70,0.75)';
      ctx.fillRect(-10, -42, 20, 3);
    }
    ctx.restore();
  }

  function boss(ctx, b, t) {
    const shake = b.hurtFlash ? (Math.random() - 0.5) * 3 : 0;
    ctx.save();
    ctx.translate(b.x + shake, b.y);
    ctx.scale(b.facing * 1.25, 1.25);
    shadow(ctx, 0, 4, 46);
    rect(ctx, -28, -18, 18, 18, PAL.stone);
    rect(ctx, 10, -18, 18, 18, PAL.stone);
    rect(ctx, -36, -78, 72, 62, PAL.stone);
    rect(ctx, -30, -72, 60, 18, PAL.stoneLit);
    rect(ctx, -40, -96, 80, 22, PAL.stone);
    rect(ctx, -22, -90, 44, 10, PAL.moss);
    ctx.fillStyle = b.phase >= 2 ? '#6ad0ff' : PAL.flame;
    ctx.beginPath();
    ctx.arc(0, -52, 12 + Math.sin(t * 8) * 2, 0, Math.PI * 2);
    ctx.fill();
    glow(ctx, 0, -52, 40, b.phase >= 2 ? 'rgba(120,200,255,ALPHA)' : 'rgba(255,170,70,ALPHA)', 0.35);
    rect(ctx, -18, -64, 8, 6, '#1a1814');
    rect(ctx, 10, -64, 8, 6, '#1a1814');
    if (b.armL > 0) {
      rect(ctx, -58, -70, 24, 14, PAL.stoneLit);
      rect(ctx, -70, -62, 16, 28, PAL.stone);
    }
    if (b.armR > 0) {
      rect(ctx, 34, -70, 24, 14, PAL.stoneLit);
      rect(ctx, 54, -62, 16, 28, PAL.stone);
    }
    if (b.telegraph > 0) {
      ctx.fillStyle = 'rgba(255, 70, 60, 0.28)';
      ctx.fillRect(b.teleBox.x - b.x, b.teleBox.y - b.y, b.teleBox.w, b.teleBox.h);
    }
    ctx.restore();
  }

  function pickup(ctx, p, t) {
    const bob = Math.sin(t * 5 + p.x) * 3;
    lantern(ctx, p.x, p.y - 8 + bob, 0.55, 1.5, t);
    glow(ctx, p.x, p.y - 12 + bob, 20, 'rgba(255,200,90,ALPHA)', 0.25);
  }

  function projectile(ctx, s) {
    ctx.fillStyle = s.color || '#ffb347';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
    glow(ctx, s.x, s.y, s.r * 3, 'rgba(255,180,80,ALPHA)', 0.3);
  }

  function particle(ctx, p) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, p.s, p.s);
    ctx.globalAlpha = 1;
  }

  function rain(ctx, drops, camX, lights) {
    ctx.strokeStyle = 'rgba(210, 226, 240, 0.42)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const d of drops) {
      const x = d.x - camX * d.z;
      ctx.moveTo(x, d.y);
      ctx.lineTo(x - 2, d.y + d.len);
    }
    ctx.stroke();
    ctx.fillStyle = 'rgba(220, 230, 240, 0.18)';
    for (const L of lights) {
      ctx.beginPath();
      ctx.arc(L.x, L.y + 18, 10, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function lighting(ctx, w, h, lights, darkness) {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = `rgba(18, 24, 40, ${darkness})`;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    for (const L of lights) {
      glow(ctx, L.x, L.y, L.r, L.color || 'rgba(255,186,90,ALPHA)', L.a);
    }
    ctx.restore();
  }

  function wetMirror(ctx, entities, groundY) {
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.translate(0, groundY * 2);
    ctx.scale(1, -1);
    for (const e of entities) {
      ctx.fillStyle = e.color || '#f0b45a';
      ctx.fillRect(e.x - 6, e.y - 40, 12, 36);
    }
    ctx.restore();
  }

  return {
    PAL,
    sky,
    farCity,
    midBuildings,
    ground,
    platform,
    foliage,
    foreground,
    hero,
    frog,
    spirit,
    wraith,
    boss,
    pickup,
    projectile,
    particle,
    rain,
    lighting,
    lantern,
    glow,
    wetMirror,
    shadow,
  };
})();
