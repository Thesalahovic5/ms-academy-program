/* hub.js — the home hub: six glossy doors around the boy.
   Tapping a door walks the boy to it, then the screen opens. */
(function () {
  'use strict';

  function app() { return document.getElementById('app'); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmt(n) { return (Number(n) || 0).toLocaleString('en-US'); }

  var KID_SVG = '<svg class="ksvg" viewBox="0 0 90 120" aria-hidden="true">' +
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

  /* the boy: rendered art on top, the light SVG only while the art loads */
  var KID = '<div class="hubkid">' + KID_SVG +
    '<img class="kimg kp" src="img/boy-point.webp" alt="" decoding="async" onload="this.parentNode.classList.add(\'kidok\')">' +
    '<img class="kimg kw" src="img/boy-walk.webp" alt="" decoding="async">' +
    '</div>';

  var HUB = {
    screen: function () {
      var eco = window.ECO;
      var cfg = (eco && eco.cfg) || {};
      var player = eco && eco.player;
      var gid = (player && player.grade) || (function () {
        try { return localStorage.getItem('msgames.grade.v1') || 'prim5'; } catch (e) { return 'prim5'; }
      })();

      var doors = [
        { k: 'lv', ico: '🗺️', img: 'ic-levels', t: 'المراحل', sub: 'اختار مرحلتك', go: '#/lv', c1: '#ffc93c', c2: '#e07a00' },
        { k: 'rank', ico: '🏆', img: 'ic-rank', t: 'الترتيب', sub: 'أعلى 15 طالب', go: '#/rank', c1: '#b07cff', c2: '#6d28d9' },
        { k: 'acc', ico: '👤', img: 'ic-account', t: 'حسابي', sub: 'كوينزك ومكافآتك', go: '#/acc', c1: '#4ec3ff', c2: '#1f5fe0' },
        { k: 'store', ico: '📚', img: 'ic-books', t: 'الملازم', sub: 'ملازم ومراجعات', go: '#/store', c1: '#5ee29a', c2: '#0f9d58', only: 'store_on' },
        { k: 'test', ico: '🎓', img: 'ic-test', t: 'امتحان المستوى', sub: 'امتحن واطلع شهادة', go: '#/test/' + gid, c1: '#ff8fb4', c2: '#e11d48', only: 'test_on' },
        { k: 'invite', ico: '🎁', img: 'ic-invite', t: 'دعوة صحابك', sub: 'لينكك وهديتك', go: '#/acc', invite: true, c1: '#63e6d0', c2: '#0f9d8f' }
      ];

      var shown = doors.filter(function (d) { return !d.only || cfg[d.only]; });

      var html = '<div class="screen hub">' +
        '<div class="hubtop">' +
          '<img class="hubav" src="logo.png" alt="">' +
          '<div class="hubwho"><div class="hubhi">' + (cfg.trial_mode ? 'نظام تجريبي' : 'أهلاً بيك') + '</div>' +
            '<div class="hubname">' + esc((player && (player.name_en || player.name)) || 'بطل') + '</div></div>' +
          '<div class="hubcoin"><b>' + fmt(eco ? eco.balance() : 0) + '</b><span>كوين</span></div>' +
        '</div>' +
        '<h1 class="hubtitle">اختار تلعب إيه؟</h1>' +
        '<div class="hubstage" id="hubstage">' +
          '<div class="hubgrid">' +
          shown.map(function (d, i) {
            return '<button class="hubdoor" type="button" data-go="' + d.go + '" data-k="' + d.k + '"' +
              (d.invite ? ' data-invite="1"' : '') +
              ' style="--c1:' + d.c1 + ';--c2:' + d.c2 + '">' +
              '<span class="hdi"><img class="hdimg" src="img/' + d.img + '.webp" alt="" decoding="async"' +
                ' onload="this.parentNode.classList.add(\'ok\')"><span class="hdemoji">' + d.ico + '</span></span>' +
              '<span class="hdt">' + d.t + '</span>' +
              '<span class="hds">' + d.sub + '</span></button>';
          }).join('') +
          '</div>' +
          '<div class="hubfloor"><span class="hubshadow"></span>' + KID + '</div>' +
        '</div>' +
        '<div class="hublinks">' +
          '<a class="hublink" href="#/games">الألعاب والمنهج</a>' +
          '<a class="hublink" href="#/f">التأسيس</a>' +
        '</div>' +
        '</div>';

      var el = app();
      if (!el) return;
      el.innerHTML = html;
      window.scrollTo(0, 0);

      if (window.ECO && ECO.refresh && !HUB._boot) {
        HUB._boot = 1;
        ECO.refresh().then(function () {
          var h = location.hash;
          if (!h || h === '#/' || h === '#/hub') HUB.screen();
        }).catch(function () {});
      }

      var kid = el.querySelector('.hubkid');
      var stage = el.querySelector('.hubstage');
      var busy = false;

      Array.prototype.forEach.call(el.querySelectorAll('.hubdoor'), function (btn) {
        btn.addEventListener('click', function () {
          if (busy) return;
          busy = true;
          btn.classList.add('on');
          var target = btn.getAttribute('data-go');
          var invite = btn.getAttribute('data-invite');
          if (kid && stage) {
            var sr = stage.getBoundingClientRect();
            var br = btn.getBoundingClientRect();
            var kr = kid.getBoundingClientRect();
            var dx = (br.left + br.width / 2) - (kr.left + kr.width / 2);
            /* he stops lower on the door, head over its name, so the icon stays clear */
            var dy = (br.top + br.height * 0.62) - kr.top;
            kid.classList.add('walk');
            kid.style.transform = 'translate(' + Math.round(dx) + 'px,' + Math.round(dy) + 'px) scale(.82)';
            /* he fades as he reaches the door, so its name stays readable under him */
            setTimeout(function () { kid.style.opacity = '.45'; }, 300);
          }
          setTimeout(function () {
            if (invite) {
              try { sessionStorage.setItem('msgames.invite', '1'); } catch (e) {}
            }
            location.hash = target;
            if (invite) setTimeout(function () {
              var b = document.querySelector('.acc-inv') || document.getElementById('invite');
              if (b && b.scrollIntoView) b.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 700);
            busy = false;
          }, 560);
        });
      });
    }
  };

  window.HUB = HUB;
})();
