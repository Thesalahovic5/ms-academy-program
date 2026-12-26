/* levels.js — the paid path: levels, coins, the account.
   A level is a real session: 12 questions from one unit. Entering costs coins,
   every correct answer pays coins, finishing the level pays its cash reward once. */
(function () {
  'use strict';

  var LV = {};
  function app() { return document.getElementById('app'); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function H() { return window.APPHOOK || {}; }
  function fmt(n) { return window.ECO ? ECO.fmt(n) : String(n); }
  function egp(n) { return window.ECO ? ECO.egp(n) : '0'; }
  function cfg() { return (window.ECO && ECO.cfg) || {}; }
  function trial() { return !!(window.ECO && ECO.trial && ECO.trial()); }
  function money(n) { return trial() ? '' : ' = ' + egp(n) + ' جنيه'; }
  function entryCoins() { var v = cfg().entry_coins; return (v == null || v === '') ? 300 : Number(v); }
  function entryTxt(entry) { return entry > 0 ? 'ادخل المرحلة — ' + fmt(entry) + ' كوين' : 'ادخل المرحلة'; }

  /* ---------- the level ladder of one grade ---------- */
  /* a level is a real session: about 50 questions, grouped from whole units so the
     titles still mean something (one unit, or «الوحدات 1-2» when two are needed). */
  function catalog(gid, data) {
    var us = (data && data.units) || [];
    var groups = [], cur = [], cnt = 0;
    us.forEach(function (u, i) {
      var n = (u.w || []).length;
      if (cur.length && (cnt >= 55 || cur.length >= 3)) { groups.push({ units: cur.slice(), cnt: cnt }); cur = []; cnt = 0; }
      cur.push(i); cnt += n;
    });
    if (cur.length) groups.push({ units: cur, cnt: cnt });
    if (!groups.length) groups.push({ units: [], cnt: 0 });
    return groups.map(function (g, i) {
      var title;
      if (g.units.length === 1) title = (us[g.units[0]] && us[g.units[0]].t) || ('المرحلة ' + (i + 1));
      else if (g.units.length) title = 'الوحدات ' + (g.units[0] + 1) + '-' + (g.units[g.units.length - 1] + 1);
      else title = 'المرحلة ' + (i + 1);
      return { idx: i + 1, key: gid + ':g' + i, gid: gid, title: title, units: g.units.length ? g.units : null, review: false };
    });
  }
  LV.catalog = catalog;

  /* a level is done if its own key is done, or if the student finished it under the
     older per-unit keys (progress made before the levels were regrouped) */
  function doneRec(lv, doneKeys) {
    if (doneKeys[lv.key]) return doneKeys[lv.key];
    var units = lv.units || [];
    for (var i = 0; i < units.length; i++) {
      var k = lv.gid + ':u' + units[i];
      if (doneKeys[k]) return doneKeys[k];
    }
    return null;
  }
  LV.doneRec = doneRec;

  function stateOf(lv, list, doneKeys) {
    var dk = doneKeys || ((window.ECO && ECO.doneKeys) ? ECO.doneKeys() : {});
    if (doneRec(lv, dk)) return 'done';
    if (lv.idx === 1) return 'open';
    var prev = list[lv.idx - 2];
    if (prev && doneRec(prev, dk)) return 'open';
    return 'locked';
  }

  var KID = '<svg class="lvkid" viewBox="0 0 90 120" aria-hidden="true">' +
    '<rect x="22" y="54" width="16" height="28" rx="7" fill="#ff8a3d"/>' +
    '<rect x="36" y="84" width="10" height="20" rx="4" fill="#24306b"/>' +
    '<rect x="50" y="84" width="10" height="20" rx="4" fill="#24306b"/>' +
    '<rect x="33" y="100" width="15" height="8" rx="4" fill="#101a3a"/>' +
    '<rect x="49" y="100" width="15" height="8" rx="4" fill="#101a3a"/>' +
    '<rect x="34" y="50" width="30" height="38" rx="13" fill="#2f6bd8"/>' +
    '<rect x="38" y="56" width="22" height="6" rx="3" fill="#8fc0ff" opacity=".8"/>' +
    '<path d="M62 62 L80 42" stroke="#2f6bd8" stroke-width="9" stroke-linecap="round"/>' +
    '<circle cx="82" cy="40" r="6" fill="#ffd9b3"/>' +
    '<circle cx="48" cy="34" r="17" fill="#ffd9b3"/>' +
    '<path d="M31 30 q4 -16 17 -16 q14 0 17 16 q-6 -6 -17 -6 q-11 0 -17 6 z" fill="#3a2a20"/>' +
    '<circle cx="42" cy="34" r="2.2" fill="#20264a"/>' +
    '<circle cx="55" cy="34" r="2.2" fill="#20264a"/>' +
    '<path d="M43 42 q5 4 10 0" stroke="#c46a4a" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
    '</svg>';

  function shortTitle(t) {
    t = String(t || '');
    return t;
  }
  function header(title, sub, back) {
    return '<button class="back" type="button" id="lvback">→ رجوع</button>' +
      '<h1 class="h1">' + title + '</h1>' +
      (sub ? '<p class="lead">' + sub + '</p>' : '');
  }
  function backTo(hash) {
    var b = document.getElementById('lvback');
    if (b) b.addEventListener('click', function () { location.hash = hash; });
  }

  /* ---------- pick the grade ---------- */
  LV.grades = function () {
    var gs = (H().grades || []).filter(function (g) { return g.id !== 'omar' && g.id !== 'found'; });
    var html = '<div class="screen">' + header('مراحل الكسب', 'اختار صفك، وبعدها مرحلة مرحلة. كل مرحلة بتفتح اللي بعدها.') +
      '<div class="lvgrid">';
    gs.forEach(function (g) {
      html += '<a class="lvgrade" href="#/lv/' + g.id + '"><b>' + esc(g.ar) + '</b><span>' + esc(g.en) + '</span></a>';
    });
    html += '</div>' +
      '<div class="lvfoot"><a class="btn ghost" href="#/rank">الترتيب 🏆</a>' +
      '<a class="btn ghost" id="lnkstore2" href="#/store" hidden>الملازم 📚</a>' +
      '<a class="btn ghost" href="#/acc">حسابي وكويناتي ›</a></div></div>';
    app().innerHTML = html;
    backTo('');
  };

  /* ---------- the level map of one grade ---------- */
  var LEVEL_TYPES = [
    { k: 'quiz', ar: 'اختيار من متعدد', ico: '📝', src: 'w' },
    { k: 'tf', ar: 'صح ولا خطأ', ico: '✅', src: 'w' },
    { k: 'speed', ar: 'تحدي السرعة', ico: '⏱️', src: 'w' }
  ];
  function typeFor(idx, review) {
    if (review) return { k: 'quiz', ar: 'مراجعة شاملة', ico: '🏁', src: 'q' };
    return LEVEL_TYPES[(idx - 1) % LEVEL_TYPES.length];
  }
  LV.typeFor = typeFor;

  LV.map = function (gid) {
    app().innerHTML = '<div class="screen"><div class="loading"><span class="spin"></span></div></div>';
    var g = (H().gradeById || function () { return null; })(gid);
    H().loadGrade(gid, function (data) {
      var list = catalog(gid, data);
      var storedName = (window.ECO && ECO.name && ECO.name()) || '';
      var ready = !!(window.ECO && (ECO.player || storedName));
      var html = '<div class="screen">' + header(esc(g ? g.ar : gid), 'المسار من أول مرحلة لآخر مرحلة — كل مرحلة ' +
        esc(cfg().level_questions || 50) + ' سؤال') +
        '<div class="lvbar" id="lvbar"></div><div id="spon"></div>' +
        '<div id="daily"></div><div id="refbox"></div>';
      if (!storedName) {
        html += '<div class="card lvjoin">' +
          '<div class="lvj-t">قبل ما تبدأ: اكتب اسمك</div>' +
          '<div class="lvj-s">بيتفتحلك حساب بكود ثابت، بتشوف بيه كويناتك ومكافآتك على أي موبايل.</div>' +
          '<input class="ginput" id="lvname" placeholder="اسمك بالكامل">' +
          '<input class="ginput" id="lven" dir="ltr" placeholder="Your name in English (optional)">' +
          '<input class="ginput" id="lvparent" type="tel" dir="ltr" inputmode="tel" placeholder="رقم واتساب ولي الأمر (اختياري)">' +
          '<label class="consent"><input type="checkbox" id="lvconsent"><span>أوافق إن مستر محمد يبعت لولي أمري نتيجة اللعب والعروض</span></label>' +
          '<button class="btn primary" type="button" id="lvgo">افتح حسابي</button>' +
          '<div class="hint" id="lvhint"></div>' +
          '<div class="lvj-code">كودك: <b dir="ltr">' + esc(window.ECO ? ECO.code() : '') + '</b></div>' +
          '</div>';
      }
      html += '<div class="lvprog" id="lvprog"></div><div class="lvmap" id="lvmap"></div>' +
        '<div class="lvfoot"><a class="btn ghost" href="#/rank">الترتيب 🏆</a>' +
        '<a class="btn ghost" id="lnkstore" href="#/store" hidden>الملازم 📚</a>' +
        '<a class="btn ghost" id="lnktest" href="#/test/' + gid + '" hidden>امتحان المستوى 🎓</a></div></div>';
      app().innerHTML = html;
      backTo('#/lv');
      if (window.XR && XR.paintSponsor) XR.paintSponsor();
      if (window.XR && XR.paintDoors) XR.paintDoors();

      function paint() {
        var doneKeys = (window.ECO && ECO.doneKeys) ? ECO.doneKeys() : {};
        var doneCount = 0;
        list.forEach(function (lv) { if (doneRec(lv, doneKeys)) doneCount++; });
        var pct = Math.round(doneCount / list.length * 100);
        var nextLv = null;
        for (var i = 0; i < list.length; i++) { if (!doneRec(list[i], doneKeys)) { nextLv = list[i]; break; } }

        var bar = document.getElementById('lvbar');
        if (bar) {
          if (window.ECO && ECO.player) {
            var nm = ECO.player.name_en || ECO.player.name || 'بطل';
            bar.innerHTML = '<div class="lvhero">' +
              '<div class="lvh-top">' +
                '<img class="lvh-av" src="logo.png" alt="">' +
                '<div class="lvh-who"><div class="lvh-hi">' + (trial() ? 'نظام تجريبي' : 'أهلاً بيك') + '</div>' +
                  '<div class="lvh-name">' + esc(nm) + '</div></div>' +
                '<div class="lvh-coin"><b>' + fmt(ECO.balance()) + '</b><span>كوين</span></div>' +
              '</div>' +
              '<div class="lvh-bar"><div class="lvh-bl"><span>تقدمك في المسار</span><span>' +
                doneCount + ' من ' + list.length + '</span></div>' +
                '<div class="lvh-track"><i style="width:' + pct + '%"></i></div></div>' + KID +
              '</div>';
          } else bar.innerHTML = '';
        }

        var pr = document.getElementById('lvprog');
        if (pr) {
          var nextLock = '';
          if (ready && nextLv) {
            if (window.ECO && nextLv.idx === ECO.refGateLevel() && !ECO.refsOpen())
              nextLock = 'محتاجة ' + fmt(ECO.refNeed()) + ' من صحابك يدخلوا بلينك';
            else if (stateOf(nextLv, list, doneKeys) === 'locked')
              nextLock = 'خلّص المرحلة ' + (nextLv.idx - 1) + ' الأول';
          }
          pr.innerHTML = (ready && nextLv
            ? (nextLock
              ? '<button class="lvnext lk" type="button" id="lvnext">' +
                  '<span class="nx-ico">🔒</span>' +
                  '<span class="nx-t"><span class="nx-k">المرحلة ' + nextLv.idx + ' مقفولة</span>' +
                  '<span class="nx-n">' + esc(nextLock) + '</span></span>' +
                  '<span class="nx-go">›</span></button>'
              : '<button class="lvnext" type="button" id="lvnext">' +
                  '<span class="nx-ico">▶</span>' +
                  '<span class="nx-t"><span class="nx-k">المرحلة الجاية</span>' +
                  '<span class="nx-n">' + esc(shortTitle(nextLv.title)) + '</span></span>' +
                  '<span class="nx-go">›</span></button>')
            : (doneCount === list.length && ready
              ? '<div class="lvhero"><div class="lvh-top"><div class="lvh-who">' +
                '<div class="lvh-hi">خلصت المسار</div><div class="lvh-name">كل المراحل تمت 🎉</div></div></div></div>'
              : ''));
          var nb = document.getElementById('lvnext');
          if (nb) nb.addEventListener('click', function () {
            if (nextLock) {
              if (window.ECO && nextLv.idx === ECO.refGateLevel() && !ECO.refsOpen()) {
                H().toast('محتاج ' + fmt(ECO.refNeed()) + ' من صحابك يدخلوا بلينك — ابعت اللينك من حسابي');
                location.hash = '#/acc';
              } else H().toast('خلّص المرحلة ' + (nextLv.idx - 1) + ' الأول');
              return;
            }
            if (stateOf(nextLv, list, doneKeys) === 'locked') { H().toast('خلّص اللي قبلها الأول'); return; }
            var goNext = function () { LV.enter(gid, nextLv.idx, list); };
            if (window.XR && XR.adMaybe) XR.adMaybe(goNext); else goNext();
          });
        }

        var rb = document.getElementById('refbox');
        if (rb) {
          if (ready && window.ECO && !ECO.refsOpen()) {
            rb.innerHTML = '<div class="dailyb refb"><span class="db-ico">👥</span><span class="db-txt">' +
              '<b>المرحلة ' + fmt(ECO.refGateLevel()) + ' بتفتح لما ' + fmt(ECO.refNeed()) + ' من صحابك يدخلوا بلينك</b>' +
              '<small>عندك ' + fmt(ECO.refs()) + ' من ' + fmt(ECO.refNeed()) + ' — ابعت لينكك من <a href="#/acc">حسابي</a> وكل واحد يدخل بيتحسبلك</small></span></div>';
          } else rb.innerHTML = '';
        }

        var map = document.getElementById('lvmap');
        if (!map) return;
        var h = '';
        list.forEach(function (lv) {
          var st = ready ? stateOf(lv, list, doneKeys) : 'locked';
          var rec = doneRec(lv, doneKeys);
          var done = !!rec;
          var t = typeFor(lv.idx, lv.review);
          var gateShut = ready && !done && window.ECO && lv.idx === ECO.refGateLevel() && !ECO.refsOpen();
          var cls = 'lvcard ' + (done ? 'done' : gateShut ? 'locked' : st);
          var sub;
          if (done) {
            sub = 'خلصتها ✓' + (rec && rec.total ? ' · ' + (rec.score || 0) + ' من ' + rec.total : '');
          } else if (!ready) {
            sub = 'افتح حسابك الأول عشان تبدأ من هنا';
          } else if (gateShut) {
            sub = 'مقفولة — محتاج ' + fmt(ECO.refNeed()) + ' من صحابك يدخلوا بلينك (عندك ' + fmt(ECO.refs()) + ')';
          } else if (st === 'locked') {
            sub = 'مقفولة — خلّص المرحلة ' + (lv.idx - 1) + ' الأول';
          } else {
            sub = t.ico + ' ' + t.ar + ' · ' + (cfg().level_questions || 50) + ' سؤال · دخول ' +
              (entryCoins() > 0 ? fmt(entryCoins()) + ' كوين' : 'مجاناً');
          }
          h += '<button class="' + cls + '" type="button" data-idx="' + lv.idx + '">' +
            '<span class="lvnum">' + lv.idx + '</span>' +
            '<span class="lvtxt"><b>' + esc(lv.title) + '</b><small>' + sub + '</small></span>' +
            '<span class="lvic">' + (done ? '✓' : cls.indexOf('locked') >= 0 ? '🔒' : '▶') + '</span></button>';
        });
        map.innerHTML = h;
        Array.prototype.forEach.call(map.querySelectorAll('.lvcard'), function (b) {
          b.addEventListener('click', function () {
            var idx = Number(b.getAttribute('data-idx'));
            if (!ready) { var i2 = document.getElementById('lvname'); if (i2) i2.focus(); return; }
            if (b.classList.contains('locked')) {
              if (window.ECO && idx === ECO.refGateLevel() && !ECO.refsOpen())
                H().toast('محتاج ' + ECO.refNeed() + ' من صحابك يدخلوا بلينك — ابعت اللينك من حسابي');
              else H().toast('المرحلة دي مقفولة — خلّص اللي قبلها الأول');
              return;
            }
            var goCard = function () { LV.enter(gid, idx, list); };
            if (window.XR && XR.adMaybe) XR.adMaybe(goCard); else goCard();
          });
        });
      }

      function daily() {
        if (!window.ECO || !ECO.player || !ECO.daily) return;
        ECO.daily().then(function (r) {
          if (!r || !r.ok || !r.credited) return;
          var box = document.getElementById('daily');
          if (!box) return;
          box.innerHTML = '<div class="dailyb"><span class="db-ico">🎁</span><span class="db-txt">' +
            '<b>مكافأة النهاردة +' + fmt(r.bonus) + ' كوين</b>' +
            '<small>بتاخدها مرة واحدة كل يوم — ارجع بكرة وخد غيرها</small></span></div>';
          paint();
        });
      }

      var go = document.getElementById('lvgo');
      if (go) go.addEventListener('click', function () {
        var v = (document.getElementById('lvname').value || '').trim();
        var hint = document.getElementById('lvhint');
        if (v.length < 3) { hint.textContent = 'اكتب اسمك الأول.'; return; }
        var enEl = document.getElementById('lven');
        var enName = enEl ? String(enEl.value || '').trim() : '';
        if (enName && !/^[A-Za-z][A-Za-z .,'-]{1,48}$/.test(enName)) {
          hint.textContent = 'الاسم بالإنجليزي بحروف إنجليزي بس (اختياري).';
          return;
        }
        var parEl = document.getElementById('lvparent');
        var conEl = document.getElementById('lvconsent');
        var par = parEl ? String(parEl.value || '').replace(/[^0-9+]/g, '') : '';
        var cons = !!(conEl && conEl.checked);
        if (par) {
          if (!/^(\+?20)?01[0125][0-9]{8}$/.test(par)) { hint.textContent = 'رقم ولي الأمر شكله مش مظبوط — اكتبه زي 01012345678.'; return; }
          if (!cons) { hint.textContent = 'لو كتبت رقم ولي الأمر، علّم على الموافقة اللي تحته.'; return; }
        }
        hint.textContent = 'بنجهز حسابك…';
        ECO.join(v, gid, par || null, cons, enName || null).then(function () {
          if (!ECO.player) { hint.textContent = 'النت واقع شوية — جرّب تاني.'; return; }
          ready = true;
          var jc = document.querySelector('.lvjoin');
          if (jc) jc.parentNode.removeChild(jc);
          ECO.refresh().then(paint);
          paint(); daily();
        });
      });

      if (window.ECO) {
        if (ECO.player) { ECO.refresh().then(function () { paint(); daily(); }); }
        else if (storedName) {
          ECO.join().then(function () { ready = !!ECO.player; ECO.refresh().then(paint); paint(); daily(); });
        }
        paint();
      }
    }, function () {
      app().innerHTML = '<div class="screen"><div class="card"><p class="prompt ar">النت واقع شوية</p>' +
        '<p class="hint">جرّب تفتح المراحل تاني.</p></div></div>';
    });
  };

  /* ---------- the entry card, then the level itself ---------- */
  LV.enter = function (gid, idx, list) {
    var lv = list[idx - 1];
    var prev = idx > 1 ? list[idx - 2] : null;
    var entry = entryCoins();
    var bal = ECO.balance();
    var reward = (cfg().coins_per_correct || 10) * (cfg().level_questions || 50);
    app().innerHTML = '<div class="screen"><div class="card lventry">' +
      '<div class="lve-k">المرحلة ' + idx + '</div>' +
      '<h1 class="h1">' + esc(lv.title) + '</h1>' +
      '<div class="lve-type">' + typeFor(idx, lv.review).ico + ' ' + esc(typeFor(idx, lv.review).ar) + '</div>' +
      '<div class="lve-rows">' +
        '<div><span>عدد الأسئلة</span><b>' + (cfg().level_questions || 12) + '</b></div>' +
        '<div><span>دخول المرحلة</span><b>' + (entry > 0 ? fmt(entry) + ' كوين' : 'مجاناً') + '</b></div>' +
        '<div><span>كل إجابة صح</span><b>+' + fmt(cfg().coins_per_correct || 10) + ' كوين</b></div>' +
        '<div><span>كل إجابة غلط</span><b>−' + fmt(cfg().wrong_penalty || 5) + ' كوين</b></div>' +
        (trial() ? '<div><span>مكافأة المرحلة</span><b>' + fmt(reward) + ' كوين (بعد بداية الموسم)</b></div>'
                 : '<div><span>مكافأة المرحلة</span><b>' + fmt(reward) + ' كوين = ' + egp(reward) + ' جنيه</b></div>') +
        '<div><span>رصيدك دلوقتي</span><b>' + fmt(bal) + ' كوين</b></div>' +
        (window.ECO && idx === ECO.refGateLevel()
          ? '<div><span>صحابك اللي دخلوا بلينك</span><b>' + fmt(ECO.refs()) + ' من ' + fmt(ECO.refNeed()) + '</b></div>' : '') +
      '</div>' +
      (bal < entry ? '<div class="lve-warn">معاك ' + fmt(bal) + ' كوين، وناقصك ' + fmt(entry - bal) + ' كوين للدخول. العب مرحلة فتحتها قبل كده واجمع كوينز، أو كلّم مستر محمد.</div>' : '') +
      '<div class="actions">' +
        (bal < entry ? '<button class="btn primary" type="button" disabled>الدخول محتاج ' + fmt(entry) + ' كوين</button>'
          : '<button class="btn primary" type="button" id="lvego">' + entryTxt(entry) + '</button>') +
        '<button class="btn ghost" type="button" id="lveback">رجوع للمراحل</button>' +
      '</div>' +
      '<div class="hint" id="lvehint"></div>' +
      '</div></div>';
    document.getElementById('lveback').addEventListener('click', function () { location.hash = '#/lv/' + gid; });
    var go = document.getElementById('lvego');
    if (go) go.addEventListener('click', function () {
      go.disabled = true;
      go.textContent = 'بندخل…';
      var hint = document.getElementById('lvehint');
      ECO.enter(lv.key, idx, prev ? prev.key : null).then(function (r) {
        if (!r || !r.ok) {
          var msg = !r ? 'النت واقع — المرحلة محتاجة نت عشان الكوينز.' :
            r.reason === 'need_refs' ? 'المرحلة دي محتاجة ' + (r.need || 5) + ' من صحابك يدخلوا بلينك — عندك ' + (r.have || 0) + '. ابعت لينكك من حسابي.' :
            r.reason === 'no_coins' ? 'كوينزك مش كفاية للدخول.' :
            r.reason === 'locked' ? 'المرحلة دي مقفولة — خلّص اللي قبلها الأول.' :
            r.reason === 'no_player' ? 'الحساب مش مفتوح — ارجع للمراحل واكتب اسمك.' : 'مش عارفين ندخّلك دلوقتي — جرّب تاني.';
          hint.textContent = msg;
          go.disabled = false;
          go.textContent = entryTxt(entry);
          return;
        }
        LV.play(gid, idx, lv, r.run_id, entry);
      });
    });
  };

  LV.play = function (gid, idx, lv, runId, entry) {
    app().innerHTML = '<div class="screen"><div class="loading"><span class="spin"></span></div></div>';
    H().loadGrade(gid, function (data) {
      var n = cfg().level_questions || 50;
      var t = typeFor(idx, lv.review);
      var c = {
        g: gid, type: t.k, seed: Math.floor(Math.random() * 900000) + 1000,
        units: lv.units || undefined, src: t.src, n: n,
        lvl: lv.key, lvIdx: idx, run: runId
      };
      var game = window.GE.buildGame(data, c);
      if (!game.ok || !game.items || !game.items.length) {
        /* this unit has too little of what this game type needs: fall back, then to a quiz */
        c.src = c.src === 'q' ? 'w' : 'q';
        game = window.GE.buildGame(data, c);
      }
      if (!game.ok || !game.items || !game.items.length) {
        c.type = 'quiz'; c.src = 'w'; c.units = lv.units || undefined;
        game = window.GE.buildGame(data, c);
      }
      if (!game.ok || !game.items || !game.items.length) {
        c.units = undefined;
        game = window.GE.buildGame(data, c);
      }
      if (!game.ok || !game.items || !game.items.length) {
        app().innerHTML = '<div class="screen"><div class="card"><p class="prompt ar">المرحلة دي مفيهاش أسئلة كفاية 😅</p>' +
          '<p class="hint">جرّب مرحلة تانية.</p><div class="actions"><a class="btn primary" href="#/lv/' + gid + '">رجوع للمراحل</a></div></div></div>';
        return;
      }
      if (window.ECO) ECO.hud();
      H().startGame(c, game, data);
    }, function () {
      app().innerHTML = '<div class="screen"><div class="card"><p class="prompt ar">النت واقع شوية</p></div></div>';
    });
  };

  /* called from app.js when a level finishes */
  LV.finish = function (c, score, total, wrong) {
    var pct = total ? Math.round(score / total * 100) : 0;
    var msg = pct >= 90 ? 'ممتاز! 🌟' : pct >= 70 ? 'حلو جداً 👏' : pct >= 50 ? 'كويس، كمّل 💪' : 'جرّب تاني، هتقدر 🔁';
    var st = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 50 ? 1 : 0;
    var stars = '';
    for (var i = 0; i < 3; i++) stars += '<span class="' + (i < st ? 'on' : '') + '">★</span>';
    app().innerHTML = '<div class="screen"><div class="card result">' +
      '<img class="rlogo" src="logo.png" alt="" width="66" height="66">' +
      '<div class="rstars">' + stars + '</div>' +
      '<div class="big" dir="ltr">' + score + ' / ' + total + '</div>' +
      '<div class="of">' + pct + '% صح</div>' +
      '<div class="msg">' + msg + '</div>' +
      '<div class="lvres" id="lvres"><span class="spin"></span></div>' +
      (pct >= 70 ? '<div class="confetti" id="conf"></div>' : '') +
      '<div class="actions">' +
        '<button class="btn primary" type="button" id="lvcard">اعمل كارت نتيجتك وشاركه 📸</button>' +
        '<button class="btn ghost" type="button" id="lvdl">تحميل الكارت ↓</button>' +
        '<button class="btn ghost" type="button" id="lvagain">العب المرحلة تاني 🔁</button>' +
        '<a class="btn ghost" href="#/lv/' + c.g + '">كل المراحل</a>' +
        '<a class="btn" id="lvacc2" href="#/acc" style="background:#1b2a4a;color:#fff">حسابي</a>' +
      '</div></div></div>';
    (function confetti() {
      var box = document.getElementById('conf');
      if (!box) return;
      var colors = ['#e01f2d', '#ffc23d', '#22d39a', '#4cc9f0', '#ffffff'];
      for (var i = 0; i < 30; i++) {
        var b = document.createElement('i');
        b.style.left = Math.round(Math.random() * 100) + '%';
        b.style.background = colors[i % colors.length];
        b.style.animationDuration = (1.6 + Math.random() * 1.4).toFixed(2) + 's';
        b.style.animationDelay = (Math.random() * 0.5).toFixed(2) + 's';
        b.style.transform = 'rotate(' + Math.round(Math.random() * 360) + 'deg)';
        box.appendChild(b);
      }
    })();
    document.getElementById('lvagain').addEventListener('click', function () {
      location.hash = '#/lv/' + c.g;
    });
    var dl = document.getElementById('lvdl');
    if (dl) dl.addEventListener('click', function () {
      if (!window.CARD || !window.CARD.download) { if (H().toast) H().toast('مش عارفين ننزّل الكارت دلوقتي'); return; }
      dl.disabled = true;
      var old = dl.textContent;
      dl.textContent = 'بننزّل…';
      window.CARD.download({
        score: score, total: total, pct: pct,
        level: 'المرحلة ' + (c.lvIdx || ''),
        coins: (window.ECO ? ECO.balance() : null),
        name: (window.ECO && ECO.player ? (ECO.player.name_en || ECO.player.name) : '')
      }, function (ok) {
        dl.disabled = false;
        dl.textContent = ok ? 'اتنزّل ✓ (شوف Downloads)' : old;
        if (H().toast) H().toast(ok ? 'الكارت اتنزّل في Downloads 📥' : 'مش عارفين ننزّل — جرّب تاني');
      });
    });
    var cb = document.getElementById('lvcard');
    if (cb) cb.addEventListener('click', function () {
      if (!window.CARD) { if (H().toast) H().toast('مش عارفين نعمل الكارت دلوقتي'); return; }
      cb.disabled = true;
      window.CARD.share({
        score: score, total: total, pct: pct,
        level: 'المرحلة ' + (c.lvIdx || ''),
        coins: (window.ECO ? ECO.balance() : null),
        name: (window.ECO && ECO.player ? (ECO.player.name_en || ECO.player.name) : '')
      }, function (m) {
        cb.disabled = false;
        if (H().toast) H().toast(m);
      }).then(function () { cb.disabled = false; });
    });
    if (!window.ECO) return;
    ECO.finish(c.run, score, total).then(function (r) {
      var box = document.getElementById('lvres');
      if (!box) return;
      if (!r || !r.ok) {
        box.innerHTML = '<div class="lvr-row warn">النت واقع — المكافأة هتتحسب أول ما النت يرجع. كلّم مستر محمد لو ماوصلتش.</div>';
        return;
      }
      var wrongN = Math.max(0, total - score);
      var h = '<div class="lvr-row"><span>إجابات صح × ' + fmt(cfg().coins_per_correct || 10) + '</span><b>+' + fmt(score * (cfg().coins_per_correct || 10)) + '</b></div>';
      if (wrongN) h += '<div class="lvr-row"><span>إجابات غلط × −' + fmt(cfg().wrong_penalty || 5) + '</span><b>−' + fmt(wrongN * (cfg().wrong_penalty || 5)) + '</b></div>';
      h += '<div class="lvr-row"><span>رصيدك بعد المرحلة</span><b>' + fmt(r.coins) + ' كوين' + money(r.coins) + '</b></div>';
      if (r.passed === false) {
        h += '<div class="lvr-row"><span>شارة النجاح</span><b>لسه — محتاج ' + (r.pass_pct || 70) + '% (دي شارة مش شرط للمكافأة)</b></div>';
      } else if (r.passed) {
        h += '<div class="lvr-row gold"><span>شارة النجاح</span><b>ناجح ✓ ' + (r.pass_pct || 70) + '% أو أكتر</b></div>';
      }
      if (r.trial) {
        h += '<div class="lvr-row gold"><span>النظام تجريبي</span><b>الكوينز بتتجمع في حسابك، والفلوس بتتصرف بعد ما الموسم يبدأ</b></div>';
      } else if (r.paid_coins > 0) {
        h += '<div class="lvr-row gold"><span>اتحسب في مستحقك</span><b>+' + fmt(r.paid_coins) + ' كوين = ' + egp(r.paid_coins) + ' جنيه (نفس كوينز إجاباتك)</b></div>';
      } else if (r.capped) {
        h += '<div class="lvr-row warn"><span>وصلت لحد الفلوس</span><b>المستحق النقدي واقف عند ' + egp(r.cap_coins) + ' جنيه لحد الفترة الجديدة</b></div>';
      } else if (!r.reward_new) {
        h += '<div class="lvr-row"><span>المرحلة دي</span><b>خلصتها قبل كده — المستحق بيتحسب مرة واحدة لكل مرحلة ✓</b></div>';
      }
      if (!r.trial) {
        h += '<div class="lvr-week"><div class="lvr-wt">مستحقك الفترة دي: <b>' + egp(r.period_cash) + '</b> من ' + egp(r.cap_coins) + ' جنيه</div>' +
          '<div class="lvr-wbar"><i style="width:' + Math.min(100, Math.round(r.period_cash / (r.cap_coins || 1) * 100)) + '%"></i></div></div>';
      }
      box.innerHTML = h;
      if (window.ECO) ECO.hud();
    });
  };

  /* ---------- the account ---------- */
  LV.account = function () {
    app().innerHTML = '<div class="screen">' + header('حسابي', '') + '<div id="accbody"><div class="loading"><span class="spin"></span></div></div></div>';
    backTo('');
    if (!window.ECO) return;

    var render = function () {
      var box = document.getElementById('accbody');
      if (!box) return;
      if (!ECO.player) {
        var glink = location.origin + location.pathname;
        box.innerHTML = '<div class="card"><p class="prompt ar">لسه مفيش حساب</p>' +
          '<p class="hint">العب من غير تسجيل، والتسجيل بس عشان تحفظ كوينزك وترتيبك. افتح حسابك من صفحة المراحل باسمك وصفك، وبعدها كل كوينزك ومكافآتك ولينك دعوتك هيظهروا هنا.</p>' +
          '<div class="actions"><a class="btn primary" href="#/lv">افتح حسابي من المراحل</a></div></div>' +
          '<div class="card acc-inv"><div class="acc-inv-t">دعوة صحابك 🎁</div>' +
          '<div class="acc-inv-s">ابعت اللعبة لصحابك دلوقتي، ولما تفتح حسابك هيبقى ليك لينك دعوة شخصي وكل صاحب يدخل منه بيتحسبلك.</div>' +
          '<input class="acc-inv-in" id="invlink" dir="ltr" readonly value="' + esc(glink) + '">' +
          '<div class="acc-inv-b"><button class="btn primary" type="button" id="invcopy">انسخ اللينك</button>' +
          '<a class="btn" target="_blank" rel="noopener" style="background:#25d366;color:#fff" href="' +
          esc('https://wa.me/?text=' + encodeURIComponent('العب معايا ألعاب الإنجليزي بتاعت مستر محمد صلاح 🎮\n' + glink)) + '">ابعته واتساب</a></div>' +
          '<div class="hint" id="invmsg"></div></div>';
        var cp0 = document.getElementById('invcopy');
        if (cp0) cp0.addEventListener('click', function () {
          var inp = document.getElementById('invlink'); inp.select();
          var done = function () { document.getElementById('invmsg').textContent = 'اتنسخ ✓ ابعته لصحابك'; };
          if (navigator.clipboard) navigator.clipboard.writeText(inp.value).then(done, done);
          else { try { document.execCommand('copy'); } catch (e) {} done(); }
        });
        return;
      }
      var p = ECO.player, tr = trial();
      var seen = {}, done = 0;
      (ECO.done || []).forEach(function (d) { if (d && d.level_key && !seen[d.level_key]) { seen[d.level_key] = 1; done++; } });
      var need = ECO.refNeed(), have = ECO.refs(), gate = ECO.refGateLevel();
      var share = cfg().share_coins || 50;
      var inv = ECO.invite();
      var fb = ECO.claimOf('fb'), wa = ECO.claimOf('wa');

      var h = '<div class="card acc-card">' +
        '<div class="acc-top"><div><div class="acc-name">' + esc(p.name || 'طالب') + '</div>' +
        '<div class="acc-code">كودك: <b dir="ltr">' + esc(p.code) + '</b></div></div>' +
        '<div class="acc-coins"><b>' + fmt(p.coins) + '</b><span>كوين</span></div></div>' +
        (tr
          ? '<div class="acc-eq">النظام تجريبي — الكوينز بتتجمع في حسابك، ومفيش فلوس بتتصرف لحد ما مستر محمد يعلن بداية الموسم.</div>'
          : '<div class="acc-eq">عندك ' + fmt(p.coins) + ' كوين = ' + egp(p.coins) + ' جنيه</div>') +
        '<div class="acc-grid">' +
          '<div><b>' + fmt(done) + '</b><span>مرحلة خلصتها</span></div>' +
          '<div><b>' + fmt(have) + ' / ' + fmt(need) + '</b><span>صحابك دخلوا بلينك</span></div>' +
          '<div><b>' + fmt((ECO.claims || []).length) + ' / 2</b><span>مكافآت المشاركة</span></div>' +
        '</div>' +
        '</div>';

      /* the invite link: every friend who joins through it counts, and level N waits for them */
      h += '<div class="card acc-inv">' +
        '<div class="acc-inv-t">لينك الدعوة بتاعك 🔗</div>' +
        '<div class="acc-inv-s">' + (ECO.refsOpen()
          ? 'وصلت للعدد ✓ المرحلة ' + fmt(gate) + ' مفتوحة ليك.'
          : 'كل صاحبك يدخل من اللينك ده بيتحسبلك. محتاج <b>' + fmt(need) + '</b> عشان المرحلة ' + fmt(gate) + ' تفتح — عندك <b>' + fmt(have) + '</b>.') + '</div>' +
        '<input class="acc-inv-in" id="invlink" dir="ltr" readonly value="' + esc(inv) + '">' +
        '<div class="acc-inv-b">' +
          '<button class="btn primary" type="button" id="invcopy">انسخ اللينك</button>' +
          '<a class="btn" id="invwa" target="_blank" rel="noopener" style="background:#25d366;color:#fff" href="' +
            esc('https://wa.me/?text=' + encodeURIComponent('العب معايا ألعاب الإنجليزي بتاعت مستر محمد صلاح 🎮\n' + inv)) + '">ابعته واتساب</a>' +
        '</div>' +
        '<div class="hint" id="invmsg"></div>' +
        '</div>';

      /* the share claims: a button, once per channel, credited on the server */
      h += '<div class="card acc-share">' +
        '<div class="acc-inv-t">شارك اللعبة وخد ' + fmt(share) + ' كوين</div>' +
        '<div class="acc-inv-s">مرة واحدة لكل حاجة — فيسبوك وواتساب.</div>' +
        '<div class="acc-inv-b">' +
          '<button class="btn ' + (fb ? 'ghost' : 'primary') + '" type="button" id="clfb"' + (fb ? ' disabled' : '') + '>' +
            (fb ? '✓ شاركت على فيسبوك' : 'شاركت على فيسبوك +' + fmt(share)) + '</button>' +
          '<button class="btn ' + (wa ? 'ghost' : 'primary') + '" type="button" id="clwa"' + (wa ? ' disabled' : '') + '>' +
            (wa ? '✓ شاركت على واتساب' : 'شاركت على واتساب +' + fmt(share)) + '</button>' +
        '</div>' +
        '<div class="hint" id="clmsg"></div>' +
        '</div>';

      if (!tr) {
        var pcash = ECO.periodCash(), cap = ECO.capCoins();
        var pct = Math.min(100, Math.round(pcash / (cap || 1) * 100));
        var owed = (p.cash_coins || 0) - (p.paid_coins || 0);
        h += '<div class="card acc-week"><div class="acc-wt">مستحقك ' + ECO.periodWord() + ' ده: <b>' + egp(pcash) + '</b> من ' + egp(cap) + ' جنيه' +
          (ECO.periodCapped() ? '<span class="acc-cap">وصلت للحد</span>' : '') + '</div>' +
          '<div class="acc-wbar"><i style="width:' + pct + '%"></i></div>' +
          '<div class="acc-wh">إجمالي مكافآتك ' + egp(p.cash_coins || 0) + ' جنيه · اتسلّم ' + egp(p.paid_coins || 0) + ' · الباقي ' + egp(owed) + ' جنيه</div></div>';
      }

      var led = ECO.ledger || [];
      h += '<h2 class="h2">آخر الحركة <span class="en">history</span></h2><div class="card acc-led">';
      if (!led.length) h += '<div class="hint">لسه مفيش حركة. العب مرحلة وابدأ.</div>';
      led.forEach(function (l) {
        var d = new Date(l.ts);
        var t = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
        var amt = l.cash ? (l.cash > 0 ? '+' : '−') + egp(Math.abs(l.cash)) + ' جنيه'
          : (l.coins > 0 ? '+' : l.coins < 0 ? '−' : '') + fmt(Math.abs(l.coins)) + ' كوين';
        h += '<div class="acc-row' + (l.cash ? ' cash' : '') + '"><span class="acc-k">' + esc(ECO.label(l.kind)) +
          '<i>' + t + '</i></span><b>' + amt + '</b></div>';
      });
      h += '</div><div class="lvfoot"><a class="btn ghost" href="#/rank">الترتيب 🏆</a>' +
        '<a class="btn ghost" id="lnkstore" href="#/store" hidden>الملازم 📚</a>' +
        '<a class="btn ghost" href="#/lv">المراحل ›</a></div>';
      box.innerHTML = h;
      if (window.ECO) ECO.hud();
      if (window.XR && XR.paintDoors) XR.paintDoors();

      var cp = document.getElementById('invcopy');
      if (cp) cp.addEventListener('click', function () {
        var inp = document.getElementById('invlink');
        var msg = document.getElementById('invmsg');
        try { inp.select(); inp.setSelectionRange(0, 999); } catch (e) {}
        var done = false;
        try { done = document.execCommand('copy'); } catch (e) {}
        if (navigator.clipboard && !done) {
          navigator.clipboard.writeText(inv).then(function () {
            if (msg) { msg.textContent = 'اتنسخ ✓'; }
          }, function () { if (msg) msg.textContent = 'اضغط مطوّل على اللينك وانسخه.'; });
        } else if (msg) msg.textContent = done ? 'اتنسخ ✓' : 'اضغط مطوّل على اللينك وانسخه.';
      });

      function claim(ch, btn) {
        var msg = document.getElementById('clmsg');
        if (btn) { btn.disabled = true; }
        if (msg) { msg.className = 'hint'; msg.textContent = 'بنحسب…'; }
        ECO.claim(ch).then(function (r) {
          if (!r || !r.ok) {
            if (msg) { msg.className = 'hint'; msg.textContent = !r ? 'النت واقع — جرّب تاني.' : 'مش عارفين نسجّلها دلوقتي — جرّب تاني.'; }
            if (btn) btn.disabled = false;
            return;
          }
          if (msg) { msg.className = 'hint'; msg.textContent = r.credited ? 'اتضاف ' + fmt(r.share) + ' كوين ✓' : 'مكافأة الحاجة دي متسجلة قبل كده.'; }
          setTimeout(render, 600);
        });
      }
      var bf = document.getElementById('clfb'), bw = document.getElementById('clwa');
      if (bf) bf.addEventListener('click', function () { claim('fb', bf); });
      if (bw) bw.addEventListener('click', function () { claim('wa', bw); });
    };
    ECO.refresh().then(render);
  };

  window.LV = LV;

  /* app.js routes once before this file exists, so a deep link like #/lv lands on home */
  if (/^#\/(lv|acc)/.test(location.hash || '') && window.APPHOOK && APPHOOK.route) {
    setTimeout(APPHOOK.route, 0);
  }
})();
