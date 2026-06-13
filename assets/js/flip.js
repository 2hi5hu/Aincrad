/* 通用翻转壳交互。支持一页多实例;点击用全局事件委托(挂 document),
   PJAX 替换 .site-main 后依然有效——不依赖在新 DOM 上重新绑定监听。
   高度策略:正反两面均绝对定位不撑高,用 ResizeObserver 实时把"当前显示面"的高度
   设给 .flip-card(per-scene 绑定);.flip-scene 的 overflow:hidden 裁掉溢出。 */
(function(){
  function syncHeight(scene){
    var card=scene.querySelector('.flip-card');
    var front=scene.querySelector('.flip-front');
    var back=scene.querySelector('.flip-back');
    if(!card||!front||!back)return;
    var face=scene.classList.contains('is-flipped')?back:front;
    if(face)card.style.height=face.offsetHeight+'px';
  }
  function setFace(scene,toBack){
    scene.classList.toggle('is-flipped',toBack);
    scene.querySelectorAll('.flip-seg').forEach(function(s){
      s.setAttribute('aria-selected',(s.dataset.face==='back')===toBack?'true':'false');
    });
    syncHeight(scene);
  }

  // per-scene:仅做高度同步绑定(ResizeObserver),点击交给全局委托。
  function bindScene(scene){
    if(scene.dataset.flipBound)return;
    scene.dataset.flipBound='1';
    var front=scene.querySelector('.flip-front');
    var back=scene.querySelector('.flip-back');
    if(!front||!back)return;
    scene.classList.add('js-ready');
    requestAnimationFrame(function(){syncHeight(scene);});
    if('ResizeObserver' in window){
      var ro=new ResizeObserver(function(){syncHeight(scene);});
      ro.observe(front);ro.observe(back);
    }else{
      window.addEventListener('resize',function(){syncHeight(scene);});
      setTimeout(function(){syncHeight(scene);},300);
    }
  }
  function init(){
    var scenes=document.querySelectorAll('.flip-scene');
    for(var i=0;i<scenes.length;i++)bindScene(scenes[i]);
  }
  function initAfterPaint(){
    requestAnimationFrame(function(){requestAnimationFrame(init);});
  }

  // 全局事件委托:监听只挂 document 一次,永不随 PJAX 内容替换而失效。
  document.addEventListener('click',function(e){
    var seg=e.target.closest&&e.target.closest('.flip-seg');
    if(!seg)return;
    var scene=seg.closest('.flip-scene');
    if(!scene)return;
    setFace(scene,seg.dataset.face==='back');
  });

  document.addEventListener('DOMContentLoaded',init);
  init();
  window.addEventListener('pjax:complete',initAfterPaint);
})();
