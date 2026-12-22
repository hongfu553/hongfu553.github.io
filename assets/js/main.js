/* tofulab.org — 主題切換、選單、豆腐板、專案篩選、GitHub 資料、站內搜尋 */
(function () {
  var root = document.documentElement;
  var lang = root.getAttribute('data-lang') || 'zh';

  /* ---------- 深淺色 ---------- */
  var themeBtn = document.getElementById('theme-btn');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  /* ---------- 手機選單 ---------- */
  var menuBtn = document.getElementById('menu-btn');
  var links = document.getElementById('nav-links');
  if (menuBtn && links) {
    menuBtn.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  /* ---------- 首頁豆腐板：指到、聚焦或點一下，顯示那塊的專案 ---------- */
  var slab = document.querySelector('.slab');
  if (slab) {
    var blocks = slab.querySelectorAll('.block');
    var capTitle = slab.querySelector('.slab-caption strong');
    var capText = slab.querySelector('.slab-caption p');
    var current = null, touch = false;
    var pick = function (b) {
      if (current) current.classList.remove('is-up');
      current = b;
      if (b) b.classList.add('is-up');
      capTitle.hidden = !b;
      capTitle.textContent = b ? b.getAttribute('data-title') : '';
      capText.textContent = b ? b.getAttribute('data-summary') : slab.getAttribute('data-hint');
    };
    slab.addEventListener('pointerdown', function (e) { touch = e.pointerType === 'touch'; });
    blocks.forEach(function (b) {
      var armed = false;
      b.addEventListener('pointerdown', function () { armed = current === b; });
      b.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') pick(b); });
      b.addEventListener('focus', function () { if (!touch) pick(b); });
      b.addEventListener('click', function (e) {
        /* 觸控沒有 hover：第一下看內容，第二下才開啟 */
        if (touch && !armed) { e.preventDefault(); pick(b); }
        touch = false;
      });
    });
    var lifts = slab.querySelectorAll('[data-lift]');
    lifts.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var on = btn.getAttribute('aria-pressed') !== 'true';
        lifts.forEach(function (o) { o.setAttribute('aria-pressed', on && o === btn ? 'true' : 'false'); });
        pick(null);
        blocks.forEach(function (b) {
          b.classList.toggle('is-lifted', on && b.getAttribute('data-cat').split(' ').indexOf(btn.getAttribute('data-lift')) !== -1);
        });
        slab.classList.toggle('has-lift', on);
      });
    });
  }

  /* ---------- 專案篩選（網址 #web 之類可直接開啟某分類） ---------- */
  var chips = document.querySelectorAll('[data-filter]');
  var items = document.querySelectorAll('[data-cats]');
  function applyFilter(cat) {
    var found = false;
    chips.forEach(function (c) {
      var on = c.getAttribute('data-filter') === cat;
      if (on) found = true;
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (!found) { cat = 'all'; chips[0] && chips[0].setAttribute('aria-pressed', 'true'); }
    items.forEach(function (it) {
      var cats = it.getAttribute('data-cats').split(' ');
      it.hidden = !(cat === 'all' || cats.indexOf(cat) !== -1);
    });
  }
  if (chips.length) {
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        var cat = c.getAttribute('data-filter');
        applyFilter(cat);
        history.replaceState(null, '', cat === 'all' ? location.pathname : '#' + cat);
      });
    });
    /* #web 篩選分類，#quizweb 直接展開該專案 */
    var openHash = function () {
      var id = decodeURIComponent(location.hash.slice(1));
      applyFilter(id || 'all');
      var target = id && document.getElementById(id);
      if (!target || !target.hasAttribute('data-cats')) return;
      var d = target.querySelector('details');
      if (d) d.open = true;
      target.scrollIntoView();
    };
    openHash();
    window.addEventListener('hashchange', openHash);
  }

  /* ---------- 日期格式 ---------- */
  function fmtDate(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return '';
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }
  function text(el, s) { el.textContent = s; return el; }
  function make(tag, cls) { var e = document.createElement(tag); if (cls) e.className = cls; return e; }

  /* ---------- GitHub：倉庫星數、最後推送、最近推送清單 ---------- */
  var user = root.getAttribute('data-gh') || 'hongfu553';
  var metaEls = document.querySelectorAll('[data-repo]');
  var feed = document.getElementById('gh-feed');
  var status = document.getElementById('gh-status');
  if ((metaEls.length || feed) && window.fetch) {
    fetch('https://api.github.com/users/' + user + '/repos?per_page=100&sort=pushed')
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (repos) {
        var map = {};
        repos.forEach(function (r) { map[r.full_name.toLowerCase()] = r; });
        metaEls.forEach(function (el) {
          var r = map[el.getAttribute('data-repo').toLowerCase()];
          if (!r) return;
          el.textContent = '';
          if (r.stargazers_count) el.appendChild(text(make('span'), '\u2605 ' + r.stargazers_count));
          el.appendChild(text(make('span'), fmtDate(r.pushed_at)));
        });
        if (!feed) return;
        var recent = repos.filter(function (r) { return !r.fork; }).slice(0, 5);
        if (!recent.length) throw new Error('empty');
        recent.forEach(function (r) {
          var li = make('li');
          var a = text(make('a'), r.name);
          a.href = r.html_url; a.target = '_blank'; a.rel = 'noopener';
          li.appendChild(a);
          li.appendChild(text(make('span', 'desc'), r.description || r.language || ''));
          li.appendChild(text(make('span', 'when'), fmtDate(r.pushed_at)));
          feed.appendChild(li);
        });
        status.remove();
      })
      .catch(function () { if (status) status.textContent = status.getAttribute('data-error'); });
  }
  var heat = document.querySelector('.heatmap img');
  if (heat) heat.addEventListener('error', function () { heat.closest('.heatmap').remove(); });

  /* ---------- 站內搜尋（Jekyll 產生的 search.json） ---------- */
  var input = document.getElementById('search-input');
  var out = document.getElementById('search-results');
  if (input && out && window.fetch) {
    var index = null;
    var emptyText = out.getAttribute('data-empty');
    function load() {
      if (index) return Promise.resolve(index);
      return fetch(input.getAttribute('data-index'))
        .then(function (r) { return r.json(); })
        .then(function (data) { index = data.filter(function (d) { return d.lang === lang; }); return index; });
    }
    function run() {
      var q = input.value.trim().toLowerCase();
      out.textContent = '';
      if (!q) return;
      load().then(function (idx) {
        var terms = q.split(/\s+/);
        var hits = idx.filter(function (d) {
          var hay = (d.title + ' ' + d.body + ' ' + d.tags).toLowerCase();
          return terms.every(function (t) { return hay.indexOf(t) !== -1; });
        }).slice(0, 12);
        if (!hits.length) { out.appendChild(text(make('li', 'empty'), emptyText)); return; }
        hits.forEach(function (h) {
          var li = make('li');
          var a = make('a'); a.href = h.url;
          a.appendChild(text(make('div', 'type'), h.type));
          a.appendChild(text(make('div', 't'), h.title));
          a.appendChild(text(make('div', 's'), h.body.slice(0, 120)));
          li.appendChild(a);
          out.appendChild(li);
        });
      });
    }
    input.addEventListener('input', run);
  }
})();
