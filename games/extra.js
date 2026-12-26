/* extra.js — the competition, the store, the paid test, the sponsor slot and the ad.
   Everything here reads the server; nothing is stored on the phone except the ad clock. */
(function () {
  'use strict';
  var SB = 'https://nvgjoudgbycktynujbin.supabase.co';
  var SBK = 'sb_publishable_I8OGzqzm6ly1_iewi5AmOQ_BvhZAJ2e';
  var XR = {};
  var EXTRA = null;
  var ADKEY = 'msgames.ad.v1';

  function app() { return document.getElementById('app'); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function H() { return window.APPHOOK || {}; }
  function rpc(fn, body) {
    return fetch(SB + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: { 'apikey': SBK, 'Authorization': 'Bearer ' + SBK, 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {})
    }).then(function (r) { return r.json(); }).catch(function () { return null; });
  }
  function extras() {
    if (EXTRA) return Promise.resolve(EXTRA);
    return rpc('game_extras', {}).then(function (r) { EXTRA = r || {}; return EXTRA; });
  }
  XR.extras = extras;

  /* ---------- the sponsor line ---------- */
  XR.paintSponsor = function () {
    var box = document.getElementById('spon');
    if (!box) return;
    extras().then(function (e) {
      var s = e && e.sponsor;
      if (!s || !s.text) { box.innerHTML = ''; return; }
      var inner = (s.img ? '<img src="' + esc(s.img) + '" alt="">' : '') +
        '<span class="sp-t"><b>' + esc(s.text) + '</b><small>إعلان</small></span>';
      box.innerHTML = s.url
        ? '<a class="spon" href="' + esc(s.url) + '" target="_blank" rel="noopener">' + inner + '</a>'
        : '<div class="spon">' + inner + '</div>';
    });
  };

  /* ---------- the 5-second ad: between levels, or after every N questions ---------- */
  var adShowing = false, adLast = 0;
  function showAd(ad, done) {
    adShowing = true;
    adLast = Date.now();
    var left = 5;
    var ov = document.createElement('div');
    ov.className = 'adov';
    ov.innerHTML = '<div class="adcard">' +
      (ad.video
        ? '<video src="' + esc(ad.video) + '" autoplay muted playsinline></video>'
        : '<img src="' + esc(ad.img) + '" alt="">') +
      (ad.text ? '<div class="adtx">' + esc(ad.text) + '</div>' : '') +
      '<div class="adcd"><b id="adsec">5</b><span>ثانية</span></div></div>';
    document.body.appendChild(ov);
    var t = setInterval(function () {
      left--;
      var el = document.getElementById('adsec');
      if (el) el.textContent = String(Math.max(0, left));
      if (left <= 0) {
        clearInterval(t);
        ov.classList.add('out');
        setTimeout(function () {
          if (ov.parentNode) ov.parentNode.removeChild(ov);
          adShowing = false;
          done();
        }, 260);
      }
    }, 1000);
  }
  function adReady(ad) { return !!(ad && (ad.img || ad.video)); }

  /* between levels: respects the minutes setting so it never nags */
  XR.adMaybe = function (done) {
    extras().then(function (e) {
      var ad = e && e.ad;
      if (!adReady(ad) || adShowing) { done(); return; }
      var every = Math.max(1, Number(ad.every_min) || 20) * 60000;
      var last = 0;
      try { last = Number(localStorage.getItem(ADKEY) || 0); } catch (err) {}
      if (Date.now() - last < every) { done(); return; }
      try { localStorage.setItem(ADKEY, String(Date.now())); } catch (err) {}
      showAd(ad, done);
    });
  };

  /* inside a level, after every N answered questions — never on a question in progress,
     never on the last one, and never twice inside a minute */
  XR.midMaybe = function (i, total) {
    extras().then(function (e) {
      var ad = e && e.ad;
      if (!adReady(ad) || !ad.in_level || adShowing) return;
      var n = Number(ad.every_q) || 0;
      if (n <= 0 || i <= 0 || i >= total || i % n !== 0) return;
      if (Date.now() - adLast < 60000) return;
      showAd(ad, function () {});
    });
  };

  /* ---------- the ranking ---------- */
  function rankScreen(gid) {
    var grades = (H().grades || []).filter(function (g) { return g.id !== 'omar' && g.id !== 'found'; });
    var cur = gid || '';
    app().innerHTML = '<div class="screen"><button class="back" type="button" id="rkback">→ رجوع</button>' +
      '<h1 class="h1">الترتيب 🏆</h1><p class="lead">أعلى 15 طالب. مكانك الحقيقي تحت مهما كان.</p>' +
      '<div class="rktabs" id="rktabs"></div><div id="rkbody"><div class="loading"><span class="spin"></span></div></div></div>';
    document.getElementById('rkback').addEventListener('click', function () { location.hash = '#/lv'; });
    var tabs = '<button class="rktab' + (cur ? '' : ' on') + '" data-g="" type="button">كل الصفوف</button>';
    grades.forEach(function (g) {
      tabs += '<button class="rktab' + (cur === g.id ? ' on' : '') + '" data-g="' + g.id + '" type="button">' + esc(g.ar) + '</button>';
    });
    document.getElementById('rktabs').innerHTML = tabs;
    Array.prototype.forEach.call(document.querySelectorAll('.rktab'), function (b) {
      b.addEventListener('click', function () { location.hash = '#/rank' + (b.getAttribute('data-g') ? '/' + b.getAttribute('data-g') : ''); });
    });

    var code = window.ECO ? ECO.code() : '';
    rpc('game_rank', { p_code: code, p_grade: cur || null }).then(function (r) {
      var box = document.getElementById('rkbody');
      if (!box) return;
      if (!r || !r.ok) { box.innerHTML = '<div class="card"><p class="prompt ar">النت واقع شوية</p></div>'; return; }
      var top = r.top || [], me = r.me;
      if (!top.length) {
        box.innerHTML = '<div class="card"><p class="prompt ar">لسه مفيش نتايج</p>' +
          '<p class="hint">أول ما حد يخلّص مرحلة، اسمه يظهر هنا.</p></div>';
        return;
      }
      var h = '';
      if (top.length >= 3) {
        var order = [1, 0, 2];
        h += '<div class="podium">';
        order.forEach(function (k) {
          var x = top[k];
          if (!x) return;
          var cls = k === 0 ? 'p1' : k === 1 ? 'p2' : 'p3';
          var med = k === 0 ? '🥇' : k === 1 ? '🥈' : '🥉';
          h += '<div class="pod ' + cls + '"><div class="pmed">' + med + '</div>' +
            '<div class="pname">' + esc(x.name || '—') + '</div>' +
            '<div class="ppts">' + (x.score || 0) + '</div>' +
            '<div class="psub">' + esc(gradeName(x.grade)) + '</div></div>';
        });
        h += '</div>';
      }
      h += '<div class="card rkcard"><div class="rkhead"><span>#</span><span>الطالب</span><span>النقط</span></div>';
      top.forEach(function (x, i) {
        var medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : String(x.rank);
        h += '<div class="rkrow' + (me && me.name && x.name === me.name && x.rank === me.rank ? ' me' : '') + '">' +
          '<span class="rknum">' + medal + '</span>' +
          '<span class="rkname">' + esc(x.name || '—') + '<small>' + esc(levelGrade(x.level, x.grade)) + (shortLevel(x.level) ? ' · ' + esc(shortLevel(x.level)) : '') + '</small></span>' +
          '<span class="rkpts">' + (x.score || 0) + '</span></div>';
      });
      h += '</div>';
      if (me) {
        h += '<div class="card rkme"><div class="rkmt">مكانك</div>' +
          '<div class="rkrow me"><span class="rknum">' + (me.rank || '—') + '</span>' +
          '<span class="rkname">' + esc(me.name || '') + '<small>' + (me.score || 0) + ' نقطة · ' + (me.runs || 0) + ' مرحلة</small></span>' +
          '<span class="rkpts">' + (me.rank ? '#' + me.rank : '') + '</span></div>' +
          '<div class="hint">من ' + (r.count || 0) + ' طالب في القائمة دي</div></div>';
      } else {
        h += '<div class="card"><p class="hint">العب مرحلة عشان تدخل الترتيب.</p></div>';
      }
      box.innerHTML = h;
    });
  }
  function gradeName(g) {
    var f = (H().grades || []).filter(function (x) { return x.id === g; })[0];
    return f ? f.ar : (g || '');
  }
  function shortLevel(k) {
    if (!k) return '';
    var m = /:g(\d+)$/.exec(k);
    if (m) return 'مرحلة ' + (Number(m[1]) + 1);
    m = /:u(\d+)$/.exec(k);
    if (m) return 'الوحدة ' + (Number(m[1]) + 1);
    return '';
  }
  function levelGrade(k, fallback) {
    var m = /^([a-z]+\d*):/.exec(k || '');
    return m ? gradeName(m[1]) : gradeName(fallback);
  }

  /* the money doors: shown only when he has switched them on */
  XR.paintDoors = function () {
    extras().then(function (e) {
      ['lnkstore', 'lnkstore2'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.hidden = !(e && e.store_on);
      });
      var t = document.getElementById('lnktest');
      if (t) t.hidden = !(e && e.test_on);
    });
  };

  /* ---------- the store shell ---------- */
  function storeScreen() {
    app().innerHTML = '<div class="screen"><button class="back" type="button" id="stback">→ رجوع</button>' +
      '<h1 class="h1">الملازم 📚</h1><div id="stbody"><div class="loading"><span class="spin"></span></div></div></div>';
    document.getElementById('stback').addEventListener('click', function () { location.hash = '#/lv'; });
    extras().then(function (e) {
      var box = document.getElementById('stbody');
      if (!e || !e.store_on) {
        box.innerHTML = '<div class="card"><p class="prompt ar">الملازم مقفولة دلوقتي</p>' +
          '<p class="hint">مستر محمد هيفتحها قريب.</p></div>';
        return;
      }
      var books = (e && e.books) || [];
      var h = '';
      if (!books.length) {
        h = '<div class="card"><p class="prompt ar">الملازم قريباً</p><p class="hint">مستر محمد بيجهزها.</p></div>';
      } else {
        books.forEach(function (b) {
          h += '<div class="card book"><div class="bk-t">' + esc(b.title) + '</div>' +
            (b.note ? '<div class="bk-n">' + esc(b.note) + '</div>' : '') +
            '<div class="bk-p">' + (b.price_egp || 0) + ' جنيه</div></div>';
        });
      }
      h += '<div class="card"><div class="acc-inv-t">عندك كود؟</div>' +
        '<div class="acc-inv-s">بعد ما تحوّل الفلوس (فودافون كاش أو إنستاباي) مستر محمد بيبعتلك كود. اكتبه هنا ويفتح لك الملزمة.</div>' +
        '<input class="ginput" id="bkin" dir="ltr" placeholder="الكود">' +
        '<button class="btn primary" type="button" id="bkgo">افتح الملزمة</button>' +
        '<div class="hint" id="bkmsg"></div><div id="bkout"></div></div>';
      box.innerHTML = h;
      document.getElementById('bkgo').addEventListener('click', function () {
        var v = (document.getElementById('bkin').value || '').trim();
        var msg = document.getElementById('bkmsg');
        if (!v) { msg.textContent = 'اكتب الكود.'; return; }
        msg.textContent = 'بنتأكد…';
        rpc('game_book_redeem', { p_code: window.ECO ? ECO.code() : '', p_in: v }).then(function (r) {
          if (!r || !r.ok) {
            msg.textContent = !r ? 'النت واقع — جرّب تاني.' :
              r.reason === 'used' ? 'الكود ده مستخدم قبل كده.' :
              r.reason === 'bad_code' ? 'الكود مش صح.' : 'مش عارفين نفتحه دلوقتي.';
            return;
          }
          msg.textContent = 'اتفتحت ✓';
          document.getElementById('bkout').innerHTML = '<a class="btn primary" href="' + esc(r.url || '#') +
            '" target="_blank" rel="noopener">افتح ' + esc(r.title || 'الملزمة') + '</a>';
        });
      });
    });
  }

  /* ---------- the paid test ---------- */
  function testScreen(gid) {
    var g = (H().gradeById || function () { return null; })(gid);
    extras().then(function (e) {
      if (!e || !e.test_on) {
        app().innerHTML = '<div class="screen"><button class="back" type="button" id="tsback2">→ رجوع</button>' +
          '<div class="card"><p class="prompt ar">امتحان الشهادة مقفول دلوقتي</p>' +
          '<p class="hint">مستر محمد هيفتحه قريب.</p></div></div>';
        document.getElementById('tsback2').addEventListener('click', function () { location.hash = '#/lv'; });
        return;
      }
      var price = (e && e.test_price_egp) || 20;
      app().innerHTML = '<div class="screen"><button class="back" type="button" id="tsback">→ رجوع</button>' +
        '<div class="card lventry"><div class="lve-k">امتحان المستوى</div>' +
        '<h1 class="h1">' + esc(g ? g.ar : gid) + '</h1>' +
        '<div class="lve-rows">' +
          '<div><span>عدد الأسئلة</span><b>50</b></div>' +
          '<div><span>الشهادة</span><b>' + price + ' جنيه</b></div>' +
          '<div><span>الشهادة</span><b>باسمك وتوقيع مستر محمد</b></div>' +
        '</div>' +
        '<div class="hint" style="margin:8px 0">الشهادة بتتصدر بعد ما مستر محمد يأكد الدفع (فودافون كاش أو إنستاباي).</div>' +
        '<div class="actions"><button class="btn primary" type="button" id="tsgo">ابدأ الامتحان</button></div>' +
        '</div></div>';
      document.getElementById('tsback').addEventListener('click', function () { location.hash = '#/lv'; });
      document.getElementById('tsgo').addEventListener('click', function () {
        H().loadGrade(gid, function (data) {
          var c = { g: gid, type: 'quiz', seed: Math.floor(Math.random() * 900000) + 1000, src: 'q', n: 50, test: true };
          var game = window.GE.buildGame(data, c);
          if (!game.ok || !game.items || !game.items.length) {
            c.src = 'w'; c.units = undefined;
            game = window.GE.buildGame(data, c);
          }
          if (!game.ok || !game.items || !game.items.length) {
            app().innerHTML = '<div class="screen"><div class="card"><p class="prompt ar">مفيش أسئلة كفاية للامتحان 😅</p></div></div>';
            return;
          }
          H().startGame(c, game, data);
        }, function () {
          app().innerHTML = '<div class="screen"><div class="card"><p class="prompt ar">النت واقع شوية</p></div></div>';
        });
      });
    });
  }

  /* called from app.js when a test finishes */
  XR.testDone = function (c, score, total) {
    var pct = total ? Math.round(score / total * 100) : 0;
    app().innerHTML = '<div class="screen"><div class="card result">' +
      '<img class="rlogo" src="logo.png" alt="" width="66" height="66">' +
      '<div class="big" dir="ltr">' + score + ' / ' + total + '</div>' +
      '<div class="of">' + pct + '% صح</div>' +
      '<div class="msg">' + (pct >= 70 ? 'عدّيت! 🎉' : 'محتاج 70% للشهادة — جرّب تاني') + '</div>' +
      '<div id="tsres" class="lvres"><span class="spin"></span></div>' +
      '<div class="actions"><a class="btn ghost" href="#/lv">كل المراحل</a>' +
      '<a class="btn" href="#/acc" style="background:#1b2a4a;color:#fff">حسابي</a></div></div></div>';
    rpc('game_test_finish', { p_code: window.ECO ? ECO.code() : '', p_grade: c.g, p_score: score, p_total: total })
      .then(function (r) {
        var box = document.getElementById('tsres');
        if (!box) return;
        if (!r || !r.ok) { box.innerHTML = '<div class="lvr-row warn">النت واقع — جرّب تاني.</div>'; return; }
        box.innerHTML = '<div class="lvr-row gold"><span>رقم الامتحان</span><b dir="ltr">' + esc(r.number) + '</b></div>' +
          '<div class="lvr-row"><span>الشهادة</span><b>' + r.price_egp + ' جنيه — كلّم مستر محمد بعد التحويل</b></div>';
      });
  };

  /* ---------- routes ---------- */
  XR.route = function (h) {
    var m;
    if (h === '#/rank' || (m = h.match(/^#\/rank\/([a-z0-9]+)$/))) {
      rankScreen(m ? m[1] : '');
      return true;
    }
    if (h === '#/store') { storeScreen(); return true; }
    if ((m = h.match(/^#\/test\/([a-z0-9]+)$/))) { testScreen(m[1]); return true; }
    return false;
  };

  window.XR = XR;

  /* app.js routes once before this file exists, so a deep link like #/rank lands on home */
  if (/^#\/(rank|store|test)/.test(location.hash || '') && window.APPHOOK && APPHOOK.route) {
    setTimeout(APPHOOK.route, 0);
  }
})();
