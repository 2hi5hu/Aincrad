/* Toggle `.is-scrolled` on the site header once the page scrolls past a
   small threshold. Compatible with PJAX: re-binds on init() and listens
   once at window level so navigation doesn't lose the handler. */
(function () {
  const THRESHOLD = 8;

  function update() {
    const h = document.getElementById('site-header');
    if (!h) return;
    if (window.scrollY > THRESHOLD) h.classList.add('is-scrolled');
    else h.classList.remove('is-scrolled');
  }

  function init() {
    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Re-evaluate after PJAX swaps (header stays mounted but scroll resets to 0)
  window.addEventListener('pjax:complete', update);
})();
