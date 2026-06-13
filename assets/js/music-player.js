(() => {
  function initMusicPlayer() {
    const cfg = window.__themeConfig || {};
    const src = cfg.musicFile;
    if (!src) return;

    const btn = document.getElementById('music-btn');
    if (!btn || btn._musicInit) return;
    btn._musicInit = true;

    const audio = new Audio(src);
    audio.loop = true;
    audio.volume = typeof cfg.musicVolume === 'number' ? cfg.musicVolume : 0.6;

    function setPlaying(state) {
      btn.classList.toggle('is-playing', state);
    }

    // Sync button state with audio events (covers both manual and browser-initiated changes)
    audio.addEventListener('play',  () => setPlaying(true));
    audio.addEventListener('pause', () => setPlaying(false));

    btn.addEventListener('click', () => {
      if (audio.paused) {
        audio.play().catch(() => {});
      } else {
        audio.pause();
      }
    });

    // Attempt autoplay — browsers silently block it until user interacts with the page
    audio.play().catch(() => {});
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMusicPlayer);
  } else {
    initMusicPlayer();
  }
})();
