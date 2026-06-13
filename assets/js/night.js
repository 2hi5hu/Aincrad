(() => {
  const layer = document.getElementById('scene-layer');
  if (!layer) return;

  // --- Particle container ---
  const particleBox = document.createElement('div');
  particleBox.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity 0.3s ease;pointer-events:none;';
  layer.appendChild(particleBox);

  // --- Fog overlay ---
  const fog = document.createElement('div');
  fog.style.cssText = `position:absolute;inset:0;
    background:radial-gradient(ellipse at 50% 100%,rgba(70,80,95,0.15) 0%,transparent 45%),
    radial-gradient(ellipse at 20% 85%,rgba(60,70,85,0.08) 0%,transparent 35%),
    radial-gradient(ellipse at 80% 90%,rgba(55,65,80,0.06) 0%,transparent 30%);
    animation:fogDrift 25s ease-in-out infinite alternate;opacity:0;transition:opacity 0.3s ease;`;
  layer.appendChild(fog);

  if (!document.getElementById('rain-kf')) {
    const s = document.createElement('style'); s.id = 'rain-kf';
    s.textContent = `
      @keyframes fogDrift{0%{transform:translateX(-1.5%);opacity:.7}100%{transform:translateX(1.5%);opacity:1}}
      @keyframes particleFloat{
        0%{transform:translateY(100vh) scale(0);opacity:0}
        10%{transform:translateY(90vh) scale(1);opacity:1}
        90%{transform:translateY(10vh) scale(1);opacity:1}
        100%{transform:translateY(0vh) scale(0);opacity:0}
      }
    `;
    document.head.appendChild(s);
  }

  let active = false;
  const cfg = window.__themeConfig || {};
  const PARTICLE_COUNT = window.innerWidth < 768 ? (cfg.particleCountMobile || 30) : (cfg.particleCount || 60);
  const PARTICLE_COLOR = cfg.particleColor || '80,200,255';
  let PARTICLE_PRESET = localStorage.getItem('particle-preset-night') || cfg.particlePreset || 'default';

  const FLAME_PALETTE = [
    [255, 80, 20],
    [255, 130, 30],
    [255, 180, 50],
    [255, 220, 80],
    [255, 50, 10],
    [255, 100, 15],
    [255, 160, 40],
  ];

  function clearParticles() {
    particleBox.querySelectorAll('div').forEach(p => {
      if (p._kfStyle) p._kfStyle.remove();
    });
    particleBox.innerHTML = '';
  }

  function createParticles() {
    clearParticles();
    const isFlame = PARTICLE_PRESET === 'flame';
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const p = document.createElement('div');
      const left = Math.random() * 100;
      const delay = Math.random() * 6;

      if (isFlame) {
        const color = FLAME_PALETTE[Math.floor(Math.random() * FLAME_PALETTE.length)];
        const rgb = color.join(',');
        const w = 1.5 + Math.random() * 2.5;
        const stretch = Math.random();
        const h = stretch < 0.4 ? w : w * (1.5 + Math.random() * 2);
        const radius = stretch < 0.4 ? '50%' : '50% 50% 50% 50% / 60% 60% 40% 40%';
        const duration = 5 + Math.random() * 4;
        const alpha = 0.6 + Math.random() * 0.4;
        const rise = 50 + Math.random() * 40;
        const kfName = `ff${i}`;
        const bg = stretch < 0.4
          ? `rgba(${rgb},${alpha})`
          : `radial-gradient(ellipse, rgba(255,220,80,${alpha}) 0%, rgba(${rgb},${alpha}) 50%, rgba(${rgb},0) 100%)`;
        const kf = document.createElement('style');
        kf.textContent = `@keyframes ${kfName}{
          0%{transform:translateY(100vh) scale(0);opacity:0}
          10%{transform:translateY(${100 - rise * 0.1}vh) scale(1);opacity:1}
          70%{transform:translateY(${100 - rise * 0.8}vh) scale(0.6);opacity:0.4}
          100%{transform:translateY(${100 - rise}vh) scale(0);opacity:0}
        }`;
        document.head.appendChild(kf);
        p.style.cssText = `
          position:absolute;
          left:${left}%;
          top:0;
          width:${w}px;
          height:${h}px;
          border-radius:${radius};
          background:${bg};
          box-shadow:0 0 ${w + 3}px rgba(${rgb},${alpha * 0.7}), 0 0 ${w + 8}px rgba(${rgb},${alpha * 0.3});
          animation:${kfName} ${duration}s linear ${delay}s infinite backwards;
          will-change:transform;
        `;
        p._kfStyle = kf;
      } else {
        const size = 1.5 + Math.random() * 2;
        const duration = 5 + Math.random() * 4;
        const alpha = 0.6 + Math.random() * 0.4;
        p.style.cssText = `
          position:absolute;
          left:${left}%;
          top:0;
          width:${size}px;
          height:${size}px;
          border-radius:50%;
          background:rgba(${PARTICLE_COLOR},${alpha});
          box-shadow:0 0 ${size + 3}px rgba(${PARTICLE_COLOR},${alpha * 0.7}), 0 0 ${size + 8}px rgba(${PARTICLE_COLOR},${alpha * 0.3});
          animation:particleFloat ${duration}s linear ${delay}s infinite backwards;
          will-change:transform;
        `;
      }
      particleBox.appendChild(p);
    }
  }

  function fadeIn() {
    if (active) return;
    active = true;
    createParticles();
    particleBox.style.opacity = '1';
    fog.style.opacity = '1';
  }

  function fadeOut() {
    particleBox.style.opacity = '0';
    fog.style.opacity = '0';
    setTimeout(() => {
      if (!active) return;
      active = false;
      clearParticles();
    }, 400);
  }

  window.addEventListener('scene-fadein', e => { if (e.detail.scene === 'night') fadeIn(); });
  window.addEventListener('scene-fadeout', e => { if (e.detail.from === 'night') fadeOut(); });
  window.__setParticlePreset = function(preset, scene) {
    const key = 'particle-preset-' + (scene || 'night');
    localStorage.setItem(key, preset);
    if (scene === 'night' || !scene) {
      PARTICLE_PRESET = preset;
      if (active) {
        clearParticles();
        createParticles();
      }
    }
  };

  if (document.documentElement.getAttribute('data-scene') === 'night') fadeIn();
})();
