(function(){
  function run(term){
    if(!term||term.dataset.run)return;
    term.dataset.run='1';
    var typed=term.querySelector('.pt-cmd');
    var cmd=typed?typed.getAttribute('data-cmd'):'';
    var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion:reduce)').matches;
    function reveal(){term.classList.add('is-revealed');term.classList.add('is-done');}
    if(reduce||!typed){if(typed)typed.textContent=cmd;reveal();return;}
    var i=0;
    (function type(){
      if(i<=cmd.length){typed.textContent=cmd.slice(0,i);i++;setTimeout(type,55);}
      else{setTimeout(reveal,240);}
    })();
  }
  function init(){
    var term=document.getElementById('pt-terminal');
    if(!term||term.dataset.bound)return;
    term.dataset.bound='1';
    if('IntersectionObserver' in window){
      // threshold 0:任意一像素进入视口即触发。
      // 长文章终端框可能远高于视口,用高 threshold 会永不满足导致正文卡在隐藏态。
      var io=new IntersectionObserver(function(es){
        es.forEach(function(e){if(e.isIntersecting){run(term);io.disconnect();}});
      },{threshold:0});
      io.observe(term);
      // 兜底:初始即已在视口内(刷新时滚动位置已在文章处)立即跑,不等 observer 回调。
      var r=term.getBoundingClientRect();
      if(r.top<(window.innerHeight||document.documentElement.clientHeight)&&r.bottom>0){
        run(term);io.disconnect();
      }
    }else{run(term);}
  }
  document.addEventListener('DOMContentLoaded',init);
  init();
  window.addEventListener('pjax:complete',function(){
    var term=document.getElementById('pt-terminal');
    if(term){
      term.dataset.bound='';term.dataset.run='';
      term.classList.remove('is-revealed','is-done');
      var t=term.querySelector('.pt-cmd');if(t)t.textContent='';
    }
    // 等一帧布局稳定再初始化,避免 PJAX 替换瞬间 getBoundingClientRect 读到旧几何
    requestAnimationFrame(function(){requestAnimationFrame(init);});
  });
})();
