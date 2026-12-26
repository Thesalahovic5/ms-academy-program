/* card.js — the shareable result card. One canvas, his branding, the student's score.
   Shared as an image where the phone can, downloaded where it cannot. */
(function () {
  'use strict';
  var W = 1080, H = 1350;
  var NAVY = '#1b2a4a', RED = '#d21d2b', GOLD = '#f2c14e', CREAM = '#f7f9fd';

  function brand() {
    var b = window.BRAND || {};
    return {
      academy: b.academy || 'أكاديمية مستر محمد صلاح',
      name: b.name || 'مستر محمد صلاح',
      phone: b.phone || '01555537241',
      site: b.site || (location.host || 'ms-academy-games.surge.sh')
    };
  }
  function loadImg(src) {
    return new Promise(function (res) {
      var i = new Image();
      i.crossOrigin = 'anonymous';
      i.onload = function () { res(i); };
      i.onerror = function () { res(null); };
      i.src = src;
    });
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function draw(o, logo) {
    var b = brand();
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d');

    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, NAVY);
    g.addColorStop(1, '#0f1a30');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = RED;
    ctx.beginPath(); ctx.arc(W - 60, -40, 300, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.12; ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(-80, H - 60, 380, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;

    /* logo */
    if (logo) {
      ctx.save();
      ctx.beginPath(); ctx.arc(W / 2, 190, 92, 0, Math.PI * 2); ctx.clip();
      ctx.drawImage(logo, W / 2 - 92, 98, 184, 184);
      ctx.restore();
      ctx.strokeStyle = RED; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(W / 2, 190, 95, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.textAlign = 'center';
    ctx.direction = 'rtl';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 46px "Segoe UI", Tahoma, Arial, sans-serif';
    ctx.fillText(b.academy, W / 2, 350);

    /* the card */
    ctx.fillStyle = CREAM;
    roundRect(ctx, 70, 400, W - 140, 700, 46);
    ctx.fill();

    ctx.fillStyle = NAVY;
    ctx.font = '900 34px "Segoe UI", Tahoma, Arial, sans-serif';
    ctx.fillText('My score in English games', W / 2, 480);

    ctx.fillStyle = RED;
    ctx.font = '900 190px "Segoe UI", Tahoma, Arial, sans-serif';
    ctx.save();
    ctx.direction = 'ltr';
    ctx.fillText(String(o.score) + ' / ' + String(o.total), W / 2, 690);
    ctx.restore();

    ctx.fillStyle = NAVY;
    ctx.font = '900 62px "Segoe UI", Tahoma, Arial, sans-serif';
    ctx.fillText(o.pct + '% correct', W / 2, 780);

    if (o.level) {
      ctx.fillStyle = '#4a5a75';
      ctx.font = '800 40px "Segoe UI", Tahoma, Arial, sans-serif';
      ctx.fillText(o.level, W / 2, 850);
    }
    if (o.coins != null) {
      ctx.fillStyle = '#8a6d1f';
      ctx.font = '900 46px "Segoe UI", Tahoma, Arial, sans-serif';
      ctx.fillText(o.coins + ' coins', W / 2, 930);
    }
    if (o.name) {
      ctx.fillStyle = NAVY;
      ctx.font = '900 44px "Segoe UI", Tahoma, Arial, sans-serif';
      ctx.fillText(o.name, W / 2, 1010);
    }
    ctx.fillStyle = '#6b7a94';
    ctx.font = '800 32px "Segoe UI", Tahoma, Arial, sans-serif';
    ctx.fillText('Play too', W / 2, 1065);

    ctx.fillStyle = NAVY;
    ctx.font = '900 40px "Segoe UI", Tahoma, Arial, sans-serif';
    ctx.fillText(b.site, W / 2, 1170);

    ctx.fillStyle = GOLD;
    ctx.font = '900 40px "Segoe UI", Tahoma, Arial, sans-serif';
    ctx.fillText(b.name + ' · ' + b.phone, W / 2, 1250);

    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.font = '800 28px "Segoe UI", Tahoma, Arial, sans-serif';
    ctx.fillText('ألعاب من كلمات المنهج وبنك الأسئلة', W / 2, 1305);
    return cv;
  }

  function text(o) {
    var b = brand();
    return 'جبت ' + o.score + ' من ' + o.total + ' في ألعاب الإنجليزي بتاعت ' + b.name + ' 🎮\n' +
      'العب انت كمان: https://' + b.site + '\n' + b.phone;
  }

  /* one place that puts a file on the phone: the download attribute first,
     because the share sheet is missing or broken on a lot of cheap Android phones */
  function save(blob, name) {
    try {
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.rel = 'noopener';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        if (a.parentNode) a.parentNode.removeChild(a);
        URL.revokeObjectURL(url);
      }, 15000);
      return true;
    } catch (e) {
      return false;
    }
  }

  function build(o) {
    return loadImg('logo.png').then(function (logo) {
      var cv = draw(o, logo);
      return new Promise(function (res) {
        cv.toBlob(function (b) { res(b); }, 'image/png');
      });
    });
  }

  window.CARD = {
    blob: build,
    save: save,
    /* the plain «تحميل» button: always an image file in Downloads, no share sheet needed */
    download: function (o, cb) {
      return build(o).then(function (b) {
        if (!b) { if (cb) cb(false, 0); return 0; }
        var ok = save(b, 'ms-academy-score.png');
        if (cb) cb(ok, b.size);
        return b.size;
      });
    },
    share: function (o, onMsg) {
      var msg = onMsg || function () {};
      return build(o).then(function (blob) {
        if (!blob) { msg('مش عارفين نعمل الكارت — جرّب تاني.'); return false; }
        var txt = text(o);
        var file = null;
        try { file = new File([blob], 'ms-academy-score.png', { type: 'image/png' }); } catch (e) {}
        if (file && navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
          return navigator.share({ files: [file], text: txt, title: 'نتيجتي في ألعاب مستر محمد صلاح' })
            .then(function () { return true; }, function () { return false; });
        }
        save(blob, 'ms-academy-score.png');
        if (navigator.share) {
          navigator.share({ text: txt, title: 'نتيجتي' }).catch(function () {});
        }
        msg('الكارت اتنزّل على موبايلك — ابعته على فيسبوك أو واتساب 📤');
        return true;
      });
    }
  };
})();
