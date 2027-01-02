'use strict';

const I18n = (() => {
  const KEY = 'yuxiang-lang';
  const STR = {
    zh: {
      'doc.title': '雨巷守燈',
      'doc.desc': '雨巷守燈：雨夜提燈、穿過巷弄與碼頭，在古廟迎戰吞燈石獸。另有攤位限時挑戰。',
      'canvas.label': '雨巷守燈遊戲畫面',
      'lang.zh': '繁中',
      'lang.en': 'EN',
      'lang.switch': '語言',
      'title.eyebrow': '雨夜・提燈・守火',
      'title.name': '雨巷守燈',
      'title.seal': '紙燈',
      'title.lead': '巷裡的燈一盞盞熄了。提起最後一盞紙燈，走過雨、走過影，把火帶回古廟。攤位訪客也可直接進入九十秒限時挑戰。',
      'title.story': '開始守夜',
      'title.booth': '攤位限時挑戰',
      'title.board': '排行榜',
      'title.fine': '手機可使用畫面下方的觸控按鈕。音樂與音效會在第一次操作後響起。',
      'ctrl.move': '移動',
      'ctrl.jump': '跳躍',
      'ctrl.attack': '揮燈',
      'ctrl.dash': '衝刺',
      'ctrl.special': '燈焰',
      'ctrl.pause': '暫停',
      'hud.hp': '生命',
      'hud.stamina': '體力',
      'hud.special': '燈焰',
      'hud.bgm': '樂',
      'hud.mute': '音',
      'hud.muted': '靜',
      'hud.pause': '停',
      'hud.score': '得分',
      'hud.time': '時間',
      'hud.combo': '連擊',
      'hud.wave': '波次',
      'hud.mult': '倍率',
      'boss.name': '吞燈石獸',
      'boss.p1': '第一相',
      'boss.p2': '第二相',
      'boss.p3': '第三相',
      'stage.0': '雨巷夜市',
      'stage.1': '河岸碼頭',
      'stage.2': '古廟石階',
      'stage.booth': '攤位挑戰',
      'hint.0': '紅光亮起就跳開。揮燈擊退跳蛙與紙影。',
      'hint.1': '燈魅會丟冷火。衝刺可穿過撲擊。',
      'hint.2': '看準紅光再閃。燈焰能打斷石獸吐息。',
      'hint.booth': '九十秒內清波。連擊提高倍率，燈焰爆發可一次掃場得分。',
      'hint.boss.armL': '左臂碎了。石獸開始吐出冷火。',
      'hint.boss.armR': '雙臂皆斷。小心地面的震波。',
      'exit.open': '往前走，巷口已開',
      'pause.title': '夜雨暫歇',
      'pause.copy': '燈還亮著。要繼續走，還是從頭再守一夜？',
      'pause.copy.booth': '計時暫停。要繼續挑戰，還是立刻重開一局？',
      'pause.resume': '繼續',
      'pause.restart': '重新開始',
      'pause.titleback': '回標題',
      'end.win.eyebrow': '燈火未滅',
      'end.win.title': '古廟重明',
      'end.win.copy': '石獸散了，雨也小了。巷口的燈，一盞一盞亮回來。',
      'end.lose.eyebrow': '雨還在下',
      'end.lose.title': '燈芯已盡',
      'end.lose.copy': '紙燈滅了。雨巷還在等下一個守夜的人。',
      'end.replay': '再守一夜',
      'end.stats': '擊退 {kills}　得分 {score}　時間 {time} 秒',
      'booth.win.eyebrow': '挑戰結束',
      'booth.win.title': '燈火仍旺',
      'booth.win.copy': '九十秒守住了。把名字留在攤位榜上，再來一局。',
      'booth.lose.eyebrow': '燈芯晃了一下',
      'booth.lose.title': '挑戰中斷',
      'booth.lose.copy': '紙燈滅了，但分數還在。留下縮寫，立刻再挑戰。',
      'booth.stats': '得分 {score}　擊退 {kills}　最高連擊 {combo}　燈焰爆發 {bursts}',
      'booth.again': '再玩一次',
      'booth.rank': '本局名次',
      'booth.unranked': '未進前十',
      'booth.initials': '輸入三字縮寫',
      'booth.save': '登錄分數',
      'booth.skip': '略過',
      'board.title': '攤位排行榜',
      'board.copy': '本機前十名。示範分數可被真實挑戰超越。',
      'board.rank': '名次',
      'board.name': '縮寫',
      'board.score': '得分',
      'board.demo': '示範',
      'board.empty': '尚無紀錄',
      'board.reset': '重設排行榜',
      'board.reset.confirm': '確定重設排行榜？示範分數會一併恢復。',
      'board.close': '關閉',
      'attract.eyebrow': '攤位展示',
      'attract.title': '點擊開始挑戰',
      'attract.copy': '九十秒限時守燈。點一下畫面，立刻上場。',
      'attract.play': '開始挑戰',
      'attract.story': '故事模式',
      'touch.left': '向左',
      'touch.right': '向右',
      'touch.special': '燈焰',
      'touch.dash': '衝刺',
      'touch.jump': '跳躍',
      'touch.attack': '揮燈',
      'touch.special.short': '焰',
      'touch.dash.short': '衝',
      'touch.jump.short': '跳',
      'touch.attack.short': '擊',
      'wave.banner': '第 {n} 波',
      'burst.banner': '燈焰爆發 +{n}',
    },
    en: {
      'doc.title': 'Lantern Alley',
      'doc.desc': 'Lantern Alley: carry the last paper lantern through rain, piers, and a temple beast. Includes a 90-second booth challenge.',
      'canvas.label': 'Lantern Alley game canvas',
      'lang.zh': '繁中',
      'lang.en': 'EN',
      'lang.switch': 'Language',
      'title.eyebrow': 'RAIN · LANTERN · KEEP THE FIRE',
      'title.name': 'Lantern Alley',
      'title.seal': 'PAPER LIGHT',
      'title.lead': 'The alley lamps are going out one by one. Lift the last paper lantern, walk through rain and shadow, and bring the fire home. Booth visitors can jump straight into a 90-second challenge.',
      'title.story': 'Story Mode',
      'title.booth': 'Booth Challenge',
      'title.board': 'Leaderboard',
      'title.fine': 'On phones, use the on-screen buttons. Music and sound start after the first tap or key press.',
      'ctrl.move': 'Move',
      'ctrl.jump': 'Jump',
      'ctrl.attack': 'Swing',
      'ctrl.dash': 'Dash',
      'ctrl.special': 'Burst',
      'ctrl.pause': 'Pause',
      'hud.hp': 'HP',
      'hud.stamina': 'STA',
      'hud.special': 'FIRE',
      'hud.bgm': 'BGM',
      'hud.mute': 'SFX',
      'hud.muted': 'OFF',
      'hud.pause': 'II',
      'hud.score': 'SCORE',
      'hud.time': 'TIME',
      'hud.combo': 'COMBO',
      'hud.wave': 'WAVE',
      'hud.mult': 'MULT',
      'boss.name': 'Lamp-Eater Beast',
      'boss.p1': 'Phase I',
      'boss.p2': 'Phase II',
      'boss.p3': 'Phase III',
      'stage.0': 'Rain Market Alley',
      'stage.1': 'River Pier',
      'stage.2': 'Temple Steps',
      'stage.booth': 'Booth Challenge',
      'hint.0': 'Jump when the red flash appears. Swing the lantern to drive back frogs and paper shades.',
      'hint.1': 'Wraiths throw cold fire. Dash through a lunge.',
      'hint.2': 'Dodge on the red flash. A lantern burst can interrupt the beast\'s breath.',
      'hint.booth': 'Clear waves for 90 seconds. Combos raise the multiplier. A charged lantern burst scores a full sweep.',
      'hint.boss.armL': 'The left arm is broken. The beast starts spitting cold fire.',
      'hint.boss.armR': 'Both arms are gone. Watch the ground shockwaves.',
      'exit.open': 'Walk on. The alley mouth is open.',
      'pause.title': 'Rain Pause',
      'pause.copy': 'The lantern is still lit. Continue, or start the night again?',
      'pause.copy.booth': 'The clock is paused. Continue the run, or restart immediately?',
      'pause.resume': 'Resume',
      'pause.restart': 'Restart',
      'pause.titleback': 'Title',
      'end.win.eyebrow': 'THE FIRE HELD',
      'end.win.title': 'Temple Relit',
      'end.win.copy': 'The beast is gone and the rain has eased. The alley lamps return, one by one.',
      'end.lose.eyebrow': 'THE RAIN CONTINUES',
      'end.lose.title': 'Wick Spent',
      'end.lose.copy': 'The paper lantern went out. The alley still waits for the next night watch.',
      'end.replay': 'Watch Again',
      'end.stats': 'Defeated {kills}   Score {score}   Time {time}s',
      'booth.win.eyebrow': 'RUN COMPLETE',
      'booth.win.title': 'Flame Still High',
      'booth.win.copy': 'You held the alley for 90 seconds. Leave your initials, then play again.',
      'booth.lose.eyebrow': 'THE WICK FLICKERED',
      'booth.lose.title': 'Run Cut Short',
      'booth.lose.copy': 'The lantern went out, but the score still counts. Enter initials and retry.',
      'booth.stats': 'Score {score}   Defeated {kills}   Best combo {combo}   Bursts {bursts}',
      'booth.again': 'Play Again',
      'booth.rank': 'This run',
      'booth.unranked': 'Outside top 10',
      'booth.initials': 'Enter 3 initials',
      'booth.save': 'Save Score',
      'booth.skip': 'Skip',
      'board.title': 'Booth Leaderboard',
      'board.copy': 'Local top 10. Demo scores are placeholders you can beat.',
      'board.rank': 'Rank',
      'board.name': 'Initials',
      'board.score': 'Score',
      'board.demo': 'DEMO',
      'board.empty': 'No scores yet',
      'board.reset': 'Reset Board',
      'board.reset.confirm': 'Reset the leaderboard? Demo scores will be restored.',
      'board.close': 'Close',
      'attract.eyebrow': 'BOOTH ATTRACT',
      'attract.title': 'Tap to Play',
      'attract.copy': 'A 90-second lantern run. Tap the screen to take the controls.',
      'attract.play': 'Start Challenge',
      'attract.story': 'Story Mode',
      'touch.left': 'Left',
      'touch.right': 'Right',
      'touch.special': 'Burst',
      'touch.dash': 'Dash',
      'touch.jump': 'Jump',
      'touch.attack': 'Swing',
      'touch.special.short': 'FIR',
      'touch.dash.short': 'DSH',
      'touch.jump.short': 'JMP',
      'touch.attack.short': 'HIT',
      'wave.banner': 'WAVE {n}',
      'burst.banner': 'LANTERN BURST +{n}',
    },
  };

  let lang = 'zh';

  function detect() {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved === 'en' || saved === 'zh') return saved;
    } catch (_) { /* private mode */ }
    const nav = (navigator.language || '').toLowerCase();
    if (nav.startsWith('en')) return 'en';
    return 'zh';
  }

  function t(key, vars) {
    const table = STR[lang] || STR.zh;
    let out = table[key] || STR.zh[key] || key;
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        out = out.replaceAll(`{${k}}`, String(v));
      }
    }
    return out;
  }

  function applyDom() {
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-Hant';
    document.title = t('doc.title');
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', t('doc.desc'));
    const canvas = document.getElementById('game');
    if (canvas) canvas.setAttribute('aria-label', t('canvas.label'));
    for (const el of document.querySelectorAll('[data-i18n]')) {
      el.textContent = t(el.getAttribute('data-i18n'));
    }
    for (const el of document.querySelectorAll('[data-i18n-aria]')) {
      el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
    }
    for (const btn of document.querySelectorAll('[data-lang]')) {
      const on = btn.getAttribute('data-lang') === lang;
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.classList.toggle('on', on);
    }
  }

  function set(next) {
    lang = next === 'en' ? 'en' : 'zh';
    try { localStorage.setItem(KEY, lang); } catch (_) { /* ignore */ }
    applyDom();
    return lang;
  }

  function init() {
    lang = detect();
    applyDom();
    return lang;
  }

  return {
    t, set, init, applyDom,
    get lang() { return lang; },
  };
})();
