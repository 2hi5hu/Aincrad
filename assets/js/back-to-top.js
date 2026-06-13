/* Back-to-top button.
   PJAX 兼容:
   - 全局 scroll 监听只在模块顶层挂一次,不随 PJAX 切页累积。
   - 按钮节点会被 .site-main innerHTML 替换销毁,update() 每次从 DOM 查询当前节点。
   - click 监听挂在按钮实例上,新按钮在 pjax:complete 时重绑。 */
(() => {
  const SHOW_AFTER = 320; // px scrolled before the button fades in

  function update() {
    const btn = document.querySelector('.post-back-to-top');
    if (!btn) return;
    btn.classList.toggle('is-visible', window.scrollY > SHOW_AFTER);
  }

  function bindClick() {
    const btn = document.querySelector('.post-back-to-top');
    if (!btn || btn.dataset.btClickBound === '1') return;
    btn.dataset.btClickBound = '1';
    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 全局监听只挂一次
  window.addEventListener('scroll', update, { passive: true });

  // 初次 + PJAX 后:重绑当前按钮的 click,并同步可见状态
  bindClick();
  update();
  window.addEventListener('pjax:complete', () => {
    bindClick();
    update();
  });
})();
