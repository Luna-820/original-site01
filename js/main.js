$(function () {
  /*=================================================
    ハンバーガーメニュー（SP）
  ==================================================*/
  (() => {
    const $header = $("header");
    const $mask = $(".mask");
    const $hamburger = $(".hamburger");
    const $menuLinks = $(".hamburger-menu a"); // ★ SPメニュー内リンク

    const openMenu = () => {
      $header.addClass("open");
      document.body.classList.add("no-scroll"); // スクロールロック
    };
    const closeMenu = () => {
      $header.removeClass("open");
      document.body.classList.remove("no-scroll");
    };

    $hamburger.on("click", () => {
      if ($header.hasClass("open")) closeMenu();
      else openMenu();
    });

    // マスククリックで閉じる
    $mask.on("click", closeMenu);

    // Escキーで閉じる
    $(document).on("keydown", (e) => {
      if (e.key === "Escape" && $header.hasClass("open")) closeMenu();
    });

    // ★ メニュー内リンクを押したら先に閉じる
    $menuLinks.on("click", function (e) {
      const href = $(this).attr("href") || "";

      // 内部リンク(#xxx)はデフォルトのジャンプを止めて、閉じた後にスクロール
      if (href.startsWith("#")) {
        e.preventDefault();
        const el = document.querySelector(href);
        closeMenu();

        // マスクのフェードがあれば少し待ってからスクロール
        setTimeout(() => {
          if (el) {
            const y = el.getBoundingClientRect().top + window.pageYOffset;
            // 固定ヘッダー分のオフセットが必要ならここで引く
            window.scrollTo({ top: y, behavior: "smooth" });
          }
        }, 150); // マスクのtransitionに合わせて調整
      } else {
        // 外部リンクはそのまま遷移（先に閉じておく）
        closeMenu();
      }
    });
  })();

  /*=================================================
アコーディオンFAQ
===================================================*/
  $(function () {
    $('.question').on('click', function () {
      var parent = $(this).closest('.faq_items');

      // クリックしたものをトグル、他は閉じる
      if (parent.hasClass('active')) {
        parent.removeClass('active');
        parent.find('.answer').slideUp(300);
      } else {
        $('.faq_items').removeClass('active');
        $('.answer').slideUp(300);
        parent.addClass('active');
        parent.find('.answer').slideDown(300);
      }
    });
  });

/*=================================================
  ファーストビュー切り替え（NoochPop用）
=================================================*/
(() => {
  const fv   = document.getElementById('fv');
  const imgCur = fv.querySelector('.fv--current');
  const imgNext = fv.querySelector('.fv--next');
  const list = document.getElementById('flavorButtons');
  const btns = Array.from(list.querySelectorAll('.flavor-btn'));

  /* ▼ ミニポップコーン配置：PC=半円 / TB=右縦並び / SP=横並び ▼ */
  const BP_TB = 900;     // _mixin.scss の tb と合わせる
  const BP_SP = 425;     // ★ 変更: 425px 以下は横並びにする
  const mqTb = window.matchMedia(`(max-width:${BP_TB}px)`);
  const mqSp = window.matchMedia(`(max-width:${BP_SP}px)`); // ★ 追加

  function clearInline(li){
    li.style.position  = '';
    li.style.left      = '';
    li.style.top       = '';
    li.style.transform = '';
  }

  function layoutDesktop(){ // PC: 半円配置
    const offset = -30;
    const angles = [-160, -132, -105, -77, -50, -23];
    const radius = parseFloat(getComputedStyle(list).getPropertyValue('--radius')) || 320;

    btns.forEach((btn, i) => {
      const li = btn.closest('li');
      const deg = (angles[i] ?? (-180 + (i * 180 / Math.max(1, btns.length - 1)))) + offset;
      const rad = (deg * Math.PI) / 180;
      const x = Math.cos(rad) * radius;
      const y = Math.sin(rad) * radius;
      li.style.position = 'absolute';
      li.style.left = '0';
      li.style.top  = '0';
      li.style.transform = `translate(${x}px, ${y}px)`;
    });

    list.classList.add('is-arc');
    list.classList.remove('is-col','is-row'); // ★ 変更
  }

  function layoutTablet(){ // TB: 右縦並び
    btns.forEach(btn => clearInline(btn.closest('li'))); // ★ 重要：インライン解除
    list.classList.add('is-col');  // ★ 追加
    list.classList.remove('is-arc','is-row'); // ★ 追加
  }

  function layoutPhone(){ // SP: 横並び
    btns.forEach(btn => clearInline(btn.closest('li'))); // ★ 重要：インライン解除
    list.classList.add('is-row');  // ★ 追加
    list.classList.remove('is-arc','is-col'); // ★ 追加
  }

  function layoutFlavorButtons(){
    // ★ 変更: 3段階に分岐
    if (mqSp.matches){
      layoutPhone();   // 425px 以下：横並び
    } else if (mqTb.matches){
      layoutTablet();  // 426〜900px：縦並び
    } else {
      layoutDesktop(); // 900px 超：半円
    }
  }

  layoutFlavorButtons();
  mqTb.addEventListener('change', layoutFlavorButtons); // ★ 変更
  mqSp.addEventListener('change', layoutFlavorButtons); // ★ 追加
  window.addEventListener('resize', layoutFlavorButtons);

  /* ここから下はあなたの既存ローテーション処理そのまま */
  const sources = btns.map(b => b.dataset.src);
  sources.forEach(u => { const im = new Image(); im.src = u; });

  const findIndexBySrc = (abs) => {
    const idx = sources.findIndex(s => abs.endsWith(s));
    return idx >= 0 ? idx : 0;
  };

  let isAnimating = false;
  let currentIdx = findIndexBySrc(imgCur.src);
  let pendingIdx = null;

  function forceFinishCurrent() {
    if (!isAnimating) return;
    imgNext.getAnimations?.().forEach(a => a.cancel());
    if (imgNext.src) {
      imgCur.src = imgNext.src;
      if (pendingIdx != null) currentIdx = pendingIdx;
    }
    imgNext.classList.remove('is-revealing', 'is-next');
    imgNext.style.clipPath = 'circle(0 at var(--cx) var(--cy))';
    imgNext.style.webkitClipPath = 'circle(0 at var(--cx) var(--cy))';
    isAnimating = false;
    pendingIdx = null;
  }

  function switchFV(fromBtn, nextSrc, nextIdx) {
    if (!nextSrc || imgCur.src.endsWith(nextSrc)) return;
    forceFinishCurrent();
    isAnimating = true;
    pendingIdx = nextIdx;

    const fvRect = fv.getBoundingClientRect();
    const targetRect = (fromBtn.querySelector('img')?.getBoundingClientRect?.()) || fromBtn.getBoundingClientRect();
    const bx = targetRect.left + targetRect.width / 2;
    const by = targetRect.top + targetRect.height / 2;
    const cx = ((bx - fvRect.left) / fvRect.width) * 100;
    const cy = ((by - fvRect.top) / fvRect.height) * 100;

    imgNext.style.setProperty('--cx', `${cx}%`);
    imgNext.style.setProperty('--cy', `${cy}%`);
    imgNext.src = nextSrc;
    imgNext.style.clipPath = 'circle(0 at var(--cx) var(--cy))';
    imgNext.style.webkitClipPath = 'circle(0 at var(--cx) var(--cy))';
    requestAnimationFrame(() => { imgNext.classList.add('is-revealing'); });

    const onEnd = () => {
      imgNext.classList.remove('is-revealing');
      imgCur.src = nextSrc;
      imgNext.style.clipPath = 'circle(0 at var(--cx) var(--cy))';
      imgNext.style.webkitClipPath = 'circle(0 at var(--cx) var(--cy))';
      isAnimating = false;
      currentIdx = nextIdx;
      imgNext.removeEventListener('animationend', onEnd);
    };
    imgNext.addEventListener('animationend', onEnd, { once: true });
  }

  btns.forEach((btn, idx) => {
    btn.addEventListener('click', () => { switchFV(btn, btn.dataset.src, idx); resetAuto(); });
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); switchFV(btn, btn.dataset.src, idx); resetAuto(); }
    });
  });

  const INTERVAL = 5000;
  let timerId;
  function autoNext(){ if (!isAnimating){ const nextIdx = (currentIdx + 1) % btns.length; const btn = btns[nextIdx]; switchFV(btn, btn.dataset.src, nextIdx);} }
  function startAuto(){ stopAuto(); timerId = setInterval(autoNext, INTERVAL); }
  function stopAuto(){ if (timerId) clearInterval(timerId); timerId = null; }
  function resetAuto(){ startAuto(); }

  document.addEventListener('visibilitychange', () => { document.hidden ? stopAuto() : startAuto(); });
  [fv, list].forEach(el => { el.addEventListener('mouseenter', stopAuto); el.addEventListener('mouseleave', startAuto); });

  startAuto();
})();

  /*=================================================
  Flavor横スクロール
  ==================================================*/
  (() => {
    const section = document.getElementById('flavor-strip');
    const track = document.getElementById('stripTrack');
    if (!section || !track) return;

    // スライド枚数を自動反映
    const slides = track.children.length;
    section.style.setProperty('--slides', slides);

    let start = 0, end = 0, maxX = 0;

    function measure() {
      // ページ上での開始位置（スクロールY）
      const rect = section.getBoundingClientRect();
      const pageY = window.scrollY || window.pageYOffset;
      start = pageY + rect.top;

      // sticky中に動く縦距離（= (slides-1) * 100vh）
      end = start + (window.innerHeight * (slides - 1));

      // 横方向に動かす最大距離
      maxX = track.scrollWidth - window.innerWidth;
    }

    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

    let ticking = false;
    function onScroll() {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY || window.pageYOffset;
        const t = clamp((y - start) / (end - start), 0, 1); // 0→1
        const x = -t * maxX;
        track.style.transform = `translateX(${x}px)`;
        ticking = false;
      });
    }

    // 初期化
    measure(); onScroll();
    window.addEventListener('resize', () => { measure(); onScroll(); });
    window.addEventListener('scroll', onScroll, { passive: true });
  })();

  /*=================================================
  To the Top
  ==================================================*/

  (() => {
    const btn = document.getElementById('toTop');
    if (!btn) return;

    const SHOW_AT = 200;

    // window 以外がスクロールしている場合にも対応
    const scroller =
      document.scrollingElement || document.documentElement;

    const getScrollTop = () =>
      window.scrollY || scroller.scrollTop || 0;

    const onScroll = () => {
      if (getScrollTop() > SHOW_AT) btn.classList.add('is-visible');
      else btn.classList.remove('is-visible');
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();

    btn.addEventListener('click', () => {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
    });
  })();
});





