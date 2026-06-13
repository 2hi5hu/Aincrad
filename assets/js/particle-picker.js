(() => {
  function getScene() {
    return document.documentElement.getAttribute('data-scene') || 'sunny';
  }

  function init() {
    const picker = document.getElementById('particle-picker');
    if (!picker || picker._bound) return;
    picker._bound = true;

    const dropdowns = picker.querySelectorAll('.particle-dropdown');

    function showActiveDropdown() {
      const scene = getScene();
      dropdowns.forEach(d => {
        d.style.display = d.dataset.sceneGroup === scene ? '' : 'none';
      });
    }

    function updateActive() {
      const scene = getScene();
      const key = 'particle-preset-' + scene;
      const cfg = window.__themeConfig || {};
      const fallback = scene === 'sunny' ? (cfg.sunnyParticlePreset || 'sakura') : (cfg.particlePreset || 'default');
      const current = localStorage.getItem(key) || fallback;
      picker.querySelectorAll('.particle-option').forEach(o => {
        o.classList.toggle('active', o.dataset.preset === current && o.dataset.scene === scene);
      });
    }

    showActiveDropdown();
    updateActive();

    picker.querySelectorAll('.particle-option').forEach(opt => {
      opt.addEventListener('click', () => {
        const scene = opt.dataset.scene;
        localStorage.setItem('particle-preset-' + scene, opt.dataset.preset);
        if (scene === 'sunny' && window.__setSunnyPreset) {
          window.__setSunnyPreset(opt.dataset.preset);
        } else if (scene === 'night' && window.__setParticlePreset) {
          window.__setParticlePreset(opt.dataset.preset, scene);
        }
        updateActive();
      });
    });

    const observer = new MutationObserver(() => {
      showActiveDropdown();
      updateActive();
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-scene'] });
  }

  init();
  window.addEventListener('pjax:complete', init);
})();
