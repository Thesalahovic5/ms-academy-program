/* app.js — MS Academy Games UI */
(function () {
  'use strict';
  window.BUILD = 'msgames-v54';

  var GE = window.GE;
  var app = document.getElementById('app');
  var PHONE = '201555537241';
  var PHONE_LOCAL = '01555537241';
  var WA_SEND = 'https://wa.me/' + PHONE + '?text=';
  /* one place for the branding: the share card, the cheque header and the foot all read it */
  window.BRAND = {
    academy: 'أكاديمية مستر محمد صلاح', name: 'مستر محمد صلاح',
    phone: PHONE_LOCAL, site: location.host
  };
  /* family mode: the same site with «لعمر» on the label, for home use only */
  var FAMILY = /[?&](f=1|n=omar)(&|$)/.test(location.search);

  var GRADES = [
    { id: 'found', ar: 'تأسيس', en: 'Foundations', kids: true, track: true },
    { id: 'omar', ar: 'تمهيدي', en: 'Pre-KG', fam: 'عمر', kids: true },
    { id: 'prim1', ar: 'أولى ابتدائي', en: 'Primary 1', stage: 'prim' },
    { id: 'prim2', ar: 'تانية ابتدائي', en: 'Primary 2', stage: 'prim' },
    { id: 'prim3', ar: 'تالتة ابتدائي', en: 'Primary 3', stage: 'prim' },
    { id: 'prim4', ar: 'رابعة ابتدائي', en: 'Primary 4', stage: 'prim' },
    { id: 'prim5', ar: 'خامسة ابتدائي', en: 'Primary 5', stage: 'prim' },
    { id: 'prim6', ar: 'سادسة ابتدائي', en: 'Primary 6', stage: 'prim' },
    { id: 'prep1', ar: 'أولى إعدادي', en: 'Prep 1', stage: 'prep' },
    { id: 'prep2', ar: 'تانية إعدادي', en: 'Prep 2', stage: 'prep' },
    { id: 'prep3', ar: 'تالتة إعدادي', en: 'Prep 3', stage: 'prep' },
    { id: 'sec1', ar: 'أولى ثانوي', en: 'Secondary 1', stage: 'sec' },
    { id: 'sec2', ar: 'تانية ثانوي', en: 'Secondary 2', stage: 'sec', tag: 'بكالوريا' },
    { id: 'sec3', ar: 'تالتة ثانوي عام', en: 'Secondary 3', stage: 'sec' }
  ];
  var LADDER = [
    { k: 'pre', ar: 'تمهيدي', en: 'pre-KG', ids: ['omar'] },
    { k: 'prim', ar: 'ابتدائي', en: 'primary', ids: ['prim1', 'prim2', 'prim3', 'prim4', 'prim5', 'prim6'] },
    { k: 'prep', ar: 'إعدادي', en: 'prep', ids: ['prep1', 'prep2', 'prep3'] },
    { k: 'sec', ar: 'ثانوي', en: 'secondary', ids: ['sec1', 'sec2', 'sec3'] }
  ];
  var FKEY = 'msgames.found.v1';
  var SKEY = 'msgames.stars.v1';
  var UKEY = 'msgames.uid.v1';
  /* the star account: a short code the student keeps. No password, no sign-up.
     Backed by the same Supabase project as the exam site; if it is unreachable
     the site keeps working from the phone's own storage. */
  var SB = 'https://nvgjoudgbycktynujbin.supabase.co';
  var SBK = 'sb_publishable_I8OGzqzm6ly1_iewi5AmOQ_BvhZAJ2e';

  var TPL = [
    { k: 'quiz', ar: 'اختيار من متعدد', en: 'Multiple choice', ico: '📝', src: 'w', d: 'سؤال وأربع إجابات' },
    { k: 'match', ar: 'توصيل', en: 'Match up', ico: '🔗', src: 'w', d: 'وصّل الكلمة بمعناها' },
    { k: 'wheel', ar: 'عجلة الحظ', en: 'Random wheel', ico: '🎡', src: 'w', d: 'لف العجلة واختار' },
    { k: 'anagram', ar: 'ترتيب الحروف', en: 'Anagram', ico: '🔤', src: 'w', d: 'رتّب حروف الكلمة' },
    { k: 'box', ar: 'افتح الصندوق', en: 'Open the box', ico: '📦', src: 'w', d: 'صندوق ورا صندوق' },
    { k: 'sort', ar: 'تصنيف', en: 'Group sort', ico: '🗂️', src: 'w', d: 'اسم / فعل / صفة' },
    { k: 'tf', ar: 'صح ولا خطأ', en: 'True or false', ico: '✅', src: 'w', d: 'الكلمة والمعنى' },
    { k: 'hangman', ar: 'المشنقة', en: 'Hangman', ico: '🪢', src: 'w', d: 'خمّن حروف الكلمة' },
    { k: 'memory', ar: 'لعبة الذاكرة', en: 'Memory match', ico: '🧠', src: 'w', d: 'اقلب الكروت ووصل الكلمة بمعناها' },
    { k: 'listen', ar: 'اسمع واكتب', en: 'Listen and type', ico: '🎧', src: 'w', d: 'اسمع الكلمة واكتبها' },
    { k: 'scramble', ar: 'جملة مبعثرة', en: 'Sentence scramble', ico: '🧩', src: 'q', d: 'رتّب كلمات الجملة' },
    { k: 'gap', ar: 'كلمة ناقصة', en: 'Fill the gap', ico: '✏️', src: 'q', d: 'كمّل الجملة بالكلمة الصح' },
    { k: 'speed', ar: 'تحدي السرعة', en: 'Timed challenge', ico: '⏱️', src: 'w', d: 'جاوب بسرعة قبل ما الوقت يخلص' },
    { k: 'crossword', ar: 'كلمات متقاطعة', en: 'Crossword', ico: '🔠', src: 'w', d: 'اقرا المعنى واكتب الكلمة' },
    { k: 'picwrite', ar: 'صورة واكتب', en: 'Picture to word', ico: '🖼️', src: 'w', d: 'شوف الصورة واكتب اسمها' }
  ];

  /* his own final-revision PDFs, straight from his Drive library.
     track: the syllabus the file follows, so nobody opens the wrong one. */
  var DRIVE = 'https://drive.google.com/file/d/';
  function dlink(id) { return DRIVE + id + '/view'; }
  var REVS = [
    { g: 'رابعة ابتدائي', track: 'Connect Plus', term: 'الترم الأول', t: 'مراجعة نهائية 2027', d: 'مراجعة الترم الأول على منهج كونكت بلس ٤، جاهزة للطبع.', m: 'PDF · ترم أول 2027', u: dlink('1BN_aPIXP7qMrGfDtu3zxF3UcLcohGL6v') },
    { g: 'رابعة ابتدائي', track: 'Connect Plus', term: 'الترم الأول', t: 'المراجعة + الإجابات', d: 'نفس المراجعة بنسخة الطالب ونسخة الإجابات في ملف واحد.', m: 'PDF · طالب + إجابات', u: dlink('1BN_aPIXP7qMrGfDtu3zxF3UcLcohGL6v') },
    { g: 'خامسة ابتدائي', track: 'Connect Plus', term: 'الترم الأول', t: 'مراجعة نهائية 2027', d: 'مراجعة الترم الأول على منهج كونكت بلس ٥.', m: 'PDF · ترم أول 2027', u: dlink('1C_7Npt-Z-hGigryfcU1-_TLjJ55fRiGZ') },
    { g: 'خامسة ابتدائي', track: 'Connect Plus', term: 'الترم الأول', t: 'المراجعة + الإجابات', d: 'نفس المراجعة بنسخة الطالب ونسخة الإجابات.', m: 'PDF · طالب + إجابات', u: dlink('1C_7Npt-Z-hGigryfcU1-_TLjJ55fRiGZ') },
    { g: 'سادسة ابتدائي', track: 'Connect Plus', term: 'الترم الأول', t: 'مراجعة نهائية 2027', d: 'مراجعة الترم الأول على منهج كونكت بلس ٦.', m: 'PDF · ترم أول 2027', u: dlink('1f6oQwq9FUQ9XxJPmKHpmACu-Z26AT51j') },
    { g: 'سادسة ابتدائي', track: 'Connect Plus', term: 'الترم الأول', t: 'المراجعة + الإجابات', d: 'نفس المراجعة بنسخة الطالب ونسخة الإجابات.', m: 'PDF · طالب + إجابات', u: dlink('1f6oQwq9FUQ9XxJPmKHpmACu-Z26AT51j') },
    { g: 'أولى إعدادي', track: 'Hello Plus', term: 'الترم الأول', t: 'مراجعة نهائية 2027', d: 'مراجعة الترم الأول على منهج هالو بلس ١.', m: 'PDF · ترم أول 2027', u: dlink('1lAkI5KqJHKMtCXzluRr4_VmfVuy9Vkeu') },
    { g: 'أولى إعدادي', track: 'Hello Plus', term: 'الترم الأول', t: 'المراجعة + الإجابات', d: 'المراجعة كاملة بنسخة الطالب ونسخة الإجابات في ملف واحد.', m: 'PDF · طالب + إجابات', u: dlink('1lAkI5KqJHKMtCXzluRr4_VmfVuy9Vkeu') },
    { g: 'أولى إعدادي', track: 'Hello Plus', term: 'الترم الأول', t: 'نسخة الطالب', d: 'المراجعة للطالب من غير إجابات، للتدريب.', m: 'PDF · طالب', u: dlink('1xdHUY_VfegGkR9-a9QQTNId_dGJMMEk6') },
    { g: 'أولى إعدادي', track: 'Hello Plus', term: 'الترم الأول', t: 'الإجابات', d: 'الإجابات فقط، للمراجعة السريعة بعد الحل.', m: 'PDF · إجابات', u: dlink('1KikJ6XsQZThlHKmEk5Jspm4UyRrRRRgA') },
    { g: 'أولى إعدادي', track: 'مراجعات مستر محمد', term: 'امتحانات', t: 'امتحان أولى إعدادي الشامل — ٥ نماذج', d: 'خمسة نماذج امتحان كاملة على مواصفات الامتحان: اختيار من متعدد وقراءة وديالوج وقصة وRewrite وبراجراف.', m: '٥ نماذج · كل نموذج ٣٠ درجة', u: dlink('1Mhic4mEM4rIoEoLfpaooy7GmB3IbXkBM') },
    { g: 'تانية إعدادي', track: 'Hello Plus', term: 'الترم الأول', t: 'مراجعة نهائية 2027', d: 'مراجعة الترم الأول على منهج هالو بلس ٢.', m: 'PDF · ترم أول 2027', u: dlink('1-0IwZJoJxdkp-ylIAxBPyoEIn4KIV8kq') },
    { g: 'تانية إعدادي', track: 'Hello Plus', term: 'الترم الأول', t: 'المراجعة + الإجابات', d: 'المراجعة كاملة بنسخة الطالب ونسخة الإجابات.', m: 'PDF · طالب + إجابات', u: dlink('1-0IwZJoJxdkp-ylIAxBPyoEIn4KIV8kq') },
    { g: 'تانية إعدادي', track: 'Hello Plus', term: 'الترم الأول', t: 'نسخة الطالب', d: 'المراجعة للطالب من غير إجابات.', m: 'PDF · طالب', u: dlink('1s3ByxhiR_Ef_oULP-trFnOm82wmOs6JU') },
    { g: 'تانية إعدادي', track: 'Hello Plus', term: 'الترم الأول', t: 'الإجابات', d: 'الإجابات فقط.', m: 'PDF · إجابات', u: dlink('1EuFYIaYTQQ6YrRH6sfo_PUlBV5UBquQm') },
    { g: 'تالتة إعدادي', track: 'Hello Plus', term: 'الترم الأول', t: 'مذكرة مراجعة ليلة الامتحان', d: 'مراجعة ليلة الامتحان الشاملة: كلمات وقواعد وأسئلة امتحانات مرتبة عشان تذاكر منها لوحدك.', m: '٧٥ صفحة · جاهزة للتحميل', u: dlink('1SRA5XLLT8AdmUKnV_5VkcFtRjLm-JM_I') },
    { g: 'تالتة إعدادي', track: 'Hello Plus', term: 'الترم الأول', t: 'نسخة الطالب', d: 'المراجعة النهائية للطالب.', m: 'PDF · طالب', u: dlink('1O8D0deKo8YqFdmtIyt8uRlqMbbG64uhj') },
    { g: 'تالتة إعدادي', track: 'Hello Plus', term: 'الترم الأول', t: 'الإجابات', d: 'إجابات المراجعة النهائية.', m: 'PDF · إجابات', u: dlink('1qWDj9tMh6VDJeDVtc8JwV9uDZJRgNuSb') },
    { g: 'تالتة إعدادي', track: 'مراجعات مستر محمد', term: 'مهارات', t: 'شرح الديالوج + ٢٠ واجب', d: 'شرح سؤال المحادثة بالعربي خطوة خطوة مع أمثلة محلولة، وبعده ٢٠ ديالوج واجب تتدرب عليهم.', m: '٢٠ صفحة · شرح + تدريب', u: dlink('1g-VW27WR6uBD5Eqsq89Y3WWSV-6gDX5S') }
  ];

  var POS = { n: 'noun', v: 'verb', adj: 'adjective', adv: 'adverb' };
  var cache = {};
  var state = {};

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  /* ---------- pronunciation (phone's own speech engine, no network, no key) ---------- */
  var CAN_SPEAK = (typeof window.speechSynthesis !== 'undefined') && (typeof window.SpeechSynthesisUtterance !== 'undefined');
  var EN_VOICE = null;
  function pickVoice() {
    if (!CAN_SPEAK) return;
    try {
      var vs = window.speechSynthesis.getVoices() || [];
      for (var i = 0; i < vs.length; i++) {
        if (/^en([-_]|$)/i.test(vs[i].lang)) { EN_VOICE = vs[i]; return; }
      }
    } catch (e) {}
  }
  if (CAN_SPEAK) {
    pickVoice();
    try { window.speechSynthesis.addEventListener('voiceschanged', pickVoice); } catch (e) { window.speechSynthesis.onvoiceschanged = pickVoice; }
  }
  /* real recorded pronunciation: a small clip per word, cached by the service worker.
     Falls back to the phone's own voice only when a clip does not exist. */
  var AUDIO_DIR = 'audio/w/';
  function slugify(text) {
    return String(text == null ? '' : text).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }
  var clipCache = {};
  function clipFor(text) {
    var s = slugify(text);
    if (!s) return null;
    if (!clipCache[s]) { var a = new Audio(AUDIO_DIR + s + '.mp3'); a.preload = 'auto'; clipCache[s] = a; }
    return clipCache[s];
  }
  function warmAudio(list) {
    (list || []).forEach(function (w) { if (w) clipFor(w); });
  }
  function speak(text) {
    if (!text) return;
    var clip = clipFor(text);
    if (clip) {
      var fell = false;
      function fallback() { if (fell) return; fell = true; deviceSpeak(text); }
      clip.onerror = fallback;
      try {
        clip.currentTime = 0;
        var pr = clip.play();
        if (pr && pr.catch) pr.catch(fallback);
        return;
      } catch (e) { fallback(); return; }
    }
    deviceSpeak(text);
  }
  function deviceSpeak(text) {
    if (!CAN_SPEAK || !text) return;
    try {
      window.speechSynthesis.cancel();
      var u = new window.SpeechSynthesisUtterance(String(text).replace(/[«»"“”]/g, ''));
      u.lang = (EN_VOICE && EN_VOICE.lang) || 'en-US';
      if (EN_VOICE) u.voice = EN_VOICE;
      u.rate = 0.82; u.pitch = 1;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }
  function sayBtn(text, extra) {
    if (!CAN_SPEAK) return '';
    return '<button class="say' + (extra ? ' ' + extra : '') + '" type="button" data-say="' + esc(text) + '" aria-label="اسمع النطق">🔊</button>';
  }
  document.addEventListener('click', function (e) {
    var n = e.target;
    while (n && n !== document) {
      if (n.classList && n.classList.contains('say')) {
        e.preventDefault(); e.stopPropagation();
        speak(n.getAttribute('data-say'));
        return;
      }
      n = n.parentNode;
    }
  }, true);

  function gradeById(id) {
    for (var i = 0; i < GRADES.length; i++) if (GRADES[i].id === id) return GRADES[i];
    return null;
  }
  function pic(w) {
    var e = (window.ART && ART.emoji(w)) || '';
    return e ? '<span class="wpic" aria-hidden="true">' + e + '</span>' : '';
  }
  function picI(w) {
    var e = (window.ART && ART.emoji(w)) || '';
    return e ? '<span class="wpic-i" aria-hidden="true">' + e + '</span>' : '';
  }
  function starsAll() {
    try { return JSON.parse(localStorage.getItem(SKEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function starsBest(key, n) {
    var a = starsAll();
    if (n > (a[key] || 0)) { a[key] = n; try { localStorage.setItem(SKEY, JSON.stringify(a)); } catch (e) {} cloudSchedule(); }
  }
  function uidMake() {
    var A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', out = '';
    for (var i = 0; i < 6; i++) out += A.charAt(Math.floor(Math.random() * A.length));
    return out;
  }
  function uidGet() {
    var u = '';
    try { u = localStorage.getItem(UKEY) || ''; } catch (e) {}
    if (!/^[A-Z2-9]{6}$/.test(u)) { u = uidMake(); try { localStorage.setItem(UKEY, u); } catch (e) {} }
    return u;
  }
  function uidSet(u) {
    if (!/^[A-Z2-9]{6}$/.test(u)) return false;
    try { localStorage.setItem(UKEY, u); } catch (e) {}
    return true;
  }
  function sbFetch(path, opts) {
    var o = opts || {};
    o.headers = { 'apikey': SBK, 'Authorization': 'Bearer ' + SBK, 'Content-Type': 'application/json' };
    if (o.prefer) { o.headers['Prefer'] = o.prefer; delete o.prefer; }
    var ctl = null;
    try { ctl = new AbortController(); o.signal = ctl.signal; setTimeout(function () { ctl.abort(); }, 7000); } catch (e) {}
    return fetch(SB + '/rest/v1/' + path, o);
  }
  function cloudPush() {
    var u = uidGet(), a = starsAll();
    var body = JSON.stringify({ code: u, stars: a });
    return sbFetch('game_stars?on_conflict=code', { method: 'POST', body: body, prefer: 'resolution=merge-duplicates,return=minimal' })
      .then(function (r) { return r.ok; }).catch(function () { return false; });
  }
  function cloudPull(code) {
    var u = code || uidGet();
    return sbFetch('game_stars?code=eq.' + encodeURIComponent(u) + '&select=stars', { method: 'GET' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (rows) {
        if (!rows || !rows.length || !rows[0].stars) return 0;
        var a = starsAll(), n = 0;
        Object.keys(rows[0].stars).forEach(function (k) {
          var v = parseInt(rows[0].stars[k], 10);
          if (!(v > 0) || v > 3) return;
          if (v > (a[k] || 0)) { a[k] = v; n++; }
        });
        if (n) { try { localStorage.setItem(SKEY, JSON.stringify(a)); } catch (e) {} }
        return n;
      })
      .catch(function () { return 0; });
  }
  var pushTimer = null;
  function cloudSchedule() {
    clearTimeout(pushTimer);
    pushTimer = setTimeout(function () { cloudPush(); }, 1500);
  }

  /* portable stars: a code that carries the student's stars to any phone */
  function starsPack() {
    var a = starsAll(), parts = [], k;
    for (k in a) { if (a[k] > 0) parts.push(k + '=' + a[k]); }
    if (!parts.length) return '';
    try { return btoa(parts.join(';')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); } catch (e) { return ''; }
  }
  function starsUnpack(code) {
    if (!code) return 0;
    try {
      var raw = atob(String(code).replace(/-/g, '+').replace(/_/g, '/'));
      var a = starsAll(), n = 0;
      raw.split(';').forEach(function (part) {
        var m = part.split('=');
        if (m.length !== 2) return;
        var k = m[0], v = parseInt(m[1], 10);
        if (!k || !(v > 0) || v > 3) return;
        if (v > (a[k] || 0)) { a[k] = v; n++; }
      });
      if (n) { try { localStorage.setItem(SKEY, JSON.stringify(a)); } catch (e) {} }
      return n;
    } catch (e) { return 0; }
  }
  function starsTotal() {
    var a = starsAll(), t = 0, k;
    for (k in a) if (a.hasOwnProperty(k)) t += a[k];
    return t;
  }
  function foundDone() {
    try { return JSON.parse(localStorage.getItem(FKEY) || '[]') || []; } catch (e) { return []; }
  }
  function markFound(i) {
    var d = foundDone();
    if (d.indexOf(i) < 0) { d.push(i); try { localStorage.setItem(FKEY, JSON.stringify(d)); } catch (e) {} }
  }
  function glabel(g, fam) {
    if (!g) return '';
    return (g.kids && fam && g.fam) ? g.fam : g.ar;
  }
  function tplByKey(k) {
    for (var i = 0; i < TPL.length; i++) if (TPL[i].k === k) return TPL[i];
    return null;
  }
  function el(html) {
    var d = document.createElement('div');
    d.innerHTML = html;
    return d.firstElementChild;
  }
  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) { t = el('<div class="toast" id="toast"></div>'); document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.classList.remove('on'); }, 1900);
  }
  function nav(hash) { location.hash = hash; }
  function seedNow() { return Math.floor(Math.random() * 900000) + 100000; }

  function loadGrade(id, done, fail) {
    if (cache[id]) { done(cache[id]); return; }
    var xhr = new XMLHttpRequest();
    xhr.open('GET', 'data/' + id + '.json', true);
    xhr.onload = function () {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          var d = JSON.parse(xhr.responseText);
          cache[id] = d;
          done(d);
          return;
        } catch (e) { /* fall through */ }
      }
      fail();
    };
    xhr.onerror = function () { fail(); };
    xhr.send();
  }

  var IDX = null;
  function loadIndex(done) {
    if (IDX) { done(IDX); return; }
    var xhr = new XMLHttpRequest();
    xhr.open('GET', 'data/index.json', true);
    xhr.onload = function () {
      if (xhr.status >= 200 && xhr.status < 300) {
        try { IDX = JSON.parse(xhr.responseText); } catch (e) { IDX = null; }
      }
      done(IDX);
    };
    xhr.onerror = function () { done(null); };
    xhr.send();
  }

  function counts(data) {
    var w = 0, q = 0;
    data.units.forEach(function (u) { w += (u.w || []).length; q += (u.q || []).length; });
    return { w: w, q: q };
  }

  function wordsFor(data, unitIdx) {
    var out = [];
    var us = (unitIdx != null && data.units[unitIdx]) ? [data.units[unitIdx]] : data.units;
    us.forEach(function (u) { (u.w || []).forEach(function (w) { out.push({ w: w[0], ar: w[1], pos: w[2] || '', cat: w[3] || '' }); }); });
    return out;
  }
  function qsFor(data, unitIdx) {
    var n = 0;
    var us = (unitIdx != null && data.units[unitIdx]) ? [data.units[unitIdx]] : data.units;
    us.forEach(function (u) { n += (u.q || []).length; });
    return n;
  }
  function tplReady(kind, ws, qn, cats, kids) {
    var re = kids ? /^[A-Za-z]{2,6}$/ : /^[A-Za-z]{3,11}$/;
    var anag = ws.filter(function (x) { return re.test(x.w); }).length;
    if (kind === 'quiz') return qn > 0 || ws.length >= 3;
    if (kind === 'tf') return ws.length >= 2;
    if (kind === 'match') return ws.length >= 4;
    if (kind === 'anagram') return anag >= 1;
    if (kind === 'wheel') return ws.filter(function (x) { return x.w.length <= 26; }).length >= 2;
    if (kind === 'box') return ws.length >= 2;
    if (kind === 'scramble') return qn >= 2;
    if (kind === 'gap') return qn >= 2;
    if (kind === 'speed') return ws.length >= 3 || qn >= 3;
    if (kind === 'hangman') return ws.filter(function (x) { return /^[A-Za-z][A-Za-z ]{2,13}$/.test(x.w); }).length >= 3;
    if (kind === 'memory') return ws.length >= 4;
    if (kind === 'listen') return ws.filter(function (x) { return /^[A-Za-z][A-Za-z -]{1,18}$/.test(x.w); }).length >= 3;
    if (kind === 'crossword') return ws.filter(function (x) { return /^[A-Za-z]{3,9}$/.test(x.w); }).length >= 4;
    if (kind === 'picwrite') return ws.filter(function (x) { return /^[A-Za-z]{2,18}$/.test(x.w) && !!(window.ART && (ART.direct ? ART.direct(x.w) : ART.emoji(x.w))); }).length >= 4;
    if (kind === 'sort') {
      if (cats && cats.length) {
        var present = 0;
        cats.forEach(function (c) { if (ws.some(function (x) { return x.cat === c.key; })) present++; });
        return present >= 2;
      }
      var pos = {}, cnt = 0;
      ws.forEach(function (x) { if (x.pos === 'n' || x.pos === 'v' || x.pos === 'adj') pos[x.pos] = 1; });
      for (var k in pos) if (pos.hasOwnProperty(k)) cnt++;
      return cnt >= 2;
    }
    return true;
  }

  /* ---------- the gate: free until 18 Jan 2027, then a code ---------- */
  function gateLocked() {
    if (!window.GATE) return false;
    var from = 0;
    try { from = new Date(window.GATE.from).getTime(); } catch (e) { from = 0; }
    if (Date.now() < from) return false;                 /* still inside the free period */
    try { if (localStorage.getItem(window.GATE.key) === '1') return false; } catch (e) {}
    return true;
  }
  function gateUnlock(code) {
    var c = String(code || '').trim().toUpperCase().replace(/[\s-]+/g, '');
    var list = (window.GATE && window.GATE.codes) || [];
    for (var i = 0; i < list.length; i++) {
      if (String(list[i]).toUpperCase().replace(/[\s-]+/g, '') === c) {
        try { localStorage.setItem(window.GATE.key, '1'); } catch (e) {}
        return true;
      }
    }
    return false;
  }
  function gateScreen() {
    app.innerHTML = '<div class="screen gate">' +
      '<img class="glogo" src="logo.png" alt="" width="78" height="78">' +
      '<h1 class="h1">أكاديمية مستر محمد صلاح</h1>' +
      '<p class="lead">ألعاب المنهج للطلبة اللي معاهم كود</p>' +
      '<div class="card gcard">' +
        '<label class="glabel" for="gcode">اكتب الكود اللي خدته من مستر محمد</label>' +
        '<input id="gcode" class="ginput" dir="ltr" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="MSA-XXXXX">' +
        '<button class="btn primary" type="button" id="ggo">دخول</button>' +
        '<div class="hint" id="ghint" style="margin-top:10px;font-weight:900"></div>' +
      '</div>' +
      '<p class="hint" style="margin-top:14px">مستر محمد صلاح · ' + PHONE_LOCAL + '</p>' +
      '</div>';
    var inp = document.getElementById('gcode');
    function go() {
      if (gateUnlock(inp.value)) { route(); }
      else { document.getElementById('ghint').textContent = 'الكود مش صح. كلّم مستر محمد.'; }
    }
    document.getElementById('ggo').addEventListener('click', go);
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
    try { inp.focus(); } catch (e) {}
  }

  /* ---------- home ---------- */
  function gradeBtn(g) {
    return '<button class="grade" type="button" data-g="' + g.id + '">' +
      '<b>' + esc(g.ar) + (g.tag ? '<i class="gtag">' + esc(g.tag) + '</i>' : '') + '</b>' +
      '<span>' + esc(g.en) + '</span><i class="cnt" data-g="' + g.id + '"></i></button>';
  }

  /* «نجومك على أي موبايل» — a code the student can keep and open anywhere */
  function renderStarport() {
    var box = document.getElementById('starport');
    if (!box) return;
    var code = starsPack(), uid = uidGet();
    box.innerHTML = '<div class="sp-t">نجومك على حسابك</div>' +
      '<div class="sp-s">كودك: <b class="sp-uid" dir="ltr">' + esc(uid) + '</b> — اكتب الكود ده على أي موبايل تاني وتلاقي نجومك. مفيش باسورد ولا تسجيل.</div>' +
      '<div class="row"><button class="btn ghost sm" type="button" id="spmake">اعمل كود نجومي 🔑</button>' +
      '<button class="btn ghost sm" type="button" id="spopen">عندي كود</button></div>' +
      '<div id="spout"></div>';
    var out = document.getElementById('spout');
    document.getElementById('spmake').addEventListener('click', function () {
      var c = starsPack();
      if (!c) { out.innerHTML = '<p class="sp-note">لسه مفيش نجوم. العب لعبة الأول 😉</p>'; return; }
      cloudPush();
      var link = location.origin + location.pathname + '?u=' + uidGet() + '&s=' + c;
      out.innerHTML = '<div class="sp-code" id="spc" dir="ltr">' + esc(c) + '</div>' +
        '<div class="row"><button class="btn sm primary" type="button" id="spcopy">انسخ اللينك 📋</button>' +
        '<a class="btn sm ghost" target="_blank" rel="noopener" href="' + WA_SEND + encodeURIComponent('نجومي في ألعاب مستر محمد صلاح: ' + link) + '">ابعته لنفسك واتساب</a></div>';
      document.getElementById('spcopy').addEventListener('click', function () {
        var txt = link;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(function () { toast('اللينك اتنسخ ✓'); }, function () { toast('انسخ الكود اللي فوق'); });
        } else { toast('انسخ الكود اللي فوق'); }
      });
    });
    document.getElementById('spopen').addEventListener('click', function () {
      out.innerHTML = '<div class="row"><input class="sp-in" id="spin" dir="ltr" placeholder="MS code" autocapitalize="off" autocorrect="off" spellcheck="false">' +
        '<button class="btn sm primary" type="button" id="spgo">افتح</button></div>';
      document.getElementById('spgo').addEventListener('click', function () {
        var raw = (document.getElementById('spin').value || '').trim();
        var m = raw.match(/[?&]u=([A-Za-z2-9]{6})/);
        var code = m ? m[1].toUpperCase() : raw.toUpperCase().replace(/[^A-Z2-9]/g, '');
        if (/^[A-Z2-9]{6}$/.test(code)) {
          var old = uidGet();
          uidSet(code);
          toast('بنجيب نجومك…');
          cloudPull(code).then(function (n) {
            if (n) { toast('نجومك رجعت ✓'); setTimeout(function () { location.reload(); }, 700); }
            else if (old !== code) { toast('الكود اتظبط — العب ونجومك هتتحفظ عليه'); setTimeout(function () { location.reload(); }, 900); }
            else toast('مفيش نجوم على الكود ده لسه');
          });
          return;
        }
        var n2 = starsUnpack(raw.replace(/^.*[?&]s=/, ''));
        if (n2) { toast('نجومك رجعت ✓'); setTimeout(function () { location.reload(); }, 700); }
        else toast('الكود مش صح — جرّب تاني');
      });
    });
  }

  function home() {
    var html = '<div class="screen">' +
      '<section class="hero">' +
        '<div class="hero-glow" aria-hidden="true"></div>' +
        '<div class="hero-top"><img class="hero-logo" src="logo.png" alt="" width="62" height="62">' +
          '<div class="hero-chip">أكاديمية مستر محمد صلاح</div></div>' +
        '<h1 class="hero-t">من التأسيس لحد ثانوي<span>كل المنهج في ألعاب</span></h1>' +
        '<p class="hero-s">اختار مستواك، اختار الوحدة، واللعبة بتتولّد لوحدها من كلمات المعاصر وبنك الأسئلة. الطالب بيفتح اللينك من الموبايل ويلعب من غير تسجيل، والتسجيل بس عشان يحفظ كوينزه وترتيبه.</p>' +
        '<div class="stats">' +
          '<div><b data-s="w">—</b><span>كلمة</span></div>' +
          '<div><b data-s="q">—</b><span>سؤال</span></div>' +
          '<div><b>13</b><span>مستوى</span></div>' +
          '<div><b>7</b><span>ألعاب</span></div>' +
        '</div>' +
        '<div class="starchip" id="starchip" hidden></div>' +
        '<div class="starport" id="starport"></div>' +
      '</section>' +
      '<div class="feats">' +
        '<a class="feat found" href="#/f"><span class="fico">🧱</span><b>تأسيس</b>' +
          '<small>من الصفر: حروف وأصوات، حركات، مقاطع، كلمات شائعة، قراءة</small><i class="fgo">ابدأ من هنا ›</i></a>' +
        '<a class="feat manhag" href="#/m"><span class="fico">📚</span><b>المنهج</b>' +
          '<small>صف ← وحدة ← لعبة. كل وحدة بكلماتها وأسئلتها</small><i class="fgo">افتح المنهج ›</i></a>' +
        '<a class="feat rev" href="#/rev"><span class="fico">🏆</span><b>المراجعات النهائية</b>' +
          '<small>مراجعات ليلة الامتحان ونماذج الامتحانات — حمّلها وذاكر منها</small><i class="fgo">شوف المراجعات ›</i></a>' +
        '<a class="feat lvl" href="#/lv"><span class="fico">🪙</span><b>مراحل الكسب</b>' +
          '<small>مراحل ورا بعضها، كل إجابة صح بتكسب كوينز، وكل مرحلة بتخلصها لها مكافأة</small><i class="fgo">افتح المراحل ›</i></a>' +
        '<a class="feat acc" href="#/acc"><span class="fico">👤</span><b>حسابي</b>' +
          '<small>كوينزك ومكافآتك وكل اللي كسبته — على أي موبايل بكودك</small><i class="fgo">شوف حسابي ›</i></a>' +
      '</div>' +
      '<h2 class="h2">مسار الطالب <span class="en">the ladder</span></h2>' +
      '<div class="ladder">' +
      '<a class="rung rung-found" href="#/f"><span class="rf-ico">🧱</span>' +
        '<span class="rf-txt"><b>تأسيس</b><small>من الصفر — حروف وأصوات، حركات، مقاطع، قراءة</small></span>' +
        '<span class="rf-go">ابدأ ›</span></a>';
    LADDER.forEach(function (st) {
      html += '<div class="rung r-' + st.k + '"><div class="rlabel"><b>' + esc(st.ar) + '</b><span>' + esc(st.en) + '</span></div>';
      if (st.k === 'pre') {
        html += '<div class="prewrap" id="pre"></div>';
      } else {
        html += '<div class="rgrid">';
        st.ids.forEach(function (id) { var g = gradeById(id); if (g) html += gradeBtn(g); });
        html += '</div>';
      }
      html += '</div>';
    });
    html += '</div>' +
      '<div class="how">' +
        '<div><b>١</b><span>اختار صفك ووحدتك</span></div>' +
        '<div><b>٢</b><span>اختار اللعبة</span></div>' +
        '<div><b>٣</b><span>ابعتها للطلبة بلينك</span></div>' +
      '</div>' +
      '<p class="hint center">مستر محمد صلاح · <a href="tel:+201555537241" dir="ltr" style="color:#fff">01555537241</a></p>' +
      '</div>';
    app.innerHTML = html;

    var pre = document.getElementById('pre');
    GRADES.filter(function (g) { return g.id === 'omar'; }).forEach(function (g) {
      var b = el('<button class="kidbtn" type="button"><span class="kico">🎈</span>' +
        '<span class="ktxt"><b>' + esc(glabel(g, FAMILY)) + ' — ' + esc(g.en) + '</b>' +
        '<small>حروف وأصوات · ألوان · أرقام · حيوانات · أكل · عيلة · هدوم · ألعاب</small>' +
        '<i class="cnt" data-g="' + g.id + '"></i></span></button>');
      b.addEventListener('click', function () { nav('#/g/' + g.id); });
      pre.appendChild(b);
    });

    Array.prototype.forEach.call(app.querySelectorAll('.grade'), function (b) {
      b.addEventListener('click', function () { nav('#/g/' + b.getAttribute('data-g')); });
    });

    renderStarport();
    var st = starsTotal();
    if (st > 0) {
      var chip = document.getElementById('starchip');
      if (chip) { chip.hidden = false; chip.innerHTML = '⭐ نجومك: <b>' + st + '</b>'; }
    }
    loadIndex(function (ix) {
      if (!ix) return;
      GRADES.forEach(function (g) {
        var c = ix.g[g.id] || { w: 0, q: 0 };
        Array.prototype.forEach.call(app.querySelectorAll('.cnt[data-g="' + g.id + '"]'), function (slot) {
          slot.textContent = (c.w ? c.w + ' كلمة' : '') + (c.w && c.q ? ' · ' : '') + (c.q ? c.q + ' سؤال' : '');
        });
      });
      var w = app.querySelector('[data-s="w"]'), q = app.querySelector('[data-s="q"]');
      if (w) w.textContent = ix.w.toLocaleString('en-US');
      if (q) q.textContent = ix.q.toLocaleString('en-US');
    });
  }

  /* ---------- templates ---------- */
  function tplScreen(gid, unitIdx, backHash) {
    var g = gradeById(gid);
    if (!g) { nav(''); return; }
    app.innerHTML = '<div class="screen"><div class="loading"><span class="spin"></span></div></div>';
    loadGrade(gid, function (d) {
      var c = counts(d);
      var unit = (unitIdx != null && d.units[unitIdx]) ? d.units[unitIdx] : null;
      var off = (unit && unit.off) || [];
      var ws = wordsFor(d, unitIdx), qn = qsFor(d, unitIdx);
      var scoped = ws.length;
      var scopedQ = qn;
      var html = '<div class="screen">' +
        '<button class="back" type="button" id="bk">→ رجوع</button>' +
        '<h1 class="h1">' + esc(unit ? unit.t : glabel(g, FAMILY)) + '</h1>' +
        '<p class="lead">' + (unit ? esc(glabel(g, FAMILY)) + ' · ' : esc(g.en) + ' · ') +
          scoped + ' كلمة' + (scopedQ ? ' · ' + scopedQ + ' سؤال' : '') + '</p>' +
        (!scoped && scopedQ ? '<div class="note">المرحلة دي فيها أسئلة من بنك الأسئلة بس — الألعاب اللي محتاجة كلمات بتفتح لما كلماتها تنزل.</div>' : '') +
        '<h2 class="h2">اختار نوع اللعبة <span class="en">game type</span></h2>' +
        '<div class="tpl-grid" id="tpls"></div>' +
        '<div class="tpl-grid" id="tplmore" style="display:none"></div>' +
        '<div class="row" id="morewrap" style="margin-top:12px"><button class="btn ghost" type="button" id="morebtn">المزيد من الألعاب ▾</button></div>' +
        '</div>';
      app.innerHTML = html;
      document.getElementById('bk').addEventListener('click', function () { nav(backHash != null ? backHash : ('#/g/' + gid)); });
      var box = document.getElementById('tpls');
      var moreBox = document.getElementById('tplmore');
      var moreWrap = document.getElementById('morewrap');
      var isPrim = !!d.kids || /^(found|omar|prim)/.test(gid);
      var CORE = isPrim
        ? ['picwrite', 'box', 'memory', 'hangman', 'listen', 'quiz', 'match', 'crossword']
        : ['quiz', 'match', 'listen', 'gap', 'scramble', 'crossword', 'speed', 'sort'];
      var moreCount = 0;
      TPL.forEach(function (t) {
        if (g.kids && t.k === 'sort') { t = { k: 'sort', ar: 'تصنيف', en: 'Group sort', ico: '🗂️', src: 'w', d: 'حيوانات / أكل / ألوان' }; }
        var isOff = off.indexOf(t.k) >= 0 || !tplReady(t.k, ws, qn, d.cats, !!d.kids);
        var b = el('<button class="tpl' + (isOff ? ' off' : '') + '" type="button">' +
          '<span class="ico">' + t.ico + '</span><b>' + esc(t.ar) + '</b>' +
          '<span>' + esc(t.en) + '</span><span>' + esc(t.d) + '</span></button>');
        if (t.k === 'quiz' && scopedQ) b.insertAdjacentHTML('beforeend', '<span class="badge">كلمات أو أسئلة</span>');
        if (isOff) b.insertAdjacentHTML('beforeend', '<span class="badge" style="background:#46587a">' + (off.indexOf(t.k) >= 0 ? 'مش في المرحلة دي' : (t.src === 'q' ? 'محتاجة أسئلة' : 'محتاجة كلمات أكتر')) + '</span>');
        b.addEventListener('click', function () {
          nav('#/g/' + gid + '/' + t.k + (unitIdx != null ? '/' + unitIdx : ''));
        });
        if (CORE.indexOf(t.k) >= 0) box.appendChild(b);
        else { moreBox.appendChild(b); moreCount++; }
      });
      if (moreCount) {
        var mbtn = document.getElementById('morebtn');
        mbtn.textContent = 'المزيد من الألعاب (' + ar(moreCount) + ') ▾';
        mbtn.addEventListener('click', function () {
          var open = moreBox.style.display !== 'none';
          moreBox.style.display = open ? 'none' : 'grid';
          mbtn.textContent = open ? ('المزيد من الألعاب (' + ar(moreCount) + ') ▾') : 'أقل ▴';
        });
      } else if (moreWrap) {
        moreWrap.style.display = 'none';
      }
    }, function () {
      app.innerHTML = '<div class="screen"><p class="empty">مش عارف أحمّل بيانات الصف. جرّب تاني.<br><button class="btn ghost sm" type="button" onclick="location.reload()">إعادة المحاولة</button></p></div>';
    });
  }

  /* ---------- units + options ---------- */
  function unitsScreen(gid, type, unitIdx, backHash) {
    var g = gradeById(gid), t = tplByKey(type);
    if (!g || !t) { nav(''); return; }
    app.innerHTML = '<div class="screen"><div class="loading"><span class="spin"></span></div></div>';
    loadGrade(gid, function (d) {
      var c = counts(d);
      var sel = {};          // unit index -> true
      if (unitIdx != null && d.units[unitIdx]) sel[unitIdx] = 1;
      var src = (type === 'quiz' && !c.w && c.q) ? 'q' : 'w';
      var stageOnly = (gid === 'found' && unitIdx != null && d.units[unitIdx]);
      var html = '<div class="screen">' +
        '<button class="back" type="button" id="bk">→ رجوع</button>' +
        '<h1 class="h1">' + t.ico + ' ' + esc(t.ar) + '</h1>' +
        '<p class="lead">' + esc(glabel(g, FAMILY)) + ' · ' + esc(t.en) + '</p>' +
        (stageOnly ? '<div style="text-align:center;margin:0 0 12px"><span class="uname">المرحلة: ' + esc(String(d.units[unitIdx].t).split('·')[0].trim()) + '</span></div>' : '') +
        '<div id="srcwrap"></div>' +
        (stageOnly ? '' : '<h2 class="h2">اختار الوحدات <span class="en">units — or leave all</span></h2>' +
        '<div class="chips" id="units"></div>') +
        '<div class="row" style="margin-top:18px">' +
          '<button class="btn primary" type="button" id="play">العب دلوقتي</button>' +
        '</div>' +
        '<div class="row" style="margin-top:9px">' +
          '<button class="btn ghost" type="button" id="mk">اعمل لينك للطلبة 🔗</button>' +
        '</div>' +
        '<div id="out"></div>' +
        '</div>';
      app.innerHTML = html;
      document.getElementById('bk').addEventListener('click', function () { nav(backHash != null ? backHash : ('#/g/' + gid)); });

      var unitBox = document.getElementById('units');

      function poolSize(u) {
        var n = 0;
        if (src === 'q') n = (u.q || []).length; else n = (u.w || []).length;
        return n;
      }
      function renderUnits() {
        if (!unitBox) return;
        unitBox.innerHTML = '';
        var any = el('<button class="chip' + (Object.keys(sel).length ? '' : ' on') + '" type="button">كل المنهج</button>');
        any.addEventListener('click', function () { sel = {}; renderUnits(); });
        unitBox.appendChild(any);
        d.units.forEach(function (u, i) {
          var n = poolSize(u);
          if (!n) return;
          var b = el('<button class="chip' + (sel[i] ? ' on' : '') + '" type="button">' + esc(u.t) + ' <small>' + n + '</small></button>');
          b.addEventListener('click', function () {
            if (sel[i]) delete sel[i]; else sel[i] = 1;
            renderUnits();
          });
          unitBox.appendChild(b);
        });
      }
      function renderSrc() {
        var w = document.getElementById('srcwrap');
        if (type !== 'quiz' || !c.q || !c.w) { w.innerHTML = ''; return; }
        w.innerHTML = '<h2 class="h2">الأسئلة من <span class="en">source</span></h2><div class="chips" id="srcchips">' +
          '<button class="chip' + (src === 'w' ? ' on' : '') + '" type="button" data-s="w">كلمات الوحدات <small>' + c.w + '</small></button>' +
          '<button class="chip' + (src === 'q' ? ' on' : '') + '" type="button" data-s="q">بنك الأسئلة <small>' + c.q + '</small></button>' +
          '</div>';
        Array.prototype.forEach.call(w.querySelectorAll('[data-s]'), function (b) {
          b.addEventListener('click', function () { src = b.getAttribute('data-s'); sel = {}; renderSrc(); renderUnits(); });
        });
      }
      renderSrc();
      renderUnits();

      function cfg() {
        return { g: gid, type: type, seed: seedNow(), units: Object.keys(sel).map(Number), src: src, n: 0, f: FAMILY ? 1 : 0 };
      }
      document.getElementById('play').addEventListener('click', function () {
        var cc = cfg();
        nav('#p=' + GE.encode(cc));
      });
      document.getElementById('mk').addEventListener('click', function () {
        var cc = cfg();
        showShare(cc, document.getElementById('out'));
      });
    }, function () {
      app.innerHTML = '<div class="screen"><p class="empty">مش عارف أحمّل بيانات الصف.</p></div>';
    });
  }

  /* ---------- foundation track (تأسيس) ---------- */
  function foundationScreen() {
    app.innerHTML = '<div class="screen"><div class="loading"><span class="spin"></span></div></div>';
    loadGrade('found', function (d) {
      var done = foundDone();
      var n = d.units.length;
      var pct = Math.round(done.length / n * 100);
      var html = '<div class="screen">' +
        '<button class="back" type="button" id="bk">→ رجوع</button>' +
        '<h1 class="h1">🧱 تأسيس</h1>' +
        '<p class="lead">مسار من الصفر خطوة خطوة: الحروف والأصوات، الحركات القصيرة، المقاطع الصوتية، الكلمات الشائعة، وبعدها قراءة بسيطة. كل مرحلة لعبة كاملة من نفس السبعة ألعاب.</p>' +
        '<div class="fprog"><div class="fbar"><i style="width:' + pct + '%"></i></div>' +
          '<span>' + done.length + ' من ' + n + ' مراحل خلصتها</span></div>' +
        '<div class="path" id="path"></div>' +
        '<div class="row" style="margin-top:16px"><a class="btn ghost" href="#/f/all">العب على التأسيس كله 🎯</a></div>' +
        '</div>';
      app.innerHTML = html;
      document.getElementById('bk').addEventListener('click', function () { nav(''); });
      var path = document.getElementById('path');
      d.units.forEach(function (u, i) {
        var isDone = done.indexOf(i) >= 0;
        var b = el('<button class="stage' + (isDone ? ' done' : '') + '" type="button">' +
          '<span class="snum">' + (i + 1) + '</span>' +
          '<span class="stxt"><b>' + esc(u.t) + '</b><small>' + (u.w || []).length + ' كلمة</small></span>' +
          '<span class="sico">' + (isDone ? '✓' : (window.ART ? ART.cat(u.c) : '📚')) + '</span></button>');
        b.addEventListener('click', function () { nav('#/f/' + i); });
        path.appendChild(b);
      });
    }, function () {
      app.innerHTML = '<div class="screen"><p class="empty">مش عارف أحمّل التأسيس. جرّب تاني.</p></div>';
    });
  }

  /* ---------- curriculum by grade and unit (المنهج) ---------- */
  function manhagScreen() {
    var html = '<div class="screen">' +
      '<button class="back" type="button" id="bk">→ رجوع</button>' +
      '<h1 class="h1">📚 المنهج</h1>' +
      '<p class="lead">اختار صفك، وبعدين الوحدة اللي واقفين عندها، واللعبة بتتولّد من كلمات الوحدة دي وأسئلتها.</p>' +
      '<div class="mlist" id="mlist"></div></div>';
    app.innerHTML = html;
    document.getElementById('bk').addEventListener('click', function () { nav(''); });
    var list = document.getElementById('mlist');
    LADDER.forEach(function (st) {
      var head = el('<div class="mstage"><b>' + esc(st.ar) + '</b><span>' + esc(st.en) + '</span></div>');
      list.appendChild(head);
      st.ids.forEach(function (id) {
        var g = gradeById(id);
        if (!g) return;
        var b = el('<button class="mgrade" type="button"><span class="mgico">' + (window.ART ? ART.grade(g.id) : '📚') + '</span>' +
          '<span class="mgtxt"><b>' + esc(g.ar) + (g.tag ? ' <i class="gtag">' + esc(g.tag) + '</i>' : '') + '</b>' +
          '<small>' + esc(g.en) + '</small></span><i class="cnt" data-g="' + g.id + '"></i><span class="mgo">›</span></button>');
        b.addEventListener('click', function () { nav('#/m/' + g.id); });
        list.appendChild(b);
      });
    });
    var extra = el('<button class="mgrade mfound" type="button"><span class="mgico">🧱</span>' +
      '<span class="mgtxt"><b>تأسيس</b><small>Foundations · من الصفر</small></span><span class="mgo">›</span></button>');
    extra.addEventListener('click', function () { nav('#/f'); });
    list.appendChild(extra);
    loadIndex(function (ix) {
      if (!ix) return;
      GRADES.forEach(function (g) {
        var c = ix.g[g.id] || { w: 0, q: 0 };
        Array.prototype.forEach.call(list.querySelectorAll('.cnt[data-g="' + g.id + '"]'), function (slot) {
          slot.textContent = (c.w ? c.w + ' كلمة' : '') + (c.w && c.q ? ' · ' : '') + (c.q ? c.q + ' سؤال' : '');
        });
      });
    });
  }

  function gradeUnits(gid) {
    var g = gradeById(gid);
    if (!g) { nav('#/m'); return; }
    app.innerHTML = '<div class="screen"><div class="loading"><span class="spin"></span></div></div>';
    loadGrade(gid, function (d) {
      var c = counts(d);
      var html = '<div class="screen">' +
        '<button class="back" type="button" id="bk">→ المنهج</button>' +
        '<h1 class="h1">' + (window.ART ? ART.grade(g.id) : '📚') + ' ' + esc(g.ar) + '</h1>' +
        '<p class="lead">' + esc(g.en) + ' · ' + c.w + ' كلمة' + (c.q ? ' · ' + c.q + ' سؤال من بنك الأسئلة' : '') + '</p>' +
        '<h2 class="h2">الوحدات <span class="en">units</span></h2>' +
        '<div class="units-list" id="ul"></div>' +
        '<div class="row" style="margin-top:16px"><a class="btn primary" href="#/g/' + gid + '">العب على المنهج كله 🎮</a></div>' +
        '</div>';
      app.innerHTML = html;
      document.getElementById('bk').addEventListener('click', function () { nav('#/m'); });
      var ul = document.getElementById('ul');
      d.units.forEach(function (u, i) {
        var w = (u.w || []).length, q = (u.q || []).length;
        var uico = (window.ART && ART.cat(u.c) !== '📚') ? ART.cat(u.c) : ['📘', '📗', '📙', '📕', '📒', '📓'][i % 6];
        var b = el('<button class="unitcard" type="button">' +
          '<span class="uico">' + uico + '</span>' +
          '<span class="utxt"><b>' + esc(u.t) + '</b><small>' + w + ' كلمة' + (q ? ' · ' + q + ' سؤال' : '') + '</small></span>' +
          '<span class="ugo">العب ›</span></button>');
        b.addEventListener('click', function () { nav('#/m/' + gid + '/' + i); });
        ul.appendChild(b);
      });
    }, function () {
      app.innerHTML = '<div class="screen"><p class="empty">مش عارف أحمّل المنهج.</p></div>';
    });
  }

  function showShare(cfg, host) {
    var link = location.origin + location.pathname + '#p=' + GE.encode(cfg);
    var g = gradeById(cfg.g), t = tplByKey(cfg.type);
    var txt = 'لعبة ' + t.ar + ' — ' + glabel(g, cfg.f) + '\n' + link;
    host.innerHTML = '<div class="sharebox">' +
      '<div class="lab">لينك اللعبة — ابعته للطلبة، بيفتح على الموبايل على طول</div>' +
      '<textarea class="link" id="lk" readonly rows="2"></textarea>' +
      '<div class="row" style="margin-top:10px">' +
        '<button class="btn sm" type="button" id="cp">انسخ اللينك</button>' +
        '<a class="btn sm primary" id="wa" target="_blank" rel="noopener">واتساب</a>' +
      '</div>' +
      '<div class="row" style="margin-top:8px">' +
        '<button class="btn sm ghost" type="button" id="pv">جرّبها أنت الأول ▶</button>' +
      '</div></div>';
    var lk = document.getElementById('lk');
    lk.value = link;
    document.getElementById('wa').setAttribute('href', 'https://wa.me/?text=' + encodeURIComponent(txt));
    document.getElementById('cp').addEventListener('click', function () {
      lk.select(); lk.setSelectionRange(0, 99999);
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      if (ok) { toast('اتنسخ ✓'); return; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(link).then(function () { toast('اتنسخ ✓'); }, function () { toast('اضغط مطول على اللينك وانسه'); });
      } else toast('اضغط مطول على اللينك وانسه');
    });
    document.getElementById('pv').addEventListener('click', function () { nav('#p=' + GE.encode(cfg)); });
    host.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  /* ---------- student: intro ---------- */
  function playScreen(payload) {
    var cfg = GE.decode(payload);
    if (!cfg) {
      app.innerHTML = '<div class="screen"><p class="empty">اللينك مش مظبوط. اطلب اللينك من مستر محمد تاني.</p></div>';
      return;
    }
    app.innerHTML = '<div class="screen"><div class="loading"><span class="spin"></span></div></div>';
    loadGrade(cfg.g, function (d) {
      var game = GE.buildGame(d, cfg);
      var g = gradeById(cfg.g), t = tplByKey(cfg.type);
      if (!game.ok) {
        app.innerHTML = '<div class="screen"><div class="card"><p class="prompt ar">اللعبة دي مفيهاش أسئلة كفاية 😅</p><p class="hint">جرّب لعبة تانية.</p></div></div>';
        return;
      }
      var total = GE.itemCount(game);
      /* pull the pronunciation clips for this game's words while the student reads the intro */
      var words = [];
      (game.items || []).forEach(function (it) { if (it.word) words.push(it.word); else if (it.prompt) words.push(it.prompt); });
      (game.rounds || []).forEach(function (rd) { (rd || []).forEach(function (pr) { if (pr && pr.en) words.push(pr.en); }); });
      warmAudio(words);
      var unitName = (cfg.units && cfg.units.length === 1 && d.units[cfg.units[0]]) ? d.units[cfg.units[0]].t : '';
      app.innerHTML = '<div class="screen">' +
        '<div class="card" style="text-align:center">' +
          '<img src="logo.png" alt="" width="92" height="92" style="border-radius:50%;border:3px solid #d21d2b">' +
          '<h1 class="h1" style="margin-top:12px">' + t.ico + ' ' + esc(t.ar) + '</h1>' +
          (unitName ? '<div class="uname">' + esc(unitName) + '</div>' : '') +
          '<p class="lead" style="margin:6px 0 0">' + esc(glabel(g, cfg.f)) + ' · ' + (g.kids ? (cfg.f ? 'كلمات عمر' : 'كلمات أولى') : (cfg.src === 'q' && cfg.type === 'quiz' ? 'أسئلة من بنك الأسئلة' : 'كلمات المنهج')) + ' · ' + total + ' ' + (game.kind === 'match' ? 'جولة' : 'سؤال') + '</p>' +
          '<div class="actions"><button class="btn primary" type="button" id="go">يلا نبدأ 🚀</button></div>' +
          '<p class="hint" style="margin-top:12px">مستر محمد صلاح · ' + PHONE_LOCAL + '</p>' +
        '</div></div>';
      document.getElementById('go').addEventListener('click', function () {
        startGame(cfg, game, d);
      });
    }, function () {
      app.innerHTML = '<div class="screen"><div class="card" style="text-align:center">' +
        '<p class="prompt ar">النت واقع شوية</p>' +
        '<p class="hint">اللعبة محتاجة تحميل بسيط. جرّب تاني.</p>' +
        '<div class="actions"><button class="btn primary" type="button" id="rt">جرّب تاني 🔄</button></div></div></div>';
      document.getElementById('rt').addEventListener('click', function () { playScreen(payload); });
    });
  }

  /* ---------- shell ---------- */
  function shell(cfg, total) {
    var g = gradeById(cfg.g), t = tplByKey(cfg.type);
    app.innerHTML = '<div class="screen' + (g && g.kids ? ' kids' : '') + '">' +
      '<div class="gtop"><span class="meta">' + esc(glabel(g, cfg.f)) + ' · ' + esc(t.ar) + '</span>' +
      '<span class="score" id="sc" dir="ltr">0 / 0</span></div>' +
      '<div class="progress"><i id="pg" style="width:0%"></i></div>' +
      '<div id="stage"></div></div>';
    var ui = {
      stage: document.getElementById('stage'),
      setScore: function (n) { document.getElementById('sc').textContent = ar(n) + ' / ' + ar(total); },
      setProgress: function (d) {
        document.getElementById('pg').style.width = Math.round(d / total * 100) + '%';
        if (window.XR && window.XR.midMaybe) XR.midMaybe(d, total);
      }
    };
    ui.setScore(0);
    return ui;
  }
  function ar(n) { return String(n); }

  /* every answer in a paid level is settled on the server:
     a right one pays coins, a wrong one costs them (never below zero) */
  function coinHit(cfg, idx, ok) {
    if (!cfg || !cfg.run || !window.ECO) return;
    ECO.answer(cfg.run, idx, !!ok, function () { if (window.ECO) ECO.hud(); });
  }

  /* ---------- result ---------- */
  function finish(cfg, score, total, ui, wrong) {
    if (cfg && cfg.test && window.XR && XR.testDone) { XR.testDone(cfg, score, total); return; }
    if (cfg && cfg.lvl && window.LV && LV.finish) { LV.finish(cfg, score, total, wrong); return; }
    var pct = total ? Math.round(score / total * 100) : 0;
    var st = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 50 ? 1 : 0;
    starsBest(cfg.g + ':' + cfg.type, st);
    if (cfg.g === 'found' && cfg.units && cfg.units.length === 1) markFound(cfg.units[0]);
    var msg = pct >= 90 ? 'ممتاز! 🌟' : pct >= 70 ? 'حلو جداً 👏' : pct >= 50 ? 'كويس، كمّل 💪' : 'جرّب تاني، هتقدر 🔁';
    var g = gradeById(cfg.g), t = tplByKey(cfg.type);
    var share = 'لعبت ' + t.ar + ' (' + glabel(g, cfg.f) + ') وجبت ' + score + ' من ' + total + ' — مستر محمد صلاح';
    var starHtml = '';
    for (var si = 0; si < 3; si++) starHtml += '<span class="' + (si < st ? 'on' : '') + '">★</span>';
    var wrongs = (wrong || []).slice(0, 6);
    var rev = '';
    if (wrongs.length) {
      rev = '<div class="review"><div class="rev-t">راجع دول 👇</div>' +
        wrongs.map(function (x) {
          return '<div class="rev-row"><span class="rev-q">' + esc(x.q) + sayBtn(x.q) + '</span><span class="rev-a">' + esc(x.a) + '</span></div>';
        }).join('') + '</div>';
    }
    var next = '';
    if (cfg.g === 'found' && cfg.units && cfg.units.length === 1) {
      var nxt = cfg.units[0] + 1;
      if (nxt < 5) next += '<a class="btn primary" href="#/f/' + nxt + '" style="margin-top:9px">المرحلة الجاية ›</a>';
      next += '<a class="btn ghost" href="#/f" style="margin-top:9px">كل مراحل التأسيس ›</a>';
    }
    app.innerHTML = '<div class="screen"><div class="card result">' +
      '<img class="rlogo" src="logo.png" alt="" width="66" height="66">' +
      '<div class="rstars">' + starHtml + '</div>' +
      '<div class="big" dir="ltr">' + ar(score) + ' / ' + ar(total) + '</div>' +
      '<div class="of">' + ar(pct) + '% صح</div>' +
      '<div class="msg">' + msg + '</div>' +
      rev +
      '<div class="actions">' +
        '<button class="btn primary" type="button" id="again">العب تاني 🔁</button>' +
        '<button class="btn ghost" type="button" id="fresh" style="color:#1b2a4a;background:#eef2f8;border-color:#dbe3ef">لعبة جديدة 🎲</button>' +
        '<a class="btn" id="wasend" style="background:#25d366;color:#fff" target="_blank" rel="noopener">ابعت نتيجتك لمستر محمد</a>' +
        next +
      '</div>' +
      '<p class="hint" style="margin-top:14px">مستر محمد صلاح · ' + PHONE_LOCAL + '</p>' +
      '</div></div>';
    document.getElementById('wasend').setAttribute('href', WA_SEND + encodeURIComponent(share));
    document.getElementById('again').addEventListener('click', function () {
      nav('#p=' + GE.encode(cfg));
    });
    document.getElementById('fresh').addEventListener('click', function () {
      var c2 = { g: cfg.g, type: cfg.type, seed: seedNow(), units: cfg.units, src: cfg.src, n: cfg.n, f: cfg.f };
      nav('#p=' + GE.encode(c2));
    });
  }

  /* ---------- quiz ---------- */
  function quizGame(cfg, game, ui) {
    var i = 0, score = 0, locked = false, wrong = [];
    function draw() {
      var it = game.items[i];
      ui.setProgress(i);
      var isQ = !!it.plain;
      var html = '<div class="card">' +
        '<div class="prompt' + (isQ ? ' q' : '') + '">' + (isQ ? '' : pic(it.prompt)) + esc(it.prompt) + (isQ ? '' : sayBtn(it.prompt)) +
        (!isQ && it.sub ? '<span class="pos">' + esc(POS[it.sub] || it.sub) + '</span>' : '') + '</div>' +
        '<div class="options" id="opts"></div></div>';
      ui.stage.innerHTML = html;
      var box = document.getElementById('opts');
      var keys = ['أ', 'ب', 'ج', 'د', 'هـ'];
      it.options.forEach(function (o, idx) {
        var b = el('<button class="opt" type="button"><span class="k">' + keys[idx] + '</span><span>' + esc(o) + '</span></button>');
        b.addEventListener('click', function () {
          if (locked) return;
          locked = true;
          var ok = idx === it.answer;
          var all = box.querySelectorAll('.opt');
          Array.prototype.forEach.call(all, function (x, j) {
            if (j === it.answer) x.classList.add('right');
            else if (j === idx) x.classList.add('wrong');
            else x.classList.add('dim');
          });
          if (ok) score++;
          else wrong.push({ q: it.prompt, a: it.options[it.answer] });
          coinHit(cfg, i, ok);
          ui.setScore(score);
          setTimeout(function () {
            locked = false; i++;
            if (i >= game.items.length) finish(cfg, score, game.items.length, ui, wrong);
            else draw();
          }, ok ? 650 : 1250);
        });
        box.appendChild(b);
      });
    }
    draw();
  }

  /* ---------- true / false ---------- */
  function tfGame(cfg, game, ui) {
    var i = 0, score = 0, locked = false, wrong = [];
    function draw() {
      var it = game.items[i];
      ui.setProgress(i);
      ui.stage.innerHTML = '<div class="card">' +
        '<div class="prompt">' + pic(it.word) + esc(it.word) + sayBtn(it.word) + '</div>' +
        '<div class="hint" style="font-size:19px;color:#1b2a4a;margin-top:10px">' + esc(it.meaning) + '</div>' +
        '<div class="tf-row"><button class="tf yes" type="button" id="yes">صح ✓</button>' +
        '<button class="tf no" type="button" id="no">خطأ ✗</button></div></div>';
      function answer(says) {
        if (locked) return;
        locked = true;
        var ok = (says === it.ok);
        coinHit(cfg, i, ok);
        if (ok) score++;
        else wrong.push({ q: it.word + ' — ' + it.meaning, a: it.ok ? 'صح ✓' : 'خطأ ✗' });
        ui.setScore(score);
        var btn = document.getElementById(says ? 'yes' : 'no');
        btn.style.outline = '4px solid ' + (ok ? '#22a06b' : '#d21d2b');
        var hint = el('<div class="hint" style="margin-top:14px;font-weight:900;color:' + (ok ? '#22a06b' : '#d21d2b') + '">' + (ok ? 'صح ✓' : 'الإجابة الصح: ' + (it.ok ? 'صح' : 'خطأ')) + '</div>');
        ui.stage.querySelector('.card').appendChild(hint);
        setTimeout(function () {
          locked = false; i++;
          if (i >= game.items.length) finish(cfg, score, game.items.length, ui, wrong);
          else draw();
        }, ok ? 700 : 1300);
      }
      document.getElementById('yes').addEventListener('click', function () { answer(true); });
      document.getElementById('no').addEventListener('click', function () { answer(false); });
    }
    draw();
  }

  /* ---------- match up ---------- */
  function matchGame(cfg, game, ui) {
    var r = 0, score = 0, sel = null, left = [];
    function draw() {
      var pairs = game.rounds[r];
      left = pairs.map(function (p, i) { return { p: p, i: i, done: false }; });
      var right = GE._shuffle(pairs.map(function (p, i) { return { p: p, i: i }; }), GE._mulberry32((cfg.seed || 1) + r * 7 + 1));
      ui.setProgress(r);
      ui.stage.innerHTML = '<div class="card"><div class="hint" style="margin:0 0 10px">وصّل الكلمة بمعناها</div>' +
        '<div class="matchwrap"><div class="mcol" id="mleft"></div><div class="mcol" id="mright"></div></div></div>';
      var L = document.getElementById('mleft'), R = document.getElementById('mright');
      left.forEach(function (x) {
        var b = el('<button class="mcell" type="button" data-i="' + x.i + '">' + picI(x.p.en) + esc(x.p.en) + '</button>');
        b.addEventListener('click', function () {
          if (b.classList.contains('done')) return;
          Array.prototype.forEach.call(L.children, function (c) { c.classList.remove('sel'); });
          b.classList.add('sel');
          speak(x.p.en);
          sel = { side: 'l', i: x.i, node: b };
        });
        L.appendChild(b);
      });
      right.forEach(function (x) {
        var b = el('<button class="mcell ar" type="button" data-i="' + x.i + '">' + esc(x.p.ar) + '</button>');
        b.addEventListener('click', function () {
          if (b.classList.contains('done')) return;
          if (!sel || sel.side !== 'l') { toast('اختار الكلمة الأول'); return; }
          var ok = sel.i === x.i;
          if (ok) {
            b.classList.add('done'); sel.node.classList.add('done'); sel.node.classList.remove('sel');
            score++;
            var doneCount = L.querySelectorAll('.done').length;
            sel = null;
            ui.setScore(score);
            if (doneCount === left.length) {
              setTimeout(function () {
                r++;
                if (r >= game.rounds.length) finish(cfg, score, game.rounds.length * 4, ui);
                else draw();
              }, 520);
            }
          } else {
            b.classList.add('bad');
            setTimeout(function () { b.classList.remove('bad'); }, 320);
            sel.node.classList.remove('sel');
            sel = null;
          }
        });
        R.appendChild(b);
      });
    }
    draw();
  }

  /* ---------- anagram ---------- */
  function anagramGame(cfg, game, ui) {
    var i = 0, score = 0, busy = false;
    function draw() {
      var it = game.items[i];
      ui.setProgress(i);
      var slots = [], used = {};
      ui.stage.innerHTML = '<div class="card">' +
        pic(it.word) +
        '<div class="hint" style="margin:0 0 4px">رتّب الحروف · <b style="color:#1b2a4a;font-size:16px">' + esc(it.hint) + '</b></div>' +
        '<div class="slot" id="slot"></div>' +
        '<div class="letters" id="letters"></div>' +
        '<div class="row" style="margin-top:14px"><button class="btn ghost sm" type="button" id="clr" style="color:#1b2a4a;background:#eef2f8;border-color:#dbe3ef">مسح</button></div>' +
        '</div>';
      var slotBox = document.getElementById('slot'), letBox = document.getElementById('letters');
      function renderSlot() {
        slotBox.innerHTML = '';
        if (!slots.length) slotBox.innerHTML = '<span style="color:#9aa8bd;font-size:13px">اضغط الحروف بالترتيب</span>';
        slots.forEach(function (s, k) {
          var t = el('<button class="tile in-slot" type="button">' + esc(s.ch) + '</button>');
          t.addEventListener('click', function () {
            if (busy) return;
            slots.splice(k, 1);
            delete used[s.key];
            renderSlot(); renderLetters();
          });
          slotBox.appendChild(t);
        });
      }
      function renderLetters() {
        letBox.innerHTML = '';
        it.letters.forEach(function (ch, k) {
          var t = el('<button class="tile' + (used[k] ? ' used' : '') + '" type="button">' + esc(ch) + '</button>');
          t.addEventListener('click', function () {
            if (busy || used[k]) return;
            used[k] = 1; slots.push({ ch: ch, key: k });
            renderSlot(); renderLetters();
            if (slots.length === it.letters.length) check();
          });
          letBox.appendChild(t);
        });
      }
      function check() {
        var built = slots.map(function (s) { return s.ch; }).join('').toLowerCase();
        var target = it.word.toLowerCase();
        if (built === target) {
          busy = true;
          slotBox.classList.add('good');
          score++;
          ui.setScore(score);
          setTimeout(function () {
            busy = false; i++;
            if (i >= game.items.length) finish(cfg, score, game.items.length, ui);
            else draw();
          }, 750);
        } else {
          busy = true;
          slotBox.classList.add('bad');
          setTimeout(function () {
            slotBox.classList.remove('bad');
            slots = []; used = {};
            busy = false;
            renderSlot(); renderLetters();
          }, 520);
        }
      }
      document.getElementById('clr').addEventListener('click', function () {
        if (busy) return;
        slots = []; used = {}; renderSlot(); renderLetters();
      });
      renderSlot(); renderLetters();
    }
    draw();
  }

  /* ---------- wheel ---------- */
  function wheelGame(cfg, game, ui) {
    var items = game.items, used = [], score = 0, rot = 0, spinning = false;
    var rnd = GE._mulberry32((cfg.seed || 1) * 3 + 11);
    ui.stage.innerHTML = '<div class="wheel-wrap"><div class="pointer"></div><div class="wheel" id="wh"><div class="hub">لف</div></div></div>' +
      '<div class="row" style="margin-top:16px"><button class="btn primary" type="button" id="spin">لف العجلة 🎡</button></div>' +
      '<div id="wcard"></div>';
    var wh = document.getElementById('wh');
    items.forEach(function (it, i) {
      var a = i * (360 / items.length) + (180 / items.length);
      var s = el('<span class="seg" style="transform:rotate(' + (a - 90) + 'deg) translate(46px,-6px)">' + esc(it.word) + '</span>');
      wh.appendChild(s);
    });
    function left() { return items.filter(function (x, i) { return used.indexOf(i) < 0; }); }
    document.getElementById('spin').addEventListener('click', function () {
      if (spinning) return;
      var avail = [];
      items.forEach(function (x, i) { if (used.indexOf(i) < 0) avail.push(i); });
      if (!avail.length) { toast('خلصت كل الكلمات'); finish(cfg, score, items.length, ui); return; }
      spinning = true;
      var idx = avail[Math.floor(rnd() * avail.length)];
      var seg = 360 / items.length;
      var target = -(idx * seg + seg / 2);
      var base = Math.ceil(rot / 360) * 360;
      rot = base + 1440 + ((target % 360) + 360) % 360;
      wh.style.transform = 'rotate(' + rot + 'deg)';
      setTimeout(function () {
        spinning = false;
        used.push(idx);
        ui.setProgress(used.length);
        var it = items[idx];
        var card = document.getElementById('wcard');
        card.innerHTML = '<div class="card wheel-card" style="text-align:center">' +
          '<div class="prompt">' + pic(it.word) + esc(it.word) + '</div>' +
          '<div id="mean" style="display:none" class="hint" style="font-size:18px">' + esc(it.meaning) + '</div>' +
          '<div class="actions" id="acts"><button class="btn ghost" type="button" id="rev" style="color:#1b2a4a;background:#eef2f8;border-color:#dbe3ef">شوف المعنى 👀</button></div></div>';
        document.getElementById('rev').addEventListener('click', function () {
          var m = document.getElementById('mean');
          m.style.display = 'block'; m.style.color = '#1b2a4a'; m.style.fontSize = '18px';
          document.getElementById('acts').innerHTML = '<div class="row"><button class="btn sm" type="button" id="no" style="background:#fdecee;color:#8d111b">مش عارف</button><button class="btn sm primary" type="button" id="yes">عرفت ✓</button></div>';
          document.getElementById('yes').addEventListener('click', function () {
            score++; ui.setScore(score);
            card.innerHTML = '';
            if (used.length >= items.length) finish(cfg, score, items.length, ui);
          });
          document.getElementById('no').addEventListener('click', function () {
            card.innerHTML = '';
            if (used.length >= items.length) finish(cfg, score, items.length, ui);
          });
        });
      }, 3500);
    });
  }

  /* ---------- open the box ---------- */
  function boxGame(cfg, game, ui) {
    var items = game.items, opened = {}, score = 0;
    ui.stage.innerHTML = '<div class="boxgrid" id="boxes"></div><div id="bcard"></div>';
    var box = document.getElementById('boxes');
    items.forEach(function (it, i) {
      var b = el('<button class="box" type="button">' + (i + 1) + '</button>');
      b.addEventListener('click', function () {
        if (opened[i]) return;
        opened[i] = 1; b.classList.add('open');
        ui.setProgress(Object.keys(opened).length);
        var card = document.getElementById('bcard');
        card.innerHTML = '<div class="card" style="margin-top:14px;text-align:center">' +
          '<div class="prompt">' + pic(it.word) + esc(it.word) + sayBtn(it.word) + '</div>' +
          '<div id="bm" style="display:none;color:#1b2a4a;font-size:19px;font-weight:800;margin-top:10px">' + esc(it.meaning) + '</div>' +
          '<div class="actions" id="bacts"><button class="btn ghost" type="button" id="brev" style="color:#1b2a4a;background:#eef2f8;border-color:#dbe3ef">شوف المعنى 👀</button></div></div>';
        document.getElementById('brev').addEventListener('click', function () {
          document.getElementById('bm').style.display = 'block';
          document.getElementById('bacts').innerHTML = '<div class="row"><button class="btn sm" type="button" id="bno" style="background:#fdecee;color:#8d111b">مش عارف</button><button class="btn sm primary" type="button" id="byes">عرفت ✓</button></div>';
          document.getElementById('byes').addEventListener('click', function () {
            score++; ui.setScore(score); card.innerHTML = '';
            if (Object.keys(opened).length >= items.length) finish(cfg, score, items.length, ui);
          });
          document.getElementById('bno').addEventListener('click', function () {
            b.classList.add('miss'); card.innerHTML = '';
            if (Object.keys(opened).length >= items.length) finish(cfg, score, items.length, ui);
          });
        });
      });
      box.appendChild(b);
    });
  }

  /* ---------- group sort ---------- */
  function sortGame(cfg, game, ui) {
    var i = 0, score = 0, locked = false, wrong = [];
    function draw() {
      var it = game.items[i];
      ui.setProgress(i);
      ui.stage.innerHTML = '<div class="card">' +
        '<div class="prompt">' + pic(it.word) + esc(it.word) + '</div>' +
        '<div class="hint">' + esc(it.meaning) + '</div></div>' +
        '<div class="sort-btns" id="sb"></div>';
      var sb = document.getElementById('sb');
      game.buckets.forEach(function (b) {
        var btn = el('<button class="sbtn" type="button" data-k="' + b.key + '">' + esc(b.ar) + '<small>' + esc(b.en) + '</small></button>');
        btn.addEventListener('click', function () {
          if (locked) return;
          locked = true;
          var ok = b.key === it.pos;
          if (ok) { score++; btn.classList.add('right'); }
          else {
            var bk = it.pos;
            game.buckets.forEach(function (bb) { if (bb.key === it.pos) bk = bb.ar; });
            wrong.push({ q: it.word + ' — ' + it.meaning, a: bk });
            btn.classList.add('wrong');
            var right = sb.querySelector('[data-k="' + it.pos + '"]');
            if (right) right.classList.add('right');
          }
          ui.setScore(score);
          setTimeout(function () {
            locked = false; i++;
            if (i >= game.items.length) finish(cfg, score, game.items.length, ui, wrong);
            else draw();
          }, ok ? 600 : 1250);
        });
        sb.appendChild(btn);
      });
    }
    draw();
  }

  /* ---------- crossword ---------- */
  function crosswordGame(cfg, game, ui) {
    var cw = game.cw, words = cw.words, solved = false;
    var map = {};
    cw.cells.forEach(function (cl) { map[cl.r + ',' + cl.c] = cl; });
    var html = '<div class="card cwg">' +
      '<div class="hint" style="margin:0 0 8px">اقرا المعنى بالعربي واكتب الكلمة الإنجليزية</div>' +
      '<div class="cw-grid" id="cwg" dir="ltr" style="grid-template-columns:repeat(' + cw.cols + ',1fr)"></div>' +
      '<div class="cw-clues" id="cwcl">' + words.map(function (w) {
        return '<div class="cw-clue"><b>' + ar(w.num) + '.</b> <span>' + esc(w.clue) + '</span>' +
          '<small>' + (w.dir === 'H' ? 'أفقي ←' : 'رأسي ↓') + ' · ' + ar(w.word.length) + ' حروف</small></div>';
      }).join('') + '</div>' +
      '<div class="row" style="margin-top:12px"><button class="btn primary" type="button" id="cwgo">تأكيد الإجابات</button></div>' +
      '<div class="hint" id="cwh" style="margin-top:10px;font-weight:900"></div></div>';
    ui.stage.innerHTML = html;
    ui.setProgress(0);

    var gridEl = document.getElementById('cwg');
    for (var r = 0; r < cw.rows; r++) {
      for (var c = 0; c < cw.cols; c++) {
        var cl = map[r + ',' + c];
        if (!cl) { gridEl.appendChild(el('<span class="cw-blank"></span>')); continue; }
        var box = el('<span class="cw-box"><input class="cw-cell" type="text" maxlength="1" dir="ltr" ' +
          'inputmode="text" autocapitalize="characters" autocorrect="off" spellcheck="false" ' +
          'data-r="' + r + '" data-c="' + c + '" aria-label="' + esc(cl.letter) + '">' +
          (cl.num ? '<i class="cw-num">' + ar(cl.num) + '</i>' : '') + '</span>');
        gridEl.appendChild(box);
      }
    }
    var inputs = gridEl.querySelectorAll('.cw-cell');

    function at(r, c) {
      for (var i = 0; i < inputs.length; i++) {
        if (Number(inputs[i].getAttribute('data-r')) === r && Number(inputs[i].getAttribute('data-c')) === c) return inputs[i];
      }
      return null;
    }
    function wordAt(r, c) {
      var h = null, v = null;
      words.forEach(function (w) {
        if (w.dir === 'H' && w.row === r && c >= w.col && c < w.col + w.word.length) h = h || w;
        if (w.dir === 'V' && w.col === c && r >= w.row && r < w.row + w.word.length) v = v || w;
      });
      return h || v;
    }
    Array.prototype.forEach.call(inputs, function (inp) {
      inp.addEventListener('focus', function () {
        Array.prototype.forEach.call(inputs, function (x) { x.classList.remove('cur'); });
        inp.classList.add('cur');
      });
      inp.addEventListener('input', function () {
        var v = (inp.value || '').replace(/[^A-Za-z]/g, '').toUpperCase();
        inp.value = v;
        if (!v) return;
        var r = Number(inp.getAttribute('data-r')), c = Number(inp.getAttribute('data-c'));
        var w = wordAt(r, c);
        if (!w) return;
        var nr = w.dir === 'V' ? r + 1 : r, nc = w.dir === 'H' ? c + 1 : c;
        var nx = at(nr, nc);
        if (nx) { try { nx.focus(); } catch (e) {} }
      });
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Backspace' && !inp.value) {
          var r = Number(inp.getAttribute('data-r')), c = Number(inp.getAttribute('data-c'));
          var w = wordAt(r, c);
          if (!w) return;
          var pr = w.dir === 'V' ? r - 1 : r, pc = w.dir === 'H' ? c - 1 : c;
          var pv = at(pr, pc);
          if (pv) { try { pv.focus(); } catch (er) {} }
        }
      });
    });

    document.getElementById('cwgo').addEventListener('click', function () {
      if (solved) return;
      solved = true;
      var vals = {};
      Array.prototype.forEach.call(inputs, function (inp) {
        vals[inp.getAttribute('data-r') + ',' + inp.getAttribute('data-c')] = (inp.value || '').toUpperCase();
      });
      var okWords = 0, wrong = [];
      words.forEach(function (w) {
        var got = '';
        for (var i = 0; i < w.word.length; i++) {
          var rr = w.dir === 'H' ? w.row : w.row + i;
          var cc = w.dir === 'H' ? w.col + i : w.col;
          got += vals[rr + ',' + cc] || '';
        }
        if (got === w.word) okWords++; else wrong.push({ q: w.display, a: w.clue });
      });
      Array.prototype.forEach.call(inputs, function (inp) {
        var cl2 = map[inp.getAttribute('data-r') + ',' + inp.getAttribute('data-c')];
        if (!cl2) return;
        var good = (inp.value || '').toUpperCase() === cl2.letter;
        inp.classList.remove('cur');
        inp.classList.add(good ? 'good' : 'bad');
        inp.value = cl2.letter;
        inp.disabled = true;
      });
      ui.setScore(okWords);
      document.getElementById('cwh').textContent = okWords === words.length
        ? 'كل الكلمات صح ✓'
        : 'الصح: ' + ar(okWords) + ' من ' + ar(words.length) + ' — شوف الحل فوق';
      setTimeout(function () { finish(cfg, okWords, words.length, ui, wrong); }, 2200);
    });
  }

  /* ---------- picture -> write the word ---------- */
  function picGame(cfg, game, ui) {
    var i = 0, score = 0, wrong = [];
    function lev(a, b) {
      a = String(a); b = String(b);
      var m = a.length, n = b.length, prev = [], cur = [], x, y;
      for (y = 0; y <= n; y++) prev[y] = y;
      for (x = 1; x <= m; x++) {
        cur[0] = x;
        for (y = 1; y <= n; y++) {
          cur[y] = Math.min(prev[y] + 1, cur[y - 1] + 1, prev[y - 1] + (a.charAt(x - 1) === b.charAt(y - 1) ? 0 : 1));
        }
        for (y = 0; y <= n; y++) prev[y] = cur[y];
      }
      return prev[n];
    }
    function draw() {
      var it = game.items[i];
      ui.setProgress(i);
      ui.stage.innerHTML = '<div class="card picw">' +
        '<div class="hint" style="margin:0 0 6px">شوف الصورة واكتب اسمها بالإنجليزي</div>' +
        '<div class="pw-art" aria-hidden="true">' + it.emoji + '</div>' +
        '<input class="lis-in" id="pwin" dir="ltr" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="type the word">' +
        '<div class="row" style="margin-top:10px">' +
          '<button class="btn primary" type="button" id="pwgo">تأكيد</button>' +
          '<button class="btn ghost" type="button" id="pwsay" style="max-width:78px">🔊</button>' +
        '</div>' +
        '<div class="hint" id="pwh" style="margin-top:10px;font-weight:900"></div></div>';
      var inp = document.getElementById('pwin');
      try { inp.focus(); } catch (e) {}
      document.getElementById('pwsay').addEventListener('click', function () { speak(it.word); });
      var over = false;
      function check() {
        if (over) return;
        over = true;
        var v = String(inp.value || '').toLowerCase().replace(/[^a-z ]/g, '').replace(/\s+/g, ' ').trim();
        var t = String(it.word).toLowerCase().replace(/\s+/g, ' ').trim();
        var h = document.getElementById('pwh');
        if (v === t) {
          score++; ui.setScore(score);
          h.textContent = 'صح ✓';
          speak(it.word);
        } else if (t.length >= 4 && lev(v, t) === 1) {
          score++; ui.setScore(score);
          h.innerHTML = 'قريب جدًا ✓ — اكتبها كده: <span dir="ltr">' + esc(it.word) + '</span>';
          speak(it.word);
        } else {
          wrong.push({ q: it.word, a: it.meaning });
          h.innerHTML = 'الصح: <span dir="ltr">' + esc(it.word) + '</span>';
          speak(it.word);
        }
        setTimeout(function () { i++; if (i >= game.items.length) finish(cfg, score, game.items.length, ui, wrong); else draw(); }, (v === t) ? 700 : 1700);
      }
      document.getElementById('pwgo').addEventListener('click', check);
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); });
    }
    draw();
  }

  /* ---------- dispatch ---------- */
  function startGame(cfg, game, data) {
    var total = GE.itemCount(game);
    var ui = shell(cfg, total);
    if (game.kind === 'quiz') quizGame(cfg, game, ui);
    else if (game.kind === 'tf') tfGame(cfg, game, ui);
    else if (game.kind === 'match') matchGame(cfg, game, ui);
    else if (game.kind === 'anagram') anagramGame(cfg, game, ui);
    else if (game.kind === 'wheel') wheelGame(cfg, game, ui);
    else if (game.kind === 'box') boxGame(cfg, game, ui);
    else if (game.kind === 'sort') sortGame(cfg, game, ui);
    else if (game.kind === 'hangman') hangmanGame(cfg, game, ui);
    else if (game.kind === 'memory') memoryGame(cfg, game, ui);
    else if (game.kind === 'listen') listenGame(cfg, game, ui);
    else if (game.kind === 'scramble') scrambleGame(cfg, game, ui);
    else if (game.kind === 'gap') gapGame(cfg, game, ui);
    else if (game.kind === 'speed') speedGame(cfg, game, ui);
    else if (game.kind === 'crossword') crosswordGame(cfg, game, ui);
    else if (game.kind === 'picwrite') picGame(cfg, game, ui);
    else finish(cfg, 0, total, ui);
  }

  /* ---------- final revisions (his own PDFs) ---------- */
  function revScreen() {
    var order = [], by = {};
    REVS.forEach(function (r) {
      if (!by[r.g]) { by[r.g] = []; order.push(r.g); }
      by[r.g].push(r);
    });
    var html = '<div class="screen">' +
      '<a class="back" href="#/">→ رجوع</a>' +
      '<h1 class="h1">🏆 المراجعات النهائية</h1>' +
      '<p class="lead">final revisions</p>' +
      '<p class="note">مراجعات مستر محمد صلاح نفسه، لكل صف، ومكتوب على كل ملف المنهج والترم عشان متفتحش حاجة مش بتاعتك.</p>';
    order.forEach(function (g) {
      html += '<h2 class="h2">' + esc(g) + '</h2><div class="revlist">';
      by[g].forEach(function (r) {
        html += '<div class="revcard">' +
          '<div class="revtags"><span class="revtag">' + esc(r.track) + '</span>' +
          '<span class="revtag term">' + esc(r.term) + '</span></div>' +
          '<h3>' + esc(r.t) + '</h3>' +
          '<p>' + esc(r.d) + '</p>' +
          '<div class="revmeta">' + esc(r.m) + '</div>' +
          '<a class="btn primary" href="' + esc(r.u) + '" target="_blank" rel="noopener">افتح المراجعة</a>' +
          '</div>';
      });
      html += '</div>';
    });
    html += '<div class="row" style="margin-top:14px">' +
        '<a class="btn ghost" href="' + WA_SEND + encodeURIComponent('مساء الخير يا مستر، عايز مراجعة صفي') + '" target="_blank" rel="noopener">مش لاقي مراجعة صفك؟ كلّم المستر</a>' +
      '</div>' +
      '<div class="row" style="margin-top:9px"><a class="btn ghost" href="#/m">العب على المنهج 🎮</a></div>' +
      '</div>';
    app.innerHTML = html;
  }

  /* ---------- hangman ---------- */
  function hangmanGame(cfg, game, ui) {
    var i = 0, score = 0, wrong = [];
    var MAXMISS = 6;
    function draw() {
      var it = game.items[i];
      ui.setProgress(i);
      var word = String(it.word).toLowerCase();
      var guessed = {}, miss = 0, over = false;
      ui.stage.innerHTML = '<div class="card hg">' +
        '<div class="hg-clue">' + esc(it.meaning) + '</div>' +
        '<div class="hg-word" id="hgw" dir="ltr"></div>' +
        '<div class="hg-lives" id="hgl"></div>' +
        '<div class="hg-keys" id="hgk"></div>' +
        '<div class="hint" id="hgh" style="margin-top:10px;font-weight:900"></div></div>';
      var wEl = document.getElementById('hgw'), kEl = document.getElementById('hgk'), lEl = document.getElementById('hgl');
      function renderWord() {
        var out = '';
        for (var k = 0; k < word.length; k++) {
          var ch = word.charAt(k);
          if (ch === ' ') { out += '<span class="hg-sp"></span>'; continue; }
          out += '<span class="hg-l' + (guessed[ch] ? ' on' : '') + '">' + (guessed[ch] ? esc(ch) : '&nbsp;') + '</span>';
        }
        wEl.innerHTML = out;
        lEl.innerHTML = new Array(Math.max(0, MAXMISS - miss) + 1).join('❤️');
      }
      function end(win) {
        if (over) return;
        over = true;
        kEl.innerHTML = '';
        if (win) { score++; ui.setScore(score); document.getElementById('hgh').textContent = 'صح ✓ ' + it.word; speak(it.word); }
        else { wrong.push({ q: it.word, a: it.meaning }); document.getElementById('hgh').textContent = 'الكلمة: ' + it.word; }
        setTimeout(function () { i++; if (i >= game.items.length) finish(cfg, score, game.items.length, ui, wrong); else draw(); }, win ? 900 : 1700);
      }
      'abcdefghijklmnopqrstuvwxyz'.split('').forEach(function (ch) {
        var b = el('<button class="hg-k" type="button">' + ch.toUpperCase() + '</button>');
        b.addEventListener('click', function () {
          if (over || b.disabled) return;
          b.disabled = true;
          if (word.indexOf(ch) >= 0) {
            guessed[ch] = 1; b.classList.add('hit'); renderWord();
            var all = true;
            for (var k = 0; k < word.length; k++) { var c = word.charAt(k); if (c !== ' ' && !guessed[c]) { all = false; break; } }
            if (all) end(true);
          } else {
            miss++; b.classList.add('bad'); renderWord();
            if (miss >= MAXMISS) {
              for (var k2 = 0; k2 < word.length; k2++) { var c2 = word.charAt(k2); if (c2 !== ' ') guessed[c2] = 1; }
              renderWord(); end(false);
            }
          }
        });
        kEl.appendChild(b);
      });
      renderWord();
    }
    draw();
  }

  /* ---------- memory match ---------- */
  function memoryGame(cfg, game, ui) {
    var pairs = game.items || [], total = pairs.length;
    var cards = [];
    pairs.forEach(function (p, idx) {
      cards.push({ id: idx, face: p.en, lang: 'en' });
      cards.push({ id: idx, face: p.ar, lang: 'ar' });
    });
    cards = GE._shuffle(cards, GE._mulberry32((cfg.seed || 1) + 5));
    var score = 0, open = [], lock = false, wrong = [];
    ui.stage.innerHTML = '<div class="card"><div class="hint" style="margin:0 0 10px">اقلب كرتين ووصل الكلمة بمعناها</div>' +
      '<div class="memgrid" id="mem"></div></div>';
    var grid = document.getElementById('mem');
    cards.forEach(function (c) {
      var b = el('<button class="memcard" type="button"><span class="memface">?</span></button>');
      b.addEventListener('click', function () {
        if (lock || b.classList.contains('done') || b.classList.contains('open')) return;
        b.classList.add('open');
        b.querySelector('.memface').textContent = c.face;
        if (c.lang === 'en') speak(c.face);
        open.push({ b: b, c: c });
        if (open.length < 2) return;
        lock = true;
        var a = open[0], d = open[1];
        if (a.c.id === d.c.id && a.c.lang !== d.c.lang) {
          a.b.classList.add('done'); d.b.classList.add('done');
          score++; ui.setScore(score); open = []; lock = false;
          if (score === total) setTimeout(function () { finish(cfg, score, total, ui, wrong); }, 600);
        } else {
          var en = a.c.lang === 'en' ? a.c.face : d.c.face;
          var arw = a.c.lang === 'en' ? d.c.face : a.c.face;
          wrong.push({ q: en, a: arw });
          setTimeout(function () {
            [a.b, d.b].forEach(function (x) { x.classList.remove('open'); x.querySelector('.memface').textContent = '?'; });
            open = []; lock = false;
          }, 850);
        }
      });
      grid.appendChild(b);
    });
  }

  /* ---------- listen and type ---------- */
  function listenGame(cfg, game, ui) {
    var i = 0, score = 0, wrong = [];
    function draw() {
      var it = game.items[i];
      ui.setProgress(i);
      ui.stage.innerHTML = '<div class="card lis">' +
        '<div class="hint" style="margin:0 0 10px">اسمع الكلمة واكتبها</div>' +
        '<button class="bigsay" type="button" id="play2" aria-label="اسمع">🔊</button>' +
        '<input class="lis-in" id="lisin" dir="ltr" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="type the word">' +
        '<div class="row" style="margin-top:10px"><button class="btn primary" type="button" id="lisgo">تأكيد</button></div>' +
        '<div class="hint" id="lish" style="margin-top:10px;font-weight:900"></div></div>';
      document.getElementById('play2').addEventListener('click', function () { speak(it.word); });
      speak(it.word);
      var inp = document.getElementById('lisin');
      try { inp.focus(); } catch (e) {}
      var over = false;
      function check() {
        if (over) return;
        over = true;
        var v = inp.value.trim().toLowerCase().replace(/[^a-z ]/g, '').replace(/\s+/g, ' ');
        var t = String(it.word).trim().toLowerCase();
        var ok = v === t;
        if (ok) { score++; ui.setScore(score); document.getElementById('lish').textContent = 'صح ✓'; }
        else { wrong.push({ q: it.word, a: it.meaning }); document.getElementById('lish').textContent = 'الصح: ' + it.word; }
        setTimeout(function () { i++; if (i >= game.items.length) finish(cfg, score, game.items.length, ui, wrong); else draw(); }, ok ? 700 : 1600);
      }
      document.getElementById('lisgo').addEventListener('click', check);
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); });
    }
    draw();
  }

  /* ---------- sentence scramble ---------- */
  function scrambleGame(cfg, game, ui) {
    var i = 0, score = 0, wrong = [];
    function draw() {
      var it = game.items[i];
      ui.setProgress(i);
      var pool = GE._shuffle(it.words.slice(), GE._mulberry32((cfg.seed || 1) + i * 13));
      var placed = [];
      ui.stage.innerHTML = '<div class="card sc">' +
        '<div class="hint" style="margin:0 0 8px">رتّب الكلمات لتكوين الجملة</div>' +
        '<div class="sc-slot" id="scslot"></div>' +
        '<div class="sc-pool" id="scpool"></div>' +
        '<div class="hint" id="sch" style="margin-top:10px;font-weight:900"></div></div>';
      var slotEl = document.getElementById('scslot'), poolEl = document.getElementById('scpool');
      var done = false;
      function render() {
        slotEl.innerHTML = '';
        if (!placed.length) slotEl.innerHTML = '<span class="sc-ph">اضغط الكلمات بالترتيب</span>';
        placed.forEach(function (p, k) {
          var b = el('<button class="sc-word in" type="button" dir="ltr">' + esc(p.w) + '</button>');
          b.addEventListener('click', function () {
            if (done) return;
            pool[p.k] = p.w; placed.splice(k, 1); render();
          });
          slotEl.appendChild(b);
        });
        poolEl.innerHTML = '';
        pool.forEach(function (w, k) {
          if (w == null) return;
          var b = el('<button class="sc-word" type="button" dir="ltr">' + esc(w) + '</button>');
          b.addEventListener('click', function () {
            if (done) return;
            placed.push({ w: w, k: k }); pool[k] = null; render();
            if (placed.length === it.words.length) check();
          });
          poolEl.appendChild(b);
        });
      }
      function check() {
        done = true;
        var built = placed.map(function (p) { return p.w; }).join(' ').replace(/\s+/g, ' ').trim();
        var ok = built.toLowerCase() === it.sentence.toLowerCase();
        if (ok) { score++; ui.setScore(score); document.getElementById('sch').textContent = 'صح ✓'; }
        else {
          wrong.push({ q: it.sentence, a: it.answer });
          document.getElementById('sch').textContent = 'الصح: ' + it.sentence;
        }
        setTimeout(function () { i++; if (i >= game.items.length) finish(cfg, score, game.items.length, ui, wrong); else draw(); }, ok ? 900 : 1800);
      }
      render();
    }
    draw();
  }

  /* ---------- fill the gap ---------- */
  function gapGame(cfg, game, ui) {
    var i = 0, score = 0, wrong = [];
    function draw() {
      var it = game.items[i];
      ui.setProgress(i);
      ui.stage.innerHTML = '<div class="card gap">' +
        '<div class="gap-s" dir="ltr">' + esc(it.stem) + '</div>' +
        '<div class="chips" id="gapc"></div>' +
        '<div class="hint" id="gaph" style="margin-top:10px;font-weight:900"></div></div>';
      var box = document.getElementById('gapc'), done = false;
      it.options.forEach(function (o) {
        var b = el('<button class="chip" type="button" dir="ltr">' + esc(o) + '</button>');
        b.addEventListener('click', function () {
          if (done) return;
          done = true;
          var ok = o === it.answer;
          coinHit(cfg, i, ok);
          b.classList.add(ok ? 'on' : 'bad');
          if (ok) { score++; ui.setScore(score); document.getElementById('gaph').textContent = 'صح ✓'; }
          else { wrong.push({ q: it.stem, a: it.answer }); document.getElementById('gaph').textContent = 'الصح: ' + it.answer; }
          setTimeout(function () { i++; if (i >= game.items.length) finish(cfg, score, game.items.length, ui, wrong); else draw(); }, ok ? 700 : 1500);
        });
        box.appendChild(b);
      });
    }
    draw();
  }

  /* ---------- timed challenge ---------- */
  function speedGame(cfg, game, ui) {
    var i = 0, score = 0, wrong = [], timer = null, left = 0, locked = false;
    var LIMIT = 10;
    function clear() { if (timer) { clearInterval(timer); timer = null; } }
    function draw() {
      var it = game.items[i];
      ui.setProgress(i);
      ui.stage.innerHTML = '<div class="card sp">' +
        '<div class="sp-bar"><i id="spb" style="width:100%"></i></div>' +
        '<div class="prompt">' + pic(it.prompt) + esc(it.prompt) + sayBtn(it.prompt) + '</div>' +
        '<div class="options" id="opts"></div></div>';
      var box = document.getElementById('opts');
      locked = false;
      left = LIMIT * 10;
      clear();
      timer = setInterval(function () {
        left--;
        var bar = document.getElementById('spb');
        if (bar) bar.style.width = Math.max(0, left / (LIMIT * 10) * 100) + '%';
        if (left <= 0) { clear(); answer(-1); }
      }, 100);
      it.options.forEach(function (o, idx) {
        var b = el('<button class="opt" type="button"><span>' + esc(o) + '</span></button>');
        b.addEventListener('click', function () { answer(idx); });
        box.appendChild(b);
      });
      function answer(idx) {
        if (locked) return;
        locked = true; clear();
        var ok = idx === it.answer;
        coinHit(cfg, i, ok);
        var all = box.querySelectorAll('.opt');
        Array.prototype.forEach.call(all, function (x, j) {
          if (j === it.answer) x.classList.add('right');
          else if (j === idx) x.classList.add('wrong');
        });
        if (ok) { score++; ui.setScore(score); }
        else wrong.push({ q: it.prompt, a: it.options[it.answer] });
        setTimeout(function () { i++; if (i >= game.items.length) { clear(); finish(cfg, score, game.items.length, ui, wrong); } else draw(); }, ok ? 550 : 1100);
      }
    }
    draw();
  }

  /* ---------- router ---------- */  /* ---------- router ---------- */  /* ---------- router ---------- */
  function route() {
    if (gateLocked()) { gateScreen(); return; }
    var h = location.hash || '';
    if (window.XR && window.XR.route && XR.route(h)) { window.scrollTo(0, 0); return; }
    var m;
    if (h.indexOf('#p=') === 0) {
      playScreen(h.slice(3));
    } else if (h === '#/f') {
      foundationScreen();
    } else if ((m = h.match(/^#\/f\/(all|\d+)$/))) {
      if (m[1] === 'all') tplScreen('found'); else tplScreen('found', Number(m[1]), '#/f');
    } else if (h === '#/rev') {
      revScreen();
    } else if (h === '#/m') {
      manhagScreen();
    } else if ((m = h.match(/^#\/m\/([a-z0-9]+)\/(\d+)$/))) {
      tplScreen(m[1], Number(m[2]), '#/m/' + m[1]);
    } else if ((m = h.match(/^#\/m\/([a-z0-9]+)$/))) {
      gradeUnits(m[1]);
    } else if ((m = h.match(/^#\/g\/([a-z0-9]+)\/([a-z]+)\/(\d+)$/))) {
      var gid = m[1], ui2 = Number(m[3]);
      unitsScreen(gid, m[2], ui2, gid === 'found' ? ('#/f/' + ui2) : ('#/m/' + gid + '/' + ui2));
    } else if ((m = h.match(/^#\/g\/([a-z0-9]+)\/([a-z]+)$/))) {
      unitsScreen(m[1], m[2]);
    } else if ((m = h.match(/^#\/g\/([a-z0-9]+)$/))) {
      tplScreen(m[1]);
    } else if (h === '#/lv') {
      if (window.LV) LV.grades(); else home();
    } else if ((m = h.match(/^#\/lv\/([a-z0-9]+)$/))) {
      if (window.LV) LV.map(m[1]); else home();
    } else if (h === '#/acc') {
      if (window.LV) LV.account(); else home();
    } else if ((m = h.match(/^#\/lv\/([a-z0-9]+)\/(\d+)$/))) {
      if (window.LV) LV.map(m[1]); else home();
    } else if (h === '#/games') {
      home();
    } else {
      if (window.HUB) HUB.screen(); else home();
    }
    window.scrollTo(0, 0);
  }

  /* stars: an account code in the link (?u=) or a snapshot (?s=) restores them here,
     and every boot quietly pulls the latest from the account. */
  (function () {
    var mu = location.search.match(/[?&]u=([A-Za-z2-9]{6})/);
    var ms = location.search.match(/[?&]s=([^&]+)/);
    if (mu) uidSet(mu[1].toUpperCase());
    if (ms) {
      var n = starsUnpack(decodeURIComponent(ms[1]));
      if (n) setTimeout(function () { toast('نجومك اتحمّلت ✓'); }, 600);
    }
    if (mu || ms) { try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {} }
    uidGet();
    cloudPull().then(function (n2) {
      if (!n2) return;
      var chip = document.getElementById('starchip');
      var t = starsTotal();
      if (chip) { chip.hidden = false; chip.textContent = '⭐ نجومك: ' + t; }
    });
  })();

  window.addEventListener('hashchange', route);
  window.APPHOOK = {
    loadGrade: loadGrade, startGame: startGame, finish: finish, shell: shell,
    grades: GRADES, gradeById: gradeById, glabel: glabel, esc: esc, el: el,
    toast: toast, nav: nav, family: FAMILY, tplByKey: tplByKey, ar: ar, route: route
  };
  route();

  if ('serviceWorker' in navigator) {
    var hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (hadController) { hadController = false; try { location.reload(); } catch (e) {} }
    });
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
        try { reg.update(); } catch (e) {}
      }).catch(function () {});
    });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible' && navigator.serviceWorker.controller) {
        navigator.serviceWorker.getRegistration().then(function (r) { if (r) r.update(); }).catch(function () {});
      }
    });
  }
})();
