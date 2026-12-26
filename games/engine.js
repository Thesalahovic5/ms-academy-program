/* engine.js — game generation for MS Academy Games.
   Pure logic, no DOM. Loaded by the page and by node tests. */
(function () {
  'use strict';

  function mulberry32(a) {
    a = a | 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffle(arr, rnd) {
    var a = arr.slice(), i, j, t;
    for (i = a.length - 1; i > 0; i--) {
      j = Math.floor(rnd() * (i + 1));
      t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function take(arr, n, rnd) {
    return shuffle(arr, rnd).slice(0, Math.max(0, n));
  }

  function norm(s) { return String(s == null ? '' : s).toLowerCase().replace(/\s+/g, ' ').trim(); }

  /* ---------- pools ---------- */

  function unitsOf(data, picks) {
    if (!picks || !picks.length) return data.units.map(function (u, i) { return { u: u, i: i }; });
    var set = {};
    picks.forEach(function (p) { set[p] = 1; });
    var out = [];
    data.units.forEach(function (u, i) { if (set[i]) out.push({ u: u, i: i }); });
    return out.length ? out : data.units.map(function (u, i) { return { u: u, i: i }; });
  }

  function wordsOf(data, picks) {
    var out = [];
    unitsOf(data, picks).forEach(function (x) {
      (x.u.w || []).forEach(function (w) {
        out.push({ w: w[0], ar: w[1], pos: w[2] || '', cat: w[3] || '', unit: x.i });
      });
    });
    return out;
  }

  function questionsOf(data, picks) {
    var out = [];
    unitsOf(data, picks).forEach(function (x) {
      (x.u.q || []).forEach(function (q) {
        out.push({ q: q[0], o: q[1], c: q[2], unit: x.i });
      });
    });
    return out;
  }

  /* meanings that are not the same text as `avoid` */
  function distractors(pool, correct, n, rnd, avoidUnit) {
    var seen = {}, out = [];
    seen[norm(correct)] = 1;
    var same = [], other = [];
    pool.forEach(function (p) {
      var k = norm(p.ar);
      if (seen[k]) return;
      if (p.unit === avoidUnit) same.push(p); else other.push(p);
    });
    var order = shuffle(same, rnd).concat(shuffle(other, rnd));
    for (var i = 0; i < order.length && out.length < n; i++) {
      var k = norm(order[i].ar);
      if (seen[k]) continue;
      seen[k] = 1;
      out.push(order[i].ar);
    }
    return out;
  }

  function buildQuizWords(pool, count, rnd, kids) {
    var src = pool.filter(function (p) { return p.w && p.ar; });
    var chosen = take(src, count, rnd);
    var items = [];
    chosen.forEach(function (p) {
      var wrong = distractors(src, p.ar, kids ? 2 : 3, rnd, p.unit);
      if (wrong.length < 2) return;
      var opts = shuffle([p.ar].concat(wrong), rnd);
      items.push({ prompt: p.w, sub: kids ? '' : p.pos, options: opts, answer: opts.indexOf(p.ar) });
    });
    return items;
  }

  function buildQuizQuestions(pool, count, rnd) {
    var src = pool.filter(function (q) { return q.q && q.o && q.o.length >= 3; });
    var chosen = take(src, count, rnd);
    var items = [];
    chosen.forEach(function (q) {
      var opts = q.o.slice();
      var ans = q.o[q.c];
      var shuffled = shuffle(opts.map(function (o, i) { return { o: o, i: i }; }), rnd);
      var answer = 0;
      var list = shuffled.map(function (x, i) { if (x.i === q.c) answer = i; return x.o; });
      items.push({ prompt: q.q, sub: '', options: list, answer: answer, plain: true });
    });
    return items;
  }

  function buildTrueFalse(pool, count, rnd) {
    var src = pool.filter(function (p) { return p.w && p.ar; });
    var chosen = take(src, count, rnd);
    var items = [];
    chosen.forEach(function (p) {
      var makeTrue = rnd() < 0.5;
      var shown = p.ar;
      if (!makeTrue) {
        var wrong = distractors(src, p.ar, 1, rnd, p.unit);
        if (!wrong.length) makeTrue = true;
        else shown = wrong[0];
      }
      items.push({ word: p.w, meaning: shown, ok: makeTrue });
    });
    return items;
  }

  function buildMatch(pool, rounds, rnd) {
    var src = pool.filter(function (p) { return p.w && p.ar && p.w.length <= 30; });
    var chosen = take(src, rounds * 4, rnd);
    var out = [], i;
    for (i = 0; i + 4 <= chosen.length; i += 4) {
      out.push(chosen.slice(i, i + 4).map(function (p) { return { en: p.w, ar: p.ar }; }));
    }
    return out;
  }

  function buildAnagram(pool, count, rnd, kids) {
    var src = pool.filter(function (p) {
      if (!p.ar) return false;
      return kids ? /^[A-Za-z]{2,6}$/.test(p.w) : /^[A-Za-z]{3,11}$/.test(p.w);
    });
    var chosen = take(src, count, rnd);
    var items = [];
    chosen.forEach(function (p) {
      var target = p.w.toLowerCase();
      var letters = target.split('');
      var mixed = shuffle(letters, rnd).join('');
      var guard = 0;
      while (mixed === target && guard++ < 12) mixed = shuffle(letters, rnd).join('');
      items.push({ word: p.w, letters: mixed.split(''), hint: p.ar });
    });
    return items;
  }

  function buildWheel(pool, count, rnd) {
    var src = pool.filter(function (p) { return p.w && p.ar && p.w.length <= 26; });
    return take(src, count, rnd).map(function (p) { return { word: p.w, meaning: p.ar }; });
  }

  function buildSort(pool, count, rnd, cats) {
    if (cats && cats.length) {
      var present = cats.filter(function (c) {
        return pool.some(function (p) { return p.cat === c.key && p.w && p.ar; });
      });
      var chosen = take(present, 3, rnd);
      if (chosen.length < 2) chosen = present;
      var keys = {};
      chosen.forEach(function (c) { keys[c.key] = 1; });
      var pool2 = pool.filter(function (p) { return keys[p.cat] && p.w && p.ar; });
      var used2 = {}, picked2 = [], guard2 = 0, j = 0;
      while (picked2.length < count && guard2++ < count * 12) {
        var ck = chosen[j % chosen.length].key;
        var bag2 = pool2.filter(function (p) { return p.cat === ck && !used2[p.w + '|' + p.ar]; });
        if (bag2.length) {
          var q = bag2[Math.floor(rnd() * bag2.length)];
          used2[q.w + '|' + q.ar] = 1;
          picked2.push({ word: q.w, meaning: q.ar, pos: ck });
        }
        j++;
      }
      return {
        buckets: chosen.map(function (c) { return { key: c.key, ar: c.ar, en: c.en }; }),
        items: shuffle(picked2, rnd)
      };
    }
    var buckets = [
      { key: 'n', ar: 'اسم', en: 'noun' },
      { key: 'v', ar: 'فعل', en: 'verb' },
      { key: 'adj', ar: 'صفة', en: 'adjective' }
    ];
    var src = pool.filter(function (p) {
      return (p.pos === 'n' || p.pos === 'v' || p.pos === 'adj') && p.w && p.ar;
    });
    // keep the buckets balanced enough to be playable
    var by = { n: [], v: [], adj: [] };
    src.forEach(function (p) { by[p.pos].push(p); });
    var used = {}, picked = [];
    var order = ['n', 'v', 'adj'];
    var i = 0;
    while (picked.length < count && i < count * 12) {
      var k = order[i % 3];
      var bag = by[k].filter(function (p) { return !used[p.w + '|' + p.ar]; });
      if (bag.length) {
        var p = bag[Math.floor(rnd() * bag.length)];
        used[p.w + '|' + p.ar] = 1;
        picked.push({ word: p.w, meaning: p.ar, pos: k });
      }
      i++;
    }
    picked = shuffle(picked, rnd);
    return { buckets: buckets, items: picked };
  }

  /* ---------- crossword ---------- */
  function cwClean(w) {
    return String(w == null ? '' : w).toUpperCase().replace(/[^A-Z]/g, '');
  }

  function cwCells(placed) {
    var cells = {};
    placed.forEach(function (p) {
      for (var i = 0; i < p.word.length; i++) {
        var r = p.dir === 'H' ? p.row : p.row + i;
        var c = p.dir === 'H' ? p.col + i : p.col;
        cells[r + ',' + c] = p.word.charAt(i);
      }
    });
    return cells;
  }

  function cwFits(cells, word, row, col, dir) {
    var dr = dir === 'V' ? 1 : 0, dc = dir === 'H' ? 1 : 0;
    if (cells[(row - dr) + ',' + (col - dc)]) return false;
    if (cells[(row + dr * word.length) + ',' + (col + dc * word.length)]) return false;
    var cross = 0;
    for (var i = 0; i < word.length; i++) {
      var r = row + dr * i, c = col + dc * i, ch = word.charAt(i);
      var cur = cells[r + ',' + c];
      if (cur) {
        if (cur !== ch) return false;
        cross++;
      } else if (dir === 'H') {
        if (cells[(r - 1) + ',' + c] || cells[(r + 1) + ',' + c]) return false;
      } else {
        if (cells[r + ',' + (c - 1)] || cells[r + ',' + (c + 1)]) return false;
      }
    }
    return cross > 0;
  }

  function cwSpot(placed, word, rnd) {
    var cells = cwCells(placed), opts = [];
    placed.forEach(function (p) {
      for (var pi = 0; pi < p.word.length; pi++) {
        for (var wi = 0; wi < word.length; wi++) {
          if (word.charAt(wi) !== p.word.charAt(pi)) continue;
          var dir = p.dir === 'H' ? 'V' : 'H';
          var row = dir === 'V' ? p.row - wi : p.row + pi;
          var col = dir === 'V' ? p.col + pi : p.col - wi;
          opts.push({ row: row, col: col, dir: dir });
        }
      }
    });
    opts = shuffle(opts, rnd);
    for (var i = 0; i < opts.length; i++) {
      if (cwFits(cells, word, opts[i].row, opts[i].col, opts[i].dir)) return opts[i];
    }
    return null;
  }

  function buildCrossword(pool, count, rnd) {
    var seen = {}, cand = [];
    pool.forEach(function (p) {
      var w = cwClean(p.w);
      if (w.length < 3 || w.length > 9 || !p.ar) return;
      if (seen[w]) return;
      seen[w] = 1;
      cand.push({ word: w, clue: p.ar, display: p.w });
    });
    if (cand.length < 4) return null;

    var best = null;
    var targets = [count, count - 1, count - 2, 4];
    for (var ti = 0; ti < targets.length; ti++) {
      var want = targets[ti];
      if (want < 4) break;
      best = null;
      for (var attempt = 0; attempt < 40; attempt++) {
        var shuf = shuffle(cand, rnd).sort(function (a, b) { return b.word.length - a.word.length; });
        var order = [shuf[0]].concat(shuffle(shuf.slice(1), rnd));
        var placed = [{ word: order[0].word, clue: order[0].clue, display: order[0].display, row: 0, col: 0, dir: 'H' }];
        for (var i = 1; i < order.length && placed.length < want; i++) {
          var spot = cwSpot(placed, order[i].word, rnd);
          if (!spot) continue;
          placed.push({ word: order[i].word, clue: order[i].clue, display: order[i].display, row: spot.row, col: spot.col, dir: spot.dir });
        }
        if (placed.length < Math.min(4, want)) continue;
        var minR = 0, minC = 0, maxR = 0, maxC = 0;
        placed.forEach(function (p) {
          var er = p.dir === 'H' ? p.row : p.row + p.word.length - 1;
          var ec = p.dir === 'H' ? p.col + p.word.length - 1 : p.col;
          minR = Math.min(minR, p.row); minC = Math.min(minC, p.col);
          maxR = Math.max(maxR, er); maxC = Math.max(maxC, ec);
        });
        var rows = maxR - minR + 1, cols = maxC - minC + 1;
        if (cols > 10 || rows > 13) continue;
        if (!best || placed.length > best.length ||
            (placed.length === best.length && rows * cols < best.area)) {
          best = placed;
          best.area = rows * cols;
        }
      }
      if (best && best.length >= 4) break;
    }
    if (!best || best.length < 4) return null;

    var minR = 0, minC = 0;
    best.forEach(function (p) {
      minR = Math.min(minR, p.row); minC = Math.min(minC, p.col);
    });
    best.forEach(function (p) { p.row -= minR; p.col -= minC; });

    var cells = cwCells(best), maxR = 0, maxC = 0;
    Object.keys(cells).forEach(function (k) {
      var a = k.split(',');
      maxR = Math.max(maxR, Number(a[0])); maxC = Math.max(maxC, Number(a[1]));
    });
    var rows = maxR + 1, cols = maxC + 1;

    var num = 0, nums = {}, r, c;
    for (r = 0; r < rows; r++) {
      for (c = 0; c < cols; c++) {
        if (!cells[r + ',' + c]) continue;
        var startsA = (c === 0 || !cells[r + ',' + (c - 1)]) && !!cells[r + ',' + (c + 1)];
        var startsD = (r === 0 || !cells[(r - 1) + ',' + c]) && !!cells[(r + 1) + ',' + c];
        if (startsA || startsD) { num++; nums[r + ',' + c] = num; }
      }
    }

    var list = [];
    for (r = 0; r < rows; r++) {
      for (c = 0; c < cols; c++) {
        var ch = cells[r + ',' + c];
        if (ch) list.push({ r: r, c: c, letter: ch, num: nums[r + ',' + c] || 0 });
      }
    }
    var words = best.map(function (p) {
      return { word: p.word, clue: p.clue, display: p.display, row: p.row, col: p.col, dir: p.dir, num: nums[p.row + ',' + p.col] || 0 };
    }).sort(function (a, b) { return a.num - b.num; });

    return { rows: rows, cols: cols, cells: list, words: words };
  }

  /* ---------- picture -> write the word ---------- */
  function buildPic(pool, count, rnd) {
    var ART = (typeof window !== 'undefined' && window.ART) ? window.ART : null;
    if (!ART) return [];
    var seen = {}, src = [];
    pool.forEach(function (p) {
      if (!p.w || !p.ar) return;
      if (!/^[A-Za-z]{2,18}$/.test(p.w)) return;
      var em = ART.direct ? ART.direct(p.w) : ART.emoji(p.w);
      if (!em) return;
      var k = norm(p.w);
      if (seen[k]) return;
      seen[k] = 1;
      src.push({ word: p.w, meaning: p.ar, emoji: em });
    });
    return take(src, count, rnd);
  }

  /* ---------- entry ---------- */

  var DEFAULT_COUNT = {
    quiz: 8, tf: 8, anagram: 6, sort: 9, box: 9, wheel: 8, match: 3,
    hangman: 5, memory: 6, listen: 8, scramble: 5, gap: 8, speed: 8,
    crossword: 6, picwrite: 8
  };

  function buildHangman(pool, count, rnd) {
    var src = pool.filter(function (p) { return p.w && p.ar && /^[A-Za-z][A-Za-z ]{2,13}$/.test(p.w); });
    return take(src, count, rnd).map(function (p) { return { word: p.w, meaning: p.ar }; });
  }

  function buildMemory(pool, count, rnd) {
    var src = pool.filter(function (p) { return p.w && p.ar && p.w.length <= 26; });
    return take(src, Math.max(4, count), rnd).map(function (p) { return { en: p.w, ar: p.ar }; });
  }

  function buildListen(pool, count, rnd) {
    var src = pool.filter(function (p) { return p.w && /^[A-Za-z][A-Za-z -]{1,18}$/.test(p.w); });
    return take(src, count, rnd).map(function (p) { return { word: p.w, meaning: p.ar }; });
  }

  function blankRe() { return /(_{2,}|\.{3,}|\u2026)/; }

  function buildScramble(qp, count, rnd) {
    var out = [];
    qp.forEach(function (q) {
      var stem = String(q.q || '');
      if (!blankRe().test(stem)) return;
      var ans = q.o[q.c];
      if (!ans || String(ans).indexOf(' ') >= 0) return;
      var sent = stem.replace(/(_{2,}|\.{3,}|\u2026)/g, ans).replace(/\s+/g, ' ').replace(/\s+([.,!?;:])/g, '$1').trim();
      var words = sent.split(' ');
      if (words.length < 4 || words.length > 12) return;
      out.push({ sentence: sent, words: words, answer: ans });
    });
    return take(out, count, rnd);
  }

  function buildGap(qp, count, rnd) {
    var pool = qp.filter(function (q) { return blankRe().test(String(q.q || '')); });
    var chosen = take(pool, count, rnd);
    var answers = pool.map(function (q) { return q.o[q.c]; });
    return chosen.map(function (q) {
      var ans = q.o[q.c];
      var opts = [ans];
      shuffle(answers, rnd).forEach(function (a) {
        if (opts.length < 6 && norm(a) !== norm(ans) && opts.indexOf(a) < 0) opts.push(a);
      });
      return { stem: String(q.q), answer: ans, options: shuffle(opts, rnd) };
    });
  }

  function buildGame(data, cfg) {
    var rnd = mulberry32(cfg.seed || 1);
    var type = cfg.type || 'quiz';
    var n = cfg.n || DEFAULT_COUNT[type] || 8;
    var wp = wordsOf(data, cfg.units);
    var qp = questionsOf(data, cfg.units);
    var game = { type: type, seed: cfg.seed, count: n };

    if (type === 'quiz') {
      if (cfg.src === 'q') {
        game.kind = 'quiz';
        game.items = buildQuizQuestions(qp, n, rnd);
      } else {
        game.kind = 'quiz';
        game.items = buildQuizWords(wp, n, rnd, !!data.kids);
      }
    } else if (type === 'tf') {
      game.kind = 'tf';
      game.items = buildTrueFalse(wp, n, rnd);
    } else if (type === 'match') {
      game.kind = 'match';
      game.rounds = buildMatch(wp, n, rnd);
    } else if (type === 'anagram') {
      game.kind = 'anagram';
      game.items = buildAnagram(wp, n, rnd, !!data.kids);
    } else if (type === 'wheel') {
      game.kind = 'wheel';
      game.items = buildWheel(wp, n, rnd);
    } else if (type === 'sort') {
      game.kind = 'sort';
      var s = buildSort(wp, n, rnd, data.cats);
      game.buckets = s.buckets;
      game.items = s.items;
    } else if (type === 'scramble') {
      game.kind = 'scramble';
      game.items = buildScramble(qp, n, rnd);
    } else if (type === 'gap') {
      game.kind = 'gap';
      game.items = buildGap(qp, n, rnd);
    } else if (type === 'speed') {
      game.kind = 'speed';
      game.items = buildQuizWords(wp, n, rnd, false);
    } else if (type === 'hangman') {
      game.kind = 'hangman';
      game.items = buildHangman(wp, n, rnd);
    } else if (type === 'memory') {
      game.kind = 'memory';
      game.items = buildMemory(wp, n, rnd);
    } else if (type === 'listen') {
      game.kind = 'listen';
      game.items = buildListen(wp, n, rnd);
    } else if (type === 'crossword') {
      game.kind = 'crossword';
      var cw = buildCrossword(wp, n, rnd);
      game.cw = cw;
      game.items = cw ? cw.words : [];
    } else if (type === 'picwrite') {
      game.kind = 'picwrite';
      game.items = buildPic(wp, n, rnd);
    } else if (type === 'box') {
      game.kind = 'box';
      game.items = take(wp.filter(function (p) { return p.w && p.ar; }), n, rnd)
        .map(function (p) { return { word: p.w, meaning: p.ar }; });
    }
    game.ok = itemCount(game) > 0;
    return game;
  }

  function itemCount(game) {
    if (!game) return 0;
    if (game.kind === 'match') return (game.rounds || []).length;
    return (game.items || []).length;
  }

  /* ---------- link payload ---------- */

  function encode(cfg) {
    var o = { v: 1, g: cfg.g, t: cfg.type, s: cfg.seed };
    if (cfg.units && cfg.units.length) o.u = cfg.units;
    if (cfg.src === 'q') o.q = 1;
    if (cfg.f) o.f = 1;
    var json = JSON.stringify(o);
    var b64 = typeof btoa === 'function'
      ? btoa(unescape(encodeURIComponent(json)))
      : Buffer.from(json, 'utf8').toString('base64');
    return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decode(str) {
    var b64 = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    var json;
    try {
      json = typeof atob === 'function'
        ? decodeURIComponent(escape(atob(b64)))
        : Buffer.from(b64, 'base64').toString('utf8');
    } catch (e) { return null; }
    try {
      var o = JSON.parse(json);
      if (!o || !o.g || !o.t) return null;
      return { g: o.g, type: o.t, seed: o.s || 1, units: o.u || [], src: o.q ? 'q' : 'w', n: o.n || 0, f: o.f || 0 };
    } catch (e) { return null; }
  }

  var API = {
    buildGame: buildGame, itemCount: itemCount,
    encode: encode, decode: decode,
    _shuffle: shuffle, _mulberry32: mulberry32,
    DEFAULT_COUNT: DEFAULT_COUNT
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else window.GE = API;
})();
