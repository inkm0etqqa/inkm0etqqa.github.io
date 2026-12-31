
(function(){
  "use strict";

  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg){
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    if(toastTimer){ clearTimeout(toastTimer); }
    toastTimer = setTimeout(function(){ toastEl.classList.remove('show'); }, 2400);
  }

  /* 1. 移动端导航折叠 */
  var navToggle = document.getElementById('navToggle');
  var primaryNav = document.getElementById('primaryNav');
  navToggle.addEventListener('click', function(){
    var open = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!open));
    primaryNav.classList.toggle('open', !open);
  });
  primaryNav.addEventListener('click', function(e){
    if(e.target.closest('a') && window.matchMedia('(max-width: 1023px)').matches){
      primaryNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded','false');
    }
  });

  /* 2. 服务卡片筛选 + 搜索 */
  var grid = document.getElementById('cardGrid');
  var cards = Array.prototype.slice.call(grid.querySelectorAll('.card'));
  var tags = Array.prototype.slice.call(document.querySelectorAll('.tag'));
  var searchInput = document.getElementById('serviceSearch');
  var noResult = document.getElementById('noResult');
  var activeCat = 'all';

  function applyFilter(){
    var q = searchInput.value.trim().toLowerCase();
    var visible = 0;
    cards.forEach(function(card){
      var catOk = activeCat === 'all' || card.getAttribute('data-cat') === activeCat;
      var hay = (card.getAttribute('data-text') + ' ' + card.textContent).toLowerCase();
      var qOk = !q || hay.indexOf(q) !== -1;
      var show = catOk && qOk;
      card.style.display = show ? '' : 'none';
      if(show){ visible++; }
    });
    noResult.classList.toggle('show', visible === 0);
  }

  tags.forEach(function(tag){
    tag.addEventListener('click', function(){
      activeCat = tag.getAttribute('data-filter');
      tags.forEach(function(t){ t.setAttribute('aria-pressed', String(t === tag)); });
      applyFilter();
    });
  });

  var searchTimer = null;
  searchInput.addEventListener('input', function(){
    if(searchTimer){ clearTimeout(searchTimer); }
    searchTimer = setTimeout(applyFilter, 150);
  });

  /* 3. 点赞计数变化 */
  Array.prototype.forEach.call(document.querySelectorAll('.like'), function(btn){
    btn.addEventListener('click', function(){
      var liked = btn.getAttribute('aria-pressed') === 'true';
      var countEl = btn.querySelector('.count');
      var heart = btn.querySelector('.heart');
      var n = parseInt(countEl.textContent, 10) || 0;
      if(liked){
        btn.setAttribute('aria-pressed','false');
        btn.classList.remove('liked');
        heart.textContent = '♡';
        countEl.textContent = String(Math.max(0, n - 1));
      }else{
        btn.setAttribute('aria-pressed','true');
        btn.classList.add('liked');
        heart.textContent = '♥';
        countEl.textContent = String(n + 1);
        showToast('已为你标记这项制作服务');
      }
    });
  });

  /* 4. FAQ 展开折叠 */
  Array.prototype.forEach.call(document.querySelectorAll('.faq-q'), function(btn){
    btn.addEventListener('click', function(){
      var item = btn.closest('.faq-item');
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      item.classList.toggle('open', !open);
    });
  });

  /* 5. 复制链接 Toast */
  function copyLink(){
    var url = window.location.href;
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(url).then(function(){
        showToast('页面链接已复制');
      }, function(){
        showToast('复制失败，请手动复制地址栏链接');
      });
    }else{
      var ta = document.createElement('textarea');
      ta.value = url;
      ta.setAttribute('readonly','');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try{
        document.execCommand('copy');
        showToast('页面链接已复制');
      }catch(err){
        showToast('复制失败，请手动复制地址栏链接');
      }
      document.body.removeChild(ta);
    }
  }
  document.getElementById('heroCopy').addEventListener('click', copyLink);
  document.getElementById('footCopy').addEventListener('click', copyLink);

  /* 6. 分享提示 */
  function shareHint(){
    var url = window.location.href;
    if(navigator.share){
      navigator.share({title: document.title, url: url}).then(function(){
        showToast('分享已发出');
      }, function(){
        showToast('已取消分享，可复制链接发送');
      });
    }else{
      showToast('可复制链接后分享给同事或客户');
    }
  }
  document.getElementById('ctaShare').addEventListener('click', shareHint);
  document.getElementById('footShare').addEventListener('click', shareHint);

  /* 7. 咨询入口反馈 */
  document.getElementById('ctaToast').addEventListener('click', function(){
    showToast('需求已记录：请补充时长、场景与期望交付时间');
  });

  /* 8. 平滑滚动按钮 */
  Array.prototype.forEach.call(document.querySelectorAll('[data-scroll]'), function(btn){
    btn.addEventListener('click', function(){
      var target = document.querySelector(btn.getAttribute('data-scroll'));
      if(target){
        target.scrollIntoView({behavior:'smooth', block:'start'});
      }
    });
  });

  /* 9. 回到顶部 */
  var toTop = document.getElementById('toTop');
  var ticking = false;
  function onScroll(){
    if(ticking){ return; }
    ticking = true;
    window.requestAnimationFrame(function(){
      toTop.classList.toggle('show', window.pageYOffset > 420);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();
  toTop.addEventListener('click', function(){
    window.scrollTo({top:0, behavior:'smooth'});
    document.getElementById('top').focus({preventScroll:true});
  });

  /* 10. 当前时间写入页脚提示（保持一致性） */
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape'){
      primaryNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded','false');
    }
  });
})();
