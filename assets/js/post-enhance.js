/* Post-page enhancements:
   1. Reading-progress bar (top of viewport)
   2. Code-block language badge + copy-to-clipboard button
   PJAX-safe: re-runs on `pjax:end`. */
(function () {
  // ---------- 1. Reading progress ----------
  function updateProgress() {
    const bar = document.querySelector('.post-progress > span');
    if (!bar) return;
    const article = document.querySelector('.post-single');
    if (!article) { bar.style.transform = 'scaleX(0)'; return; }

    const rect = article.getBoundingClientRect();
    const total = rect.height - window.innerHeight;
    const scrolled = -rect.top;
    const pct = total <= 0 ? 0 : Math.max(0, Math.min(1, scrolled / total));
    bar.style.transform = `scaleX(${pct})`;
  }

  // ---------- 2. Code block enhancement ----------
  const LANG_SKIP = new Set(['text', 'plaintext', 'fallback']);

  function enhanceCodeBlocks() {
    const blocks = document.querySelectorAll('.highlight');
    blocks.forEach(block => {
      if (block.dataset.enhanced === '1') return;
      block.dataset.enhanced = '1';

      const codeEl = block.querySelector('code[data-lang], pre[data-lang]');
      const lang = codeEl ? (codeEl.dataset.lang || '').toLowerCase() : '';

      // Filename badge (top-left, present only when render hook sets data-filename)
      const filename = block.dataset.filename || '';
      if (filename) {
        const fnBadge = document.createElement('span');
        fnBadge.className = 'code-filename';
        fnBadge.textContent = filename;
        block.insertBefore(fnBadge, block.firstChild);
      }

      // Language badge (top-right) — skip Chroma's plain-text fallback identifiers
      if (lang && !LANG_SKIP.has(lang)) {
        const badge = document.createElement('span');
        badge.className = 'code-lang';
        badge.textContent = lang;
        block.appendChild(badge);
      }

      // Copy button
      const btn = document.createElement('button');
      btn.className = 'code-copy';
      btn.type = 'button';
      btn.setAttribute('aria-label', 'Copy code');
      btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg><span class="code-copy-label">copy</span>`;
      btn.addEventListener('click', async () => {
        // Clone the code element and strip chroma line numbers so the
        // clipboard only contains real source.
        const source = codeEl || block;
        const cloned = source.cloneNode(true);
        cloned.querySelectorAll('.ln, .lnt').forEach(el => el.remove());
        const text = cloned.innerText
          .replace(/ /g, ' ')   // chroma sometimes uses NBSP
          .trimEnd();
        try {
          await navigator.clipboard.writeText(text);
          btn.classList.add('is-copied');
          btn.querySelector('.code-copy-label').textContent = 'copied';
          setTimeout(() => {
            btn.classList.remove('is-copied');
            btn.querySelector('.code-copy-label').textContent = 'copy';
          }, 1600);
        } catch (e) {
          btn.querySelector('.code-copy-label').textContent = 'failed';
        }
      });
      block.appendChild(btn);
    });
  }

  function init() {
    enhanceCodeBlocks();
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.addEventListener('pjax:complete', () => {
    enhanceCodeBlocks();
    updateProgress();
  });
})();
