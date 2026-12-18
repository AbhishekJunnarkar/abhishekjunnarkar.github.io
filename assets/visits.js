---
---
/* Anonymous page-view counter (worker/README.md). No cookies and no ids:
   sessionStorage only stops a page being counted twice in one browser tab
   session, and it never leaves the browser. Visitors who send Do Not Track
   or Global Privacy Control are not counted but still see the totals. */
(function () {
  var API = {{ site.worker_url | jsonify }};
  var MIN_LIVE = {{ site.live_strip_min_views | default: 500 }};
  var WRITING = { stories: {{ site.posts | size }}, words: {% assign w = 0 %}{% for p in site.posts %}{% assign n = p.content | strip_html | number_of_words %}{% assign w = w | plus: n %}{% endfor %}{{ w }} };
  if (!API || !window.fetch) return;
  API = API.replace(/\/+$/, '');
  var path = location.pathname, key = 'pv:' + path, seen = false;
  try { seen = sessionStorage.getItem(key) === '1'; } catch (e) {}
  var optOut = navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl === true;
  var req = (seen || optOut)
    ? fetch(API + '/stats?path=' + encodeURIComponent(path))
    : fetch(API + '/hit', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ path: path }), keepalive: true });
  req.then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    if (!d) return;
    try { sessionStorage.setItem(key, '1'); } catch (e) {}
    var fmt = function (n) { return Number(n || 0).toLocaleString('en-GB'); };
    var map = { page: d.page_views, site: d.site_views, mcp: d.mcp_tool_calls };
    document.querySelectorAll('[data-count]').forEach(function (el) {
      var k = el.getAttribute('data-count');
      if (k in map) el.textContent = fmt(map[k]);
      if (k === 'since' && d.counting_since) el.textContent = new Date(d.counting_since + 'T00:00:00').toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
    });
    var short = function (n) { return n >= 1e4 ? (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K' : fmt(n); };
    document.querySelectorAll('[data-live]').forEach(function (el) {
      var k = el.getAttribute('data-live');
      if (k in WRITING) el.textContent = short(WRITING[k]);
    });
    var force = /[?&]live=1\b/.test(location.search);
    document.querySelectorAll('[data-live-strip]').forEach(function (el) {
      if (force || Number(d.site_views) >= MIN_LIVE) el.hidden = false;
    });
    document.querySelectorAll('[data-count-wrap]').forEach(function (el) {
      var need = el.getAttribute('data-count-wrap');
      if (!need || Number(map[need]) > 0) el.hidden = false;
    });
  }).catch(function () {});
})();
