(function () {
  var headingsData = null;
  var activeLink = null;
  var linksCache = null;
  var navEl = null;
  var rafId = null;
  var lastY = -1;

  function setActive(link) {
    if (activeLink === link) return;
    if (linksCache) linksCache.forEach(function (l) { l.classList.remove('is-active'); });
    if (!link) { activeLink = null; return; }
    link.classList.add('is-active');
    activeLink = link;

    if (!navEl || navEl.scrollHeight <= navEl.clientHeight + 4) return;
    var navRect = navEl.getBoundingClientRect();
    var linkRect = link.getBoundingClientRect();
    var margin = 24;
    if (linkRect.top < navRect.top + margin) {
      navEl.scrollTop += linkRect.top - navRect.top - margin;
    } else if (linkRect.bottom > navRect.bottom - margin) {
      navEl.scrollTop += linkRect.bottom - navRect.bottom + margin;
    }
  }

  function computeThresholds() {
    if (!headingsData || !headingsData.length) return;
    var sy = window.scrollY;
    var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    var lastAbsPos = headingsData[headingsData.length - 1].el.getBoundingClientRect().top + sy;
    var lastDist = lastAbsPos - 120;
    var ratio = lastDist > 0 ? Math.min(1, maxScroll / lastDist) : 1;
    for (var i = 0; i < headingsData.length; i++) {
      var absPos = headingsData[i].el.getBoundingClientRect().top + sy;
      headingsData[i].threshold = absPos - ratio * (absPos - 120);
    }
  }

  function tick() {
    rafId = requestAnimationFrame(tick);
    if (!headingsData) return;
    var sy = window.scrollY;
    if (sy === lastY) return;
    lastY = sy;
    var current = null;
    for (var i = 0; i < headingsData.length; i++) {
      if (headingsData[i].el.getBoundingClientRect().top <= headingsData[i].threshold) {
        current = headingsData[i];
      } else {
        break;
      }
    }
    setActive(current ? current.link : headingsData[0].link);
  }

  function initTOC() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    headingsData = null;
    activeLink = null;
    linksCache = null;
    navEl = null;
    lastY = -1;

    navEl = document.querySelector('.toc-nav');
    if (!navEl) return;

    linksCache = navEl.querySelectorAll('a[href^="#"]');
    if (!linksCache.length) return;

    var headings = [];
    linksCache.forEach(function (link) {
      var id = decodeURIComponent(link.getAttribute('href').slice(1));
      var el = document.getElementById(id);
      if (el) headings.push({ el: el, link: link, threshold: 120 });
    });
    if (!headings.length) return;

    headingsData = headings;
    computeThresholds();
    tick();
  }

  window.addEventListener('resize', function () {
    computeThresholds();
    lastY = -1;
  }, { passive: true });

  initTOC();
  window.addEventListener('pjax:complete', initTOC);
  window.addEventListener('encrypt:unlocked', initTOC);
})();
