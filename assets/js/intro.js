(() => {
  const STORAGE_KEY = 'intro-last-shown';

  function initIntro() {
    const overlay = document.querySelector('.intro-overlay');
    if (!overlay) return;
    if (overlay.dataset.introInit === '1') return;
    overlay.dataset.introInit = '1';

    const cooldownMs = parseFloat(overlay.dataset.cooldownMin || '20') * 60000;
    const lastShown = parseInt(localStorage.getItem(STORAGE_KEY) || '0', 10);

    // Within cooldown — hide immediately (handles PJAX re-navigation case)
    if (cooldownMs > 0 && Date.now() - lastShown < cooldownMs) {
      overlay.classList.add('is-skip');
      return;
    }

    // Animation will play — record timestamp now
    if (cooldownMs > 0) localStorage.setItem(STORAGE_KEY, String(Date.now()));

    const skip = overlay.querySelector('.intro-skip');
    const dismiss = () => overlay.classList.add('is-gone');
    if (skip) skip.addEventListener('click', dismiss);

    const fadeMs = parseInt((skip && skip.dataset.fadeMs) || '5200', 10);
    setTimeout(dismiss, fadeMs);
  }

  initIntro();
  window.addEventListener('pjax:complete', initIntro);
})();
