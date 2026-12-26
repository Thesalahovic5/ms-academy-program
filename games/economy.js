/* economy.js — the coin account.
   Every coin lives on the server (Supabase functions below), never in the phone.
   The phone only shows what the server says, and asks it for every change:
   join, state, enter, answer, finish, claim. Nothing here can raise a balance by itself.
   Trial mode: coins are real in the ledger, cash is dormant. While trial_mode is on
   nothing is paid out and the app shows no pound amounts. */
(function () {
  'use strict';

  var SB = 'https://nvgjoudgbycktynujbin.supabase.co';
  var SBK = 'sb_publishable_I8OGzqzm6ly1_iewi5AmOQ_BvhZAJ2e';
  var UKEY = 'msgames.uid.v1';
  var NKEY = 'msgames.name.v1';
  var GKEY = 'msgames.grade.v1';
  var CKEY = 'msgames.coins.cache.v1';
  var RKEY = 'msgames.ref.v1';

  var ECO = {
    ready: false,
    online: true,
    lastError: '',
    cfg: {
      coins_per_correct: 10, cheque_coins: 2000, cheque_egp: 20,
      level_questions: 50, entry_coins: 0, pass_pct: 70,
      daily_bonus_coins: 20, share_coins: 50, wrong_penalty: 5,
      cash_cap_egp: 30, cap_period: 'month', min_cheque_egp: 20,
      ref_gate_level: 2, ref_required: 5, trial_mode: true
    },
    player: null,
    refState: { count: 0, need: 5, level: 2 },
    period: {},
    claims: [],
    levels: [],
    done: [],
    ledger: []
  };

  /* same code the stars account uses, so a student keeps one code */
  function uidMake() {
    var A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', out = '';
    for (var i = 0; i < 6; i++) out += A.charAt(Math.floor(Math.random() * A.length));
    return out;
  }
  function clean(c) { return String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
  function code() {
    var u = '';
    try { u = localStorage.getItem(UKEY) || ''; } catch (e) {}
    if (!/^[A-Z2-9]{6}$/.test(u)) { u = uidMake(); try { localStorage.setItem(UKEY, u); } catch (e) {} }
    return u;
  }
  /* the friend who sent this phone here (?ref=CODE), kept so it survives a reload */
  function ref() {
    var fromUrl = '';
    try {
      var m = /[?&]ref=([A-Za-z0-9]{4,12})/.exec(location.search + '&' + location.hash);
      if (m) fromUrl = clean(m[1]);
    } catch (e) {}
    if (fromUrl && fromUrl !== code()) {
      try { localStorage.setItem(RKEY, fromUrl); } catch (e) {}
      return fromUrl;
    }
    try { return clean(localStorage.getItem(RKEY) || ''); } catch (e) { return ''; }
  }
  function name() { try { return localStorage.getItem(NKEY) || ''; } catch (e) { return ''; } }
  function setName(n) { try { localStorage.setItem(NKEY, String(n || '').slice(0, 40)); } catch (e) {} }
  function grade() { try { return localStorage.getItem(GKEY) || ''; } catch (e) { return ''; } }
  function setGrade(g) { try { localStorage.setItem(GKEY, String(g || '')); } catch (e) {} }
  function coinsCache() { try { return parseInt(localStorage.getItem(CKEY) || '0', 10) || 0; } catch (e) { return 0; } }
  function coinsSet(n) { try { localStorage.setItem(CKEY, String(n || 0)); } catch (e) {} }

  function rpc(fn, body) {
    var ctl = null, t = null;
    var opts = {
      method: 'POST',
      headers: { 'apikey': SBK, 'Authorization': 'Bearer ' + SBK, 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {})
    };
    try {
      ctl = new AbortController();
      opts.signal = ctl.signal;
      t = setTimeout(function () { ctl.abort(); }, 12000);
    } catch (e) {}
    return fetch(SB + '/rest/v1/rpc/' + fn, opts).then(function (r) {
      if (t) clearTimeout(t);
      ECO.online = true;
      if (!r.ok) return r.text().then(function (x) { ECO.lastError = 'HTTP ' + r.status + ' ' + String(x).slice(0, 120); return null; });
      return r.json();
    }).catch(function (e) {
      if (t) clearTimeout(t);
      ECO.online = false;
      ECO.lastError = 'network';
      return null;
    });
  }

  function apply(st) {
    if (!st || !st.ok) return false;
    if (st.cfg) ECO.cfg = st.cfg;
    if (st.player) { ECO.player = st.player; coinsSet(st.player.coins); }
    if (st.refs) ECO.refState = st.refs;
    if (st.period) ECO.period = st.period;
    if (st.claims) ECO.claims = st.claims;
    if (st.levels) ECO.levels = st.levels;
    if (st.done) ECO.done = st.done;
    if (st.ledger) ECO.ledger = st.ledger;
    ECO.ready = true;
    return true;
  }

  /* open (or re-open) the account — the friend's code goes with it */
  ECO.join = function (nm, gd, parent, consent, nameEn) {
    if (nm != null) setName(nm);
    if (gd) setGrade(gd);
    return rpc('game_join', {
      p_code: code(), p_name: name() || null, p_grade: grade() || gd || null, p_ref: ref() || null,
      p_parent: parent || null, p_consent: !!consent, p_name_en: nameEn || null
    }).then(function (st) { apply(st); return ECO; });
  };

  ECO.refresh = function () {
    return rpc('game_state', { p_code: code() }).then(function (st) { apply(st); return ECO; });
  };

  /* enter a level: the server checks the lock and the invite gate, takes the entry, opens a run */
  ECO.enter = function (levelKey, idx, prevKey) {
    return rpc('game_enter', { p_code: code(), p_level: levelKey, p_idx: idx, p_prev: prevKey || null })
      .then(function (r) {
        if (!r) return { ok: false, reason: 'offline' };
        if (r.ok && r.cfg) ECO.cfg = r.cfg;
        if (r.ok && typeof r.coins === 'number') { if (ECO.player) ECO.player.coins = r.coins; coinsSet(r.coins); }
        return r;
      });
  };

  /* one answer: a right one pays, a wrong one costs (the server decides both) */
  ECO.answer = function (runId, idx, ok, cb) {
    return rpc('game_answer', { p_code: code(), p_run: runId, p_idx: idx, p_ok: !!ok }).then(function (r) {
      if (r && r.ok && typeof r.coins === 'number') { if (ECO.player) ECO.player.coins = r.coins; coinsSet(r.coins); }
      if (cb) cb(r);
      return r;
    });
  };

  /* once a day: a coin bonus so there is a reason to open the app again */
  ECO.daily = function () {
    return rpc('game_daily', { p_code: code() }).then(function (r) {
      if (r && r.ok && typeof r.coins === 'number') {
        if (ECO.player) ECO.player.coins = r.coins;
        coinsSet(r.coins);
      }
      return r;
    });
  };

  /* «شاركت» — 50 coins per channel, once, reversible from the admin page */
  ECO.claim = function (channel) {
    return rpc('game_claim', { p_code: code(), p_channel: channel }).then(function (r) {
      if (r && r.ok && typeof r.coins === 'number') {
        if (ECO.player) ECO.player.coins = r.coins;
        coinsSet(r.coins);
        ECO.refresh();
      }
      return r;
    });
  };

  ECO.finish = function (runId, score, total) {
    return rpc('game_finish', { p_code: code(), p_run: runId, p_score: score, p_total: total })
      .then(function (r) { if (r && r.ok) { ECO.refresh(); } return r; });
  };

  /* ---------- what the app is allowed to show ---------- */
  ECO.trial = function () { return !!(ECO.cfg && ECO.cfg.trial_mode); };
  /* pound amounts only when the money side is live */
  ECO.money = function (coins) { return ECO.trial() ? '' : (' = ' + ECO.egp(coins) + ' جنيه'); };
  ECO.moneyEg = function (coins) { return ECO.trial() ? '—' : (ECO.egp(coins) + ' ج'); };

  ECO.perEgp = function () {
    var c = ECO.cfg.cheque_coins || 2000, e = ECO.cfg.cheque_egp || 20;
    return c / e;
  };
  ECO.cheque = function () { return { coins: ECO.cfg.cheque_coins || 2000, egp: ECO.cfg.cheque_egp || 20 }; };
  ECO.egp = function (coins) {
    var v = (Number(coins) || 0) / ECO.perEgp();
    return v.toFixed(2).replace(/\.00$/, '');
  };
  ECO.fmt = function (n) { return (Number(n) || 0).toLocaleString('en-US'); };
  ECO.balance = function () { return ECO.player ? ECO.player.coins : coinsCache(); };

  ECO.doneKeys = function () {
    var o = {};
    (ECO.done || []).forEach(function (d) { if (d && d.level_key) o[d.level_key] = d; });
    (ECO.levels || []).forEach(function (d) { if (d && d.level_key) o[d.level_key] = o[d.level_key] || d; });
    return o;
  };
  ECO.isDone = function (key) { return !!ECO.doneKeys()[key]; };

  /* the invite gate: how many friends joined through this student's link */
  ECO.refs = function () { return (ECO.refState && ECO.refState.count) || 0; };
  ECO.refNeed = function () { return (ECO.refState && ECO.refState.need) || ECO.cfg.ref_required || 5; };
  ECO.refGateLevel = function () { return (ECO.refState && ECO.refState.level) || ECO.cfg.ref_gate_level || 2; };
  ECO.refsOpen = function () { return ECO.refs() >= ECO.refNeed(); };
  ECO.invite = function () {
    var base = location.origin + location.pathname;
    return base + '?ref=' + code();
  };

  /* cash side: a period cap, kept apart from the coins */
  ECO.periodCash = function () { return (ECO.period && ECO.period.cash_coins) || 0; };
  ECO.capCoins = function () {
    if (ECO.period && typeof ECO.period.cap_coins === 'number') return ECO.period.cap_coins;
    return Math.floor((ECO.cfg.cash_cap_egp || 30) * ECO.perEgp());
  };
  ECO.periodCapped = function () { return ECO.periodCash() >= ECO.capCoins(); };
  ECO.periodWord = function () { return (ECO.cfg.cap_period === 'biweek') ? 'الفترة' : 'الشهر'; };
  /* kept for older call sites */
  ECO.weekCash = ECO.periodCash;
  ECO.weekCap = ECO.capCoins;
  ECO.weekCapped = ECO.periodCapped;
  ECO.capped = ECO.periodCapped;
  ECO.claimOf = function (ch) {
    var found = null;
    (ECO.claims || []).forEach(function (c) { if (c && c.channel === ch && !c.revoked) found = c; });
    return found;
  };

  ECO.labels = {
    entry: 'دخول مرحلة', answer: 'إجابة صح', wrong: 'إجابة غلط', level_reward: 'مكافأة إتمام مرحلة',
    share: 'مكافأة مشاركة', share_undo: 'إلغاء مكافأة مشاركة',
    topup: 'شحن من مستر محمد', payout: 'تسليم مكافأة', adjust: 'تعديل', reset: 'تصفير بداية الموسم'
  };
  ECO.label = function (k) { return ECO.labels[k] || k; };

  /* the coin chip: live balance, wherever the student is */
  ECO.hud = function () {
    var el = document.getElementById('coinchip');
    if (!el) return;
    var c = ECO.balance();
    el.hidden = false;
    el.innerHTML = '<b>' + ECO.fmt(c) + '</b> كوين' +
      (ECO.trial() ? ' <i>تجريبي</i>' : '<i>' + ECO.money(c) + '</i>');
  };

  /* exposed helpers */
  ECO.code = code;
  ECO.name = name;
  ECO.setName = setName;
  ECO.setGrade = setGrade;
  ECO.ref = ref;

  window.ECO = ECO;
})();
