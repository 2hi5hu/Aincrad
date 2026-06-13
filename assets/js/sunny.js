(() => {
  const layer = document.getElementById('scene-layer');
  if (!layer) return;

  const pCanvas = document.createElement('canvas');
  pCanvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:0;transition:opacity 0.3s ease;';
  layer.appendChild(pCanvas);
  const PX = pCanvas.getContext('2d');

  let active = false, raf = null, W, H;

  // --- Particles (end / sakura) ---
  const cfg = window.__themeConfig || {};
  let SUNNY_PRESET = localStorage.getItem('particle-preset-sunny') || cfg.sunnyParticlePreset || 'sakura';
  const particles = [];

  function getParticleCount() { return SUNNY_PRESET === 'sakura' ? 28 : 25; } // sakura / end

  function spawnParticle(fresh) {
    const base = {
      x: Math.random() * (W + 200) - 100,
      y: fresh ? Math.random() * H : -30 - Math.random() * 100,
      wobblePhase: Math.random() * Math.PI * 2,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.02,
    };
    if (SUNNY_PRESET === 'end') {
      base.size = 6 + Math.random() * 14;
      base.speed = 0.2 + Math.random() * 0.3;
      base.drift = 0.15 + Math.random() * 0.5;
      base.alpha = 0.55 + Math.random() * 0.3;
      base.wobbleAmp = 1.5 + Math.random() * 3;
      base.wobbleSpeed = 0.3 + Math.random() * 0.5;
      base.flipAngle = Math.random() * Math.PI * 2;
      base.flipSpeed = 0.6 + Math.random() * 1.0;
      base.hue = 200 + Math.random() * 20;
      base.sat = 45 + Math.random() * 30;
      base.light = 65 + Math.random() * 20;
      const vCount = 3 + Math.floor(Math.random() * 3);
      base.vertices = [];
      for (let v = 0; v < vCount; v++) {
        const angle = (v / vCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.8;
        const r = 0.5 + Math.random() * 0.5;
        base.vertices.push({ angle, r });
      }
    } else {
      base.size = 10 + Math.random() * 14;
      base.speed = 0.2 + Math.random() * 0.3;
      base.drift = 0.15 + Math.random() * 0.4;
      base.alpha = 0.45 + Math.random() * 0.35;
      base.wobbleAmp = 2.5 + Math.random() * 4;
      base.wobbleSpeed = 0.3 + Math.random() * 0.4;
      base.flipAngle = Math.random() * Math.PI * 2;
      base.flipSpeed = 0.8 + Math.random() * 1.2;
      base.tiltAngle = Math.random() * Math.PI * 2;
      base.tiltSpeed = 0.3 + Math.random() * 0.5;
      base.hue = 338 + Math.random() * 18;
      base.sat = 55 + Math.random() * 35;
      base.light = 76 + Math.random() * 14;
    }
    return base;
  }

  function initParticles() {
    particles.length = 0;
    const count = getParticleCount();
    for (let i = 0; i < count; i++) particles.push(spawnParticle(true));
  }

  function drawEnd(l, time) {
    const flip = Math.cos(l.flipAngle + time * l.flipSpeed);
    const absFlip = Math.abs(flip);
    if (absFlip < 0.1) return;

    PX.save();
    PX.translate(l.x, l.y);
    PX.rotate(l.rotation);
    PX.scale(flip, 1);

    const s = l.size;
    const a = l.alpha * absFlip;
    const verts = l.vertices;

    PX.shadowColor = `rgba(255, 255, 255, ${a * 0.5})`;
    PX.shadowBlur = s * 0.6;

    PX.beginPath();
    PX.moveTo(Math.cos(verts[0].angle) * s * verts[0].r, Math.sin(verts[0].angle) * s * verts[0].r);
    for (let i = 1; i < verts.length; i++) {
      PX.lineTo(Math.cos(verts[i].angle) * s * verts[i].r, Math.sin(verts[i].angle) * s * verts[i].r);
    }
    PX.closePath();

    PX.fillStyle = `hsla(${l.hue}, ${l.sat}%, ${l.light}%, ${a})`;
    PX.fill();

    PX.shadowColor = 'transparent';
    PX.shadowBlur = 0;

    PX.strokeStyle = `hsla(${l.hue}, ${l.sat - 10}%, ${l.light + 15}%, ${a * 0.6})`;
    PX.lineWidth = 0.5;
    PX.stroke();

    const v0 = verts[0], v1 = verts[Math.floor(verts.length / 2)];
    PX.beginPath();
    PX.moveTo(Math.cos(v0.angle) * s * v0.r * 0.6, Math.sin(v0.angle) * s * v0.r * 0.6);
    PX.lineTo(Math.cos(v1.angle) * s * v1.r * 0.4, Math.sin(v1.angle) * s * v1.r * 0.4);
    PX.strokeStyle = `hsla(${l.hue}, ${l.sat}%, ${l.light + 20}%, ${a * 0.35})`;
    PX.lineWidth = 0.4;
    PX.stroke();

    PX.restore();
  }

  function drawSakura(l, time) {
    const flip = Math.cos(l.flipAngle + time * l.flipSpeed);
    const tilt = Math.sin(l.tiltAngle + time * l.tiltSpeed) * 0.4;
    const absFlip = Math.abs(flip);
    if (absFlip < 0.08) return;

    PX.save();
    PX.translate(l.x, l.y);
    PX.rotate(l.rotation + tilt);
    PX.scale(flip, 1);

    const s = l.size;
    const a = l.alpha * absFlip;

    PX.beginPath();
    PX.moveTo(0, s * 0.48);
    PX.bezierCurveTo(s * 0.42, s * 0.42, s * 0.52, -s * 0.05, s * 0.15, -s * 0.42);
    PX.quadraticCurveTo(0, -s * 0.28, -s * 0.15, -s * 0.42);
    PX.bezierCurveTo(-s * 0.52, -s * 0.05, -s * 0.42, s * 0.42, 0, s * 0.48);
    PX.closePath();

    const grad = PX.createRadialGradient(0, s * 0.15, 0, 0, s * 0.05, s * 0.55);
    grad.addColorStop(0, `hsla(${l.hue}, ${l.sat + 15}%, ${l.light - 10}%, ${a})`);
    grad.addColorStop(0.6, `hsla(${l.hue}, ${l.sat}%, ${l.light}%, ${a * 0.85})`);
    grad.addColorStop(1, `hsla(${l.hue - 3}, ${l.sat - 5}%, ${l.light + 8}%, ${a * 0.5})`);
    PX.fillStyle = grad;
    PX.fill();

    PX.beginPath();
    PX.moveTo(0, s * 0.4);
    PX.quadraticCurveTo(s * 0.02, s * 0.05, 0, -s * 0.32);
    PX.strokeStyle = `hsla(${l.hue}, ${l.sat - 10}%, ${l.light - 20}%, ${a * 0.2})`;
    PX.lineWidth = 0.6;
    PX.stroke();

    PX.restore();
  }

  function fit() {
    const dpr = devicePixelRatio || 1;
    const newW = innerWidth, newH = innerHeight;
    if (newW === W && newH === H) return;
    W = newW; H = newH;
    pCanvas.width = W * dpr; pCanvas.height = H * dpr;
    PX.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw(now) {
    if (!active) return;
    raf = requestAnimationFrame(draw);

    PX.clearRect(0, 0, W, H);
    const time = now * 0.001;
    for (let i = 0; i < particles.length; i++) {
      const l = particles[i];
      l.y += l.speed;
      l.x += l.drift + Math.sin(l.wobblePhase + time * l.wobbleSpeed) * l.wobbleAmp * 0.15;
      l.rotation += l.rotSpeed;
      if (l.y > H + 50) { particles[i] = spawnParticle(false); continue; }
      if (SUNNY_PRESET === 'end') { drawEnd(l, time); } else { drawSakura(l, time); }
    }
  }

  function fadeIn() {
    if (active) return;
    active = true; fit(); initParticles();
    pCanvas.style.opacity = '1';
    raf = requestAnimationFrame(draw);
  }
  function fadeOut() {
    pCanvas.style.opacity = '0';
    setTimeout(() => { if (!active) return; active = false; if (raf) cancelAnimationFrame(raf); }, 400);
  }

  addEventListener('resize', fit);
  window.addEventListener('scene-fadein', e => { if (e.detail.scene === 'sunny') fadeIn(); });
  window.addEventListener('scene-fadeout', e => { if (e.detail.from === 'sunny') fadeOut(); });

  window.__setSunnyPreset = function(preset) {
    SUNNY_PRESET = preset;
    localStorage.setItem('particle-preset-sunny', preset);
    if (active) { initParticles(); }
  };

  if (document.documentElement.getAttribute('data-scene') === 'sunny') fadeIn();
})();
