(() => {
  const root = document.documentElement;
  const stored = localStorage.getItem('scene');
  if (stored === 'night' || stored === 'sunny') root.setAttribute('data-scene', stored);

  // --- Scene transition ---
  let transitioning = false;

  function switchScene(next) {
    if (transitioning) return;
    const current = root.getAttribute('data-scene');
    if (current === next) return;
    transitioning = true;

    // Fade out current effects immediately
    window.dispatchEvent(new CustomEvent('scene-fadeout', { detail: { from: current } }));
    // Swap CSS palette
    root.setAttribute('data-scene', next);
    localStorage.setItem('scene', next);

    if (next === 'sunny') {
      // Sunny: wait for bg to settle at cream, THEN show light beams
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('scene-fadein', { detail: { scene: next } }));
        transitioning = false;
      }, 320);
    } else {
      // Night: effects can appear immediately on the darkening bg
      window.dispatchEvent(new CustomEvent('scene-fadein', { detail: { scene: next } }));
      setTimeout(() => { transitioning = false; }, 350);
    }
  }

  // --- Scene toggle ---
  function bindToggle() {
    const btn = document.getElementById('scene-toggle');
    if (!btn || btn._bound) return;
    btn._bound = true;
    btn.addEventListener('click', () => {
      const current = root.getAttribute('data-scene');
      switchScene(current === 'sunny' ? 'night' : 'sunny');
    });
  }
  bindToggle();

  // --- SPA navigation (PJAX) ---
  const mainEl = document.querySelector('.site-main');
  const cache = {};
  const CACHE_MAX = 20;

  function updateActiveNav(path) {
    document.querySelectorAll('.nav-link').forEach(link => {
      const href = link.getAttribute('href');
      if (!href || href.startsWith('http')) return;
      link.classList.toggle('is-active', (href === '/' && path === '/') || (href !== '/' && path.startsWith(href)));
    });
  }

  async function navigate(url) {
    try {
      navigate._lastUrl = url;
      const base = url.split('#')[0];
      let html = cache[base];
      if (!html) {
        const res = await fetch(base);
        if (!res.ok) { location.href = url; return; }
        html = await res.text();
        if (Object.keys(cache).length >= CACHE_MAX) delete cache[Object.keys(cache)[0]];
        cache[base] = html;
      }
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const newMain = doc.querySelector('.site-main');
      if (!newMain) { location.href = url; return; }

      // Inject missing stylesheets and wait for them to load
      const existingHrefs = new Set(Array.from(document.querySelectorAll('link[rel="stylesheet"]')).map(l => l.getAttribute('href')));
      const stylePromises = [];
      doc.querySelectorAll('link[rel="stylesheet"]').forEach(link => {
        const href = link.getAttribute('href');
        if (!existingHrefs.has(href)) {
          const nl = document.createElement('link'); nl.rel = 'stylesheet'; nl.href = href;
          stylePromises.push(new Promise(resolve => {
            nl.onload = nl.onerror = resolve;
          }));
          document.head.appendChild(nl);
        }
      });
      if (stylePromises.length) await Promise.all(stylePromises);

      mainEl.style.transition = 'opacity 0.2s ease';
      mainEl.style.opacity = '0';
      await new Promise(r => setTimeout(r, 200));
      mainEl.innerHTML = newMain.innerHTML;
      mainEl.style.opacity = '1';
      document.title = doc.querySelector('title')?.textContent || document.title;
      window.dispatchEvent(new CustomEvent('pjax:complete', { detail: { url } }));
      history.pushState(null, '', url);
      updateActiveNav(new URL(url, location.origin).pathname);
      const hash = new URL(url, location.origin).hash.slice(1);
      if (hash) { const el = document.getElementById(hash); if (el) { el.scrollIntoView(); return; } }
      scrollTo(0, 0);
    } catch (e) { location.href = url; }
  }

  document.addEventListener('click', e => {
    const link = e.target.closest('a');
    if (!link) return;
    const href = link.getAttribute('href');
    if (!href || link.target === '_blank' || link.hasAttribute('download')) return;
    if (href.startsWith('http') || href.startsWith('#') || href.startsWith('mailto:')) return;
    // Skip search result links (let search handle close first)
    if (link.hasAttribute('data-search-link')) return;
    // Same-page hash link (e.g. /posts/foo/#heading) — let browser handle scroll
    const parsed = new URL(href, location.origin);
    if (parsed.hash && parsed.pathname === location.pathname) return;
    e.preventDefault();
    const url = parsed.href;
    if (url !== location.href) navigate(url);
  });

  addEventListener('popstate', () => {
    // Hash-only change on the same page — scroll to target, don't re-fetch
    const cur = navigate._lastUrl || '';
    if (cur && location.href.split('#')[0] === cur.split('#')[0]) {
      const id = location.hash.slice(1);
      if (id) { const el = document.getElementById(id); if (el) el.scrollIntoView(); }
      return;
    }
    navigate(location.href);
  });
})();
