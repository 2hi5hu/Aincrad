(function(){
  function run(card){
    if(!card||card.dataset.run)return;
    card.dataset.run='1';
    var typed=card.querySelector('.abt-typed');
    var cmd=typed?typed.getAttribute('data-cmd'):'';
    var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion:reduce)').matches;
    function reveal(){card.classList.add('is-revealed');card.classList.add('is-done');}
    if(reduce||!typed){if(typed)typed.textContent=cmd;reveal();return;}
    var i=0;
    (function type(){
      if(i<=cmd.length){typed.textContent=cmd.slice(0,i);i++;setTimeout(type,38);}
      else{setTimeout(reveal,140);}
    })();
  }
  function init(){
    var card=document.getElementById('abt-card');
    if(!card||card.dataset.bound)return;
    card.dataset.bound='1';
    if('IntersectionObserver' in window){
      // threshold 0:任意一像素进入视口即触发。
      // 内容长时卡片可能远高于视口,用高 threshold 会永不满足导致正文卡在隐藏态。
      var io=new IntersectionObserver(function(es){
        es.forEach(function(e){if(e.isIntersecting){run(card);io.disconnect();}});
      },{threshold:0});
      io.observe(card);
      // 兜底:初始即已在视口内立即跑,不等 observer 回调。
      var r=card.getBoundingClientRect();
      if(r.top<(window.innerHeight||document.documentElement.clientHeight)&&r.bottom>0){
        run(card);io.disconnect();
      }
    }else{run(card);}
  }
  document.addEventListener('DOMContentLoaded',init);
  init();
  window.addEventListener('pjax:complete',function(){
    var card=document.getElementById('abt-card');
    if(card){
      card.dataset.bound='';card.dataset.run='';
      card.classList.remove('is-revealed','is-done');
      var t=card.querySelector('.abt-typed');if(t)t.textContent='';
    }
    // 等一帧布局稳定再初始化,避免 PJAX 替换瞬间 getBoundingClientRect 读到旧几何
    requestAnimationFrame(function(){requestAnimationFrame(init);});
  });
})();
