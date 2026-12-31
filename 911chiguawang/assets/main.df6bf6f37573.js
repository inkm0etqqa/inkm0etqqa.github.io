
(function () {
  'use strict';

  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    if (toastTimer) { clearTimeout(toastTimer); }
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  }

  /* 1. 移动端导航折叠 */
  var navToggle = document.getElementById('navToggle');
  var mainNav = document.getElementById('mainNav');
  navToggle.addEventListener('click', function () {
    var open = mainNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  mainNav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A' && window.innerWidth < 900) {
      mainNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    }
  });

  /* 2. 话题搜索 + 标签筛选 */
  var searchInput = document.getElementById('topicSearch');
  var chipBar = document.getElementById('chipBar');
  var filterNote = document.getElementById('filterNote');
  var cards = Array.prototype.slice.call(document.querySelectorAll('#topicList .card'));
  var currentTag = 'all';
  var currentQuery = '';

  function applyFilter() {
    var shown = 0;
    cards.forEach(function (card) {
      var tagOk = currentTag === 'all' || card.dataset.tag === currentTag;
      var kw = (card.dataset.keywords || '') + ' ' + (card.textContent || '');
      var qOk = !currentQuery || kw.toLowerCase().indexOf(currentQuery) !== -1;
      var ok = tagOk && qOk;
      card.classList.toggle('hidden', !ok);
      if (ok) { shown++; }
    });
    if (shown === 0) {
      filterNote.textContent = '没有匹配的话题，试试其他关键词或切换标签。';
    } else {
      filterNote.textContent = '当前显示 ' + shown + ' 条话题' +
        (currentTag === 'all' ? '' : ' · 标签：' + currentTag) +
        (currentQuery ? ' · 关键词：' + currentQuery : '') + '。';
    }
  }

  var searchTimer = null;
  searchInput.addEventListener('input', function () {
    if (searchTimer) { clearTimeout(searchTimer); }
    searchTimer = setTimeout(function () {
      currentQuery = searchInput.value.trim();
      applyFilter();
    }, 140);
  });

  chipBar.addEventListener('click', function (e) {
    var btn = e.target.closest('.chip');
    if (!btn) { return; }
    currentTag = btn.dataset.tag;
    Array.prototype.forEach.call(chipBar.querySelectorAll('.chip'), function (c) {
      c.setAttribute('aria-pressed', c === btn ? 'true' : 'false');
    });
    applyFilter();
  });

  /* 3. 点赞数字变化 + 4. 收藏状态切换 */
  document.addEventListener('click', function (e) {
    var likeBtn = e.target.closest('.like-btn');
    if (likeBtn) {
      var countEl = likeBtn.querySelector('.like-count');
      var pressed = likeBtn.getAttribute('aria-pressed') === 'true';
      var n = parseInt(countEl.textContent, 10) || 0;
      countEl.textContent = pressed ? n - 1 : n + 1;
      likeBtn.setAttribute('aria-pressed', pressed ? 'false' : 'true');
      likeBtn.querySelector('span').textContent = pressed ? '♡' : '♥';
      return;
    }
    var saveBtn = e.target.closest('.save-btn');
    if (saveBtn) {
      var on = saveBtn.getAttribute('aria-pressed') === 'true';
      saveBtn.setAttribute('aria-pressed', on ? 'false' : 'true');
      saveBtn.textContent = on ? '☆ 收藏' : '★ 已收藏';
      toast(on ? '已取消收藏' : '已加入收藏');
      return;
    }
  });

  /* 5. 常见问答展开折叠 */
  var faqList = document.getElementById('faqList');
  faqList.addEventListener('click', function (e) {
    var q = e.target.closest('.faq-q');
    if (!q) { return; }
    var item = q.parentElement;
    var open = item.classList.toggle('open');
    q.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  /* 6. 复制链接 / 分享提示 / 投稿与举报 */
  document.getElementById('copyLink').addEventListener('click', function () {
    var url = window.location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () {
        toast('页面链接已复制');
      }, function () {
        toast('复制失败，请手动复制地址栏链接');
      });
    } else {
      toast('当前浏览器不支持自动复制，请手动复制地址栏链接');
    }
  });

  document.getElementById('shareBtn').addEventListener('click', function () {
    toast('分享提示：可复制页面链接发送给好友，建议同时说明话题时间与来源');
  });

  document.getElementById('contributeBtn').addEventListener('click', function () {
    toast('投稿入口：请附上时间、来源与具体描述，便于后续核实整理');
  });

  document.getElementById('reportBtn').addEventListener('click', function () {
    toast('反馈已记录：如发现事实误差或表述不当，请提供对应段落与依据');
  });

  /* 7. 回到顶部 */
  var toTop = document.getElementById('toTop');
  function onScroll() {
    if (window.scrollY > 420) {
      toTop.classList.add('show');
    } else {
      toTop.classList.remove('show');
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* 8. 导航当前区块高亮 */
  var navLinks = Array.prototype.slice.call(mainNav.querySelectorAll('a[href^="#"]'));
  var sections = navLinks.map(function (a) {
    return document.querySelector(a.getAttribute('href'));
  }).filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          navLinks.forEach(function (a) {
            a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id);
          });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(function (s) { io.observe(s); });
  }
})();
