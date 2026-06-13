(() => {
  let searchIndex = null;
  const overlay = document.getElementById('search-overlay');
  const input = document.getElementById('search-input');
  const results = document.getElementById('search-results');
  const btn = document.getElementById('search-btn');
  if (!overlay || !input || !results) return;

  // Escape HTML entities — prevents XSS when interpolating data into innerHTML
  function esc(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Strip HTML tags so content snippets are plain text
  function stripTags(s) {
    return String(s ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  async function loadIndex() {
    if (searchIndex) return;
    try {
      const base = window.__basePath || '/';
      const res = await fetch(base + 'index.json');
      searchIndex = await res.json();
    } catch (e) {
      searchIndex = [];
    }
  }

  function open() {
    loadIndex();
    overlay.classList.add('open');
    input.value = '';
    results.innerHTML = '';
    setTimeout(() => input.focus(), 50);
  }

  function close() {
    overlay.classList.remove('open');
    input.blur();
  }

  function search(query) {
    if (!searchIndex || !query.trim()) {
      results.innerHTML = '';
      return;
    }
    const q = query.toLowerCase().trim();
    const matches = searchIndex.filter(p =>
      p.title.toLowerCase().includes(q) ||
      (p.content && stripTags(p.content).toLowerCase().includes(q)) ||
      (p.tags && p.tags.some(t => t.toLowerCase().includes(q)))
    ).slice(0, (window.__themeConfig || {}).searchMax || 10);

    if (matches.length === 0) {
      results.innerHTML = '<div class="search-empty">' + esc((window.__themeConfig || {}).noResults || 'No results found.') + '</div>';
      return;
    }

    results.innerHTML = matches.map(p => {
      const tags = p.tags ? p.tags.map(t => '#' + esc(t)).join(' ') : '';
      let snippet = '';
      if (p.content) {
        const text = stripTags(p.content);
        const idx = text.toLowerCase().indexOf(q);
        if (idx >= 0) {
          const start = Math.max(0, idx - 30);
          const end = Math.min(text.length, idx + q.length + 60);
          snippet =
            (start > 0 ? '…' : '') +
            esc(text.slice(start, idx)) +
            '<mark>' + esc(text.slice(idx, idx + q.length)) + '</mark>' +
            esc(text.slice(idx + q.length, end)) +
            (end < text.length ? '…' : '');
        }
      }
      return `<a href="${esc(p.url)}" class="search-result-item" data-search-link>
        <div class="search-result-title">${esc(p.title)}</div>
        <div class="search-result-meta">${esc(p.date)}${tags ? ' · ' + tags : ''}</div>
        ${snippet ? '<div class="search-result-snippet">' + snippet + '</div>' : ''}
      </a>`;
    }).join('');
  }

  // Events
  if (btn) btn.addEventListener('click', open);

  overlay.addEventListener('click', e => {
    if (e.target === overlay) close();
  });

  input.addEventListener('input', () => search(input.value));

  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      overlay.classList.contains('open') ? close() : open();
    }
    if (e.key === 'Escape' && overlay.classList.contains('open')) {
      close();
    }
  });

  // Navigate on result click (integrate with PJAX if available)
  results.addEventListener('click', e => {
    const link = e.target.closest('[data-search-link]');
    if (link) close();
  });
})();
