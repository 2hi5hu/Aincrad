(() => {
  // Escape HTML entities to prevent attribute injection when building innerHTML
  function esc(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function lockContainers() {
    document.querySelectorAll('.encrypt-container').forEach(container => {
      if (container._locked) return;
      container._locked = true;

      const password = container.dataset.encryptPassword;
      if (!password) return;

      const content = container.querySelector('.encrypt-content');
      if (!content) return;

      content.style.display = 'none';

      const encryptedIds = [];
      content.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach(h => {
        if (h.id) encryptedIds.push(h.id);
      });
      const tocNav = document.querySelector('.toc-nav');
      const hiddenTocLinks = [];
      if (tocNav && encryptedIds.length) {
        encryptedIds.forEach(id => {
          const link = tocNav.querySelector('a[href="#' + id + '"]');
          if (link) {
            const li = link.closest('li');
            if (li) { li.style.display = 'none'; hiddenTocLinks.push(li); }
          }
        });
      }

      const locked = document.createElement('div');
      locked.className = 'encrypt-locked';
      const cfg = window.__themeConfig || {};
      locked.innerHTML =
        '<div class="encrypt-prompt">' +
          '<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' +
            '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>' +
            '<path d="M7 11V7a5 5 0 0 1 10 0v4"/>' +
          '</svg>' +
        '</div>' +
        '<p class="encrypt-hint">' + esc(cfg.encryptHint || 'This content is encrypted. Please enter the password.') + '</p>' +
        '<form class="encrypt-form">' +
          '<input type="password" class="encrypt-input" placeholder="' + esc(cfg.encryptPlaceholder || 'Password') + '" autocomplete="off">' +
          '<button type="submit" class="encrypt-btn">' + esc(cfg.encryptBtn || 'Unlock') + '</button>' +
        '</form>' +
        '<p class="encrypt-error" style="display:none">' + esc(cfg.encryptError || 'Wrong password') + '</p>';

      container.insertBefore(locked, content);

      const form = locked.querySelector('.encrypt-form');
      const input = locked.querySelector('.encrypt-input');
      const error = locked.querySelector('.encrypt-error');

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const attempt = input.value;
        if (!attempt) return;

        if (attempt === password) {
          locked.remove();
          content.style.display = '';
          container.removeAttribute('data-encrypt-password');
          hiddenTocLinks.forEach(li => { li.style.display = ''; });
          const hiddenToc = document.querySelector('[data-encrypt-toc]');
          if (hiddenToc) { hiddenToc.style.display = ''; hiddenToc.removeAttribute('data-encrypt-toc'); }

          var tocRoot = document.querySelector('.toc-nav #TableOfContents');
          var article = document.querySelector('.post-single');
          if (tocRoot && article) {
            content.querySelectorAll('h2,h3').forEach(function(h) {
              if (!h.id) {
                h.id = h.textContent.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^\w一-鿿-]/g, '');
              }
            });
            var headings = article.querySelectorAll('h2,h3');
            var ul = document.createElement('ul');
            var lastH2Li = null;
            headings.forEach(function(h) {
              if (!h.id) return;
              var li = document.createElement('li');
              var a = document.createElement('a');
              a.href = '#' + h.id;
              a.textContent = h.textContent;
              li.appendChild(a);
              if (h.tagName === 'H3') {
                if (lastH2Li) {
                  var sub = lastH2Li.querySelector('ul');
                  if (!sub) { sub = document.createElement('ul'); lastH2Li.appendChild(sub); }
                  sub.appendChild(li);
                }
              } else {
                ul.appendChild(li);
                lastH2Li = li;
              }
            });
            tocRoot.innerHTML = '';
            tocRoot.appendChild(ul);
          }

          // Re-initialize TOC scroll highlighting after the browser has reflowed
          requestAnimationFrame(function() {
            window.dispatchEvent(new CustomEvent('encrypt:unlocked'));
          });
        } else {
          error.style.display = 'block';
          input.value = '';
          input.focus();
          setTimeout(() => { error.style.display = 'none'; }, 2000);
        }
      });
    });
  }

  lockContainers();
  window.addEventListener('pjax:complete', lockContainers);
})();
