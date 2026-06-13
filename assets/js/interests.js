(() => {
  function initInterestLocks() {
    document.querySelectorAll('.interest-locked').forEach(card => {
      if (card._bound) return;
      card._bound = true;

      const password = card.dataset.interestPassword;
      if (!password) return;

      const form = card.querySelector('.interest-lock-form');
      const input = card.querySelector('.interest-lock-input');
      const error = card.querySelector('.interest-lock-error');
      if (!form || !input) return;

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const attempt = input.value;
        if (!attempt) return;

        if (attempt === password) {
          card.classList.remove('interest-locked');
          card.classList.add('interest-unlocked');
          card.removeAttribute('data-interest-password');
        } else {
          error.style.display = 'block';
          input.value = '';
          input.focus();
          setTimeout(() => { error.style.display = 'none'; }, 2000);
        }
      });
    });
  }

  initInterestLocks();
  window.addEventListener('pjax:complete', initInterestLocks);
})();
