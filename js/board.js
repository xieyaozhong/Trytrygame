'use strict';

const Board = (() => {
  const KEY = 'yuxiang-booth-board';
  const DEMO = [
    { initials: 'C9A', score: 14200, demo: true },
    { initials: 'JET', score: 12880, demo: true },
    { initials: 'SKY', score: 11150, demo: true },
    { initials: 'LAN', score: 9640, demo: true },
    { initials: 'FOX', score: 8320, demo: true },
    { initials: 'RAI', score: 7100, demo: true },
    { initials: 'WIC', score: 5880, demo: true },
  ];

  function cleanInitials(raw) {
    const s = String(raw || '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 3);
    return s || 'AAA';
  }

  function sortRows(rows) {
    return rows
      .slice()
      .sort((a, b) => b.score - a.score || String(a.initials).localeCompare(String(b.initials)))
      .slice(0, 10)
      .map((row, i) => ({
        rank: i + 1,
        initials: cleanInitials(row.initials),
        score: Math.max(0, row.score | 0),
        demo: !!row.demo,
      }));
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return sortRows(DEMO);
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || !parsed.length) return sortRows(DEMO);
      return sortRows(parsed);
    } catch (_) {
      return sortRows(DEMO);
    }
  }

  function save(rows) {
    const next = sortRows(rows);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch (_) { /* ignore */ }
    return next;
  }

  function list() {
    return load();
  }

  function qualifies(score) {
    const rows = load();
    if (rows.length < 10) return true;
    return (score | 0) > rows[rows.length - 1].score;
  }

  function rankFor(score) {
    const s = score | 0;
    const better = load().filter((row) => row.score > s).length;
    return better < 10 ? better + 1 : 0;
  }

  function insert(initials, score) {
    const rows = load().filter((r) => true);
    rows.push({ initials: cleanInitials(initials), score: score | 0, demo: false });
    return save(rows);
  }

  function reset() {
    return save(DEMO);
  }

  return { list, qualifies, rankFor, insert, reset, cleanInitials };
})();
