/* Scroll-reveal helper.
   Any element with [data-reveal] starts hidden (CSS) and gains .is-revealed
   once it enters the viewport. Stagger via [data-reveal-delay="120"] (ms).

   关键保证:动画只是增强,绝不能成为内容显示的前提。
   - 已在视口内的元素立即 reveal(不等 observer 异步回调),避免 PJAX 切页+滚动复位
     时序下 observer 漏判导致元素永久卡在 opacity:0。
   - observer 仍负责视口外元素滚动到时的入场。
   - 兜底超时:万一 observer 因任何原因没触发,到点强制显示。 */
(function () {
  var FALLBACK_MS = 1200;

  function show(el) {
    var delay = parseInt(el.dataset.revealDelay || '0', 10);
    if (delay > 0) {
      setTimeout(function () { el.classList.add('is-revealed'); }, delay);
    } else {
      el.classList.add('is-revealed');
    }
  }

  function inViewport(el) {
    var r = el.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var vw = window.innerWidth || document.documentElement.clientWidth;
    // 任意一部分进入视口即算(含完全在视口内)
    return r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw;
  }

  function reveal() {
    var els = document.querySelectorAll('[data-reveal]:not(.is-revealed)');
    if (!els.length) return;

    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-revealed'); });
      return;
    }

    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        show(e.target);
        obs.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    els.forEach(function (el) {
      // 兜底1:已经在视口内的,立即显示,不依赖 observer 异步回调
      if (inViewport(el)) {
        show(el);
        return;
      }
      io.observe(el);
      // 兜底2:超时保险,observer 万一没触发也强制显示
      setTimeout(function () {
        if (!el.classList.contains('is-revealed')) {
          show(el);
          io.unobserve(el);
        }
      }, FALLBACK_MS);
    });
  }

  // PJAX 换页后,等浏览器完成一帧布局再扫描,避免在 innerHTML 替换瞬间
  // 拿到未稳定的几何信息而误判视口位置。
  function revealAfterPaint() {
    requestAnimationFrame(function () {
      requestAnimationFrame(reveal);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', reveal);
  } else {
    reveal();
  }

  window.addEventListener('pjax:complete', revealAfterPaint);
})();
