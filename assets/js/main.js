/* tofulab.org — 主題切換、選單、專案篩選、GitHub 資料、站內搜尋 */
(function () {
  var root = document.documentElement;
  var lang = root.getAttribute('data-lang') || 'zh';
  root.classList.add('js');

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

  /* ---------- 淡入 ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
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
    applyFilter((location.hash || '#all').slice(1));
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

  /* ---------- GitHub：倉庫星數與最後推送 ---------- */
  var user = root.getAttribute('data-gh') || 'hongfu553';
  var metaEls = document.querySelectorAll('[data-repo]');
  var starLabel = lang === 'en' ? 'stars' : '星';
  if (metaEls.length && window.fetch) {
    fetch('https://api.github.com/users/' + user + '/repos?per_page=100&sort=pushed')
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (repos) {
        var map = {};
        repos.forEach(function (r) { map[r.full_name.toLowerCase()] = r; });
        metaEls.forEach(function (el) {
          var r = map[el.getAttribute('data-repo').toLowerCase()];
          if (!r) return;
          el.textContent = '';
          el.appendChild(text(make('span'), '\u2605 ' + r.stargazers_count + ' ' + starLabel));
          el.appendChild(text(make('span'), fmtDate(r.pushed_at)));
        });
      })
      .catch(function () {});
  }

  /* ---------- GitHub：最新推送 ---------- */
  var feed = document.getElementById('gh-feed');
  if (feed && window.fetch) {
    var status = document.getElementById('gh-status');
    fetch('https://api.github.com/users/' + user + '/events/public?per_page=30')
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (events) {
        var rows = [];
        events.forEach(function (ev) {
          if (ev.type !== 'PushEvent' || !ev.payload || !ev.payload.commits) return;
          var c = ev.payload.commits[ev.payload.commits.length - 1];
          if (!c) return;
          rows.push({ when: ev.created_at, repo: ev.repo.name, msg: (c.message || '').split('\n')[0] });
        });
        rows = rows.slice(0, 5);
        if (!rows.length) throw new Error('empty');
        rows.forEach(function (row) {
          var li = make('li');
          li.appendChild(text(make('span', 'when'), fmtDate(row.when)));
          var body = make('div');
          var a = make('a', 'repo');
          a.href = 'https://github.com/' + row.repo;
          a.target = '_blank'; a.rel = 'noopener';
          a.textContent = row.repo;
          body.appendChild(a);
          body.appendChild(text(make('div', 'msg'), row.msg));
          li.appendChild(body);
          feed.appendChild(li);
        });
        if (status) status.remove();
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
