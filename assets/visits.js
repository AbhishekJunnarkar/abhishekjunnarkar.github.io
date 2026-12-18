---
---
/* Anonymous page-view counter (worker/README.md). No cookies and no ids:
   sessionStorage only stops a page being counted twice in one browser tab
   session, and it never leaves the browser. Visitors who send Do Not Track
   or Global Privacy Control are not counted but still see the totals.
   Also fills the home-page Live strip and shows a one-time welcome toast. */
(function () {
  var API = {{ site.worker_url | jsonify }};
  var MIN_LIVE = {{ site.live_strip_min_views | default: 0 }};
  var LIVE_URL = {{ '/live/' | relative_url | jsonify }};
  var MCP_URL = {{ '/mcp/' | relative_url | jsonify }};
  var WRITING = { stories: {{ site.posts | size }}, words: {% assign w = 0 %}{% for p in site.posts %}{% assign n = p.content | strip_html | number_of_words %}{% assign w = w | plus: n %}{% endfor %}{{ w }} };
  var fmt = function (n) { return Number(n || 0).toLocaleString('en-GB'); };
  var short = function (n) { return n >= 1e4 ? (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K' : fmt(n); };
  var strips = document.querySelectorAll('[data-live-strip]');
  var force = /[?&]live=1\b/.test(location.search);
  var hideStrips = function () { if (!force) strips.forEach(function (el) { el.hidden = true; }); };
  document.querySelectorAll('[data-live]').forEach(function (el) {
    var k = el.getAttribute('data-live');
    if (k in WRITING) el.textContent = short(WRITING[k]);
  });
  if (!API || !window.fetch) { hideStrips(); return; }
  API = API.replace(/\/+$/, '');

  var store = function (k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } };
  var path = location.pathname, key = 'pv:' + path, seen = store(key) === '1';
  var optOut = navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl === true;
  var req = (seen || optOut)
    ? fetch(API + '/stats?path=' + encodeURIComponent(path))
    : fetch(API + '/hit', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ path: path }), keepalive: true });
  req.then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    if (!d) { hideStrips(); return; }
    store(key, '1');
    var map = { page: d.page_views, site: d.site_views, mcp: d.mcp_tool_calls };
    document.querySelectorAll('[data-count]').forEach(function (el) {
      var k = el.getAttribute('data-count');
      if (k in map) el.textContent = fmt(map[k]);
      if (k === 'since' && d.counting_since) el.textContent = new Date(d.counting_since + 'T00:00:00').toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
    });
    if (Number(d.site_views) < MIN_LIVE) hideStrips();
    document.querySelectorAll('[data-count-wrap]').forEach(function (el) {
      var need = el.getAttribute('data-count-wrap');
      if (!need || Number(map[need]) > 0) el.hidden = false;
    });
    if (store('welcomed') !== '1' || /[?&]welcome=1\b/.test(location.search)) { store('welcomed', '1'); welcome(d, !(seen || optOut)); }
  }).catch(hideStrips);

  // A small welcome toast, once per browser tab session.
  function welcome(d, counted) {
    var css = '.wt{position:fixed;right:20px;bottom:20px;z-index:1000;max-width:340px;display:flex;gap:12px;align-items:flex-start;' +
      'padding:14px 16px 14px 14px;border-radius:16px;background:#071226;color:#dbe4f3;font:14px/1.5 Inter,"Helvetica Neue",Arial,sans-serif;' +
      'box-shadow:0 18px 50px rgba(2,12,33,.35);border:1px solid #1b2a47;opacity:0;transform:translateY(12px);transition:opacity .35s,transform .35s}' +
      '.wt.on{opacity:1;transform:none}.wt .wv{font-size:22px;line-height:1}.wt b{color:#fff}.wt p{margin:0}.wt small{display:block;color:#8fa1c2;font-size:12.5px;margin-top:3px}' +
      '.wt a{color:#9cc2ff;font-weight:600;text-decoration:none}.wt a:hover{text-decoration:underline}' +
      '.wt button{margin-left:auto;background:none;border:0;color:#8fa1c2;font-size:18px;line-height:1;cursor:pointer;padding:0 0 0 6px}.wt button:hover{color:#fff}' +
      '@media (max-width:520px){.wt{left:12px;right:12px;bottom:12px;max-width:none}}' +
      '@media (prefers-reduced-motion:reduce){.wt{transition:none;transform:none}}';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var box = document.createElement('div');
    box.className = 'wt'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite');
    var line = counted ? 'Yours is page view <b>#' + fmt(d.site_views) + '</b> on this site.' : 'Glad you stopped by.';
    box.innerHTML = '<span class="wv" aria-hidden="true">👋</span><p><b>Welcome!</b> ' + line +
      '<small>' + fmt(WRITING.stories) + ' stories, field notes and a live MCP server. <a href="' + LIVE_URL + '">See it live</a> · <a href="' + MCP_URL + '">Ask my writing</a></small></p>' +
      '<button type="button" aria-label="Close">×</button>';
    document.body.appendChild(box);
    var close = function () { box.classList.remove('on'); setTimeout(function () { box.remove(); }, 400); };
    box.querySelector('button').addEventListener('click', close);
    var timer = setTimeout(close, 8000);
    box.addEventListener('mouseenter', function () { clearTimeout(timer); });
    box.addEventListener('focusin', function () { clearTimeout(timer); });
    setTimeout(function () { box.classList.add('on'); }, 900);
  }
})();
