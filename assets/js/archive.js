(() => {
  function initArchive() {
    const stream = document.getElementById('archive-stream');
    if (!stream) return;

    const tagBtns = document.querySelectorAll('.archive-tag');
    if (!tagBtns.length) return;

    const allBtn = document.querySelector('.archive-tag-all');
    const items = stream.querySelectorAll('.post-item');
    const yearSections = stream.querySelectorAll('.archive-year');
    let activeTag = null;

    function applyFilter(tag) {
      activeTag = tag;
      tagBtns.forEach(btn => btn.classList.remove('active'));
      if (tag === null) {
        if (allBtn) allBtn.classList.add('active');
      } else {
        tagBtns.forEach(btn => {
          if (btn.dataset.tag === tag) btn.classList.add('active');
        });
      }

      items.forEach(item => {
        if (tag === null) {
          item.classList.remove('archive-filtered');
          return;
        }
        const tags = (item.dataset.tags || '').split(',').map(t => t.trim().toLowerCase());
        item.classList.toggle('archive-filtered', !tags.includes(tag.toLowerCase()));
      });

      yearSections.forEach(section => {
        const visible = section.querySelectorAll('.post-item:not(.archive-filtered)');
        section.classList.toggle('archive-year-empty', visible.length === 0);
      });
    }

    tagBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const tag = btn.dataset.tag;
        // "All" button (data-tag="") or clicking the active tag again resets
        if (!tag || activeTag === tag) {
          applyFilter(null);
        } else {
          applyFilter(tag);
        }
      });
    });
  }

  initArchive();
  window.addEventListener('pjax:complete', initArchive);
})();
