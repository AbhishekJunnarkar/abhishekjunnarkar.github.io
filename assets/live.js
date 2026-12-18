/* /live/ dashboard. Telemetry comes from the Worker's /stats/series (anonymous
   daily counts); writing numbers come from window.LIVE, built by Jekyll. */
(function () {
  var L = window.LIVE || {}, API = (L.api || '').replace(/\/+$/, '');
  var NS = 'http://www.w3.org/2000/svg';
  var COLORS = ['#6ea8ff', '#b48cff', '#5fd39b', '#ffb35c', '#ff7d9c', '#7fd6e8'];
  var fmt = function (n) { return Number(n || 0).toLocaleString('en-GB'); };
  var short = function (n) { return n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e4 ? (n / 1e3).toFixed(1) + 'K' : fmt(n); };
  var $ = function (id) { return document.getElementById(id); };
  function el(p, t, a, txt) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; p.appendChild(e); return e; }
  function clear(s) { while (s.firstChild) s.removeChild(s.firstChild); return s; }
  function width(s) { return Math.max(120, s.getBoundingClientRect().width); }
  function dayLabel(d) { return new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); }

  function spark(id, v, c) {
    var s = clear($(id)), w = width(s), h = 34;
    if (!v.length) return;
    var mx = Math.max.apply(null, v), mn = Math.min.apply(null, v);
    var pts = v.map(function (x, i) { return [(v.length > 1 ? i / (v.length - 1) : 1) * w, h - 3 - (x - mn) / ((mx - mn) || 1) * (h - 6)].join(','); });
    el(s, 'path', { d: 'M0,' + h + ' L' + pts.join(' L') + ' L' + w + ',' + h + 'Z', fill: c, opacity: 0.15 });
    el(s, 'polyline', { points: pts.join(' '), fill: 'none', stroke: c, 'stroke-width': 2 });
  }
  function nice(m) { if (m <= 4) return 4; var p = Math.pow(10, Math.floor(Math.log10(m))), f = m / p; return (f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; }

  /* ── Writing (always available) ── */
  var stories = L.stories || [], series = L.series || [];
  var color = {}; series.forEach(function (s, i) { color[s.slug] = COLORS[i % COLORS.length]; });
  var words = stories.reduce(function (a, s) { return a + s[2]; }, 0);
  var months = [];
  if (stories.length) {
    var y = +stories[0][0].slice(0, 4), m = +stories[0][0].slice(5, 7), now = new Date();
    while (y < now.getFullYear() || (y === now.getFullYear() && m <= now.getMonth() + 1)) { months.push(y + '-' + (m < 10 ? '0' : '') + m); if (++m > 12) { m = 1; y++; } }
  }
  var cum = months.map(function (mo) { var o = {}; series.forEach(function (s) { o[s.slug] = stories.filter(function (x) { return x[1] === s.slug && x[0].slice(0, 7) <= mo; }).length; }); return o; });
  var total = months.map(function (mo) { return stories.filter(function (x) { return x[0].slice(0, 7) <= mo; }).length; });
  var wcum = months.map(function (mo) { return stories.filter(function (x) { return x[0].slice(0, 7) <= mo; }).reduce(function (a, x) { return a + x[2]; }, 0); });
  var perMonth = {}; stories.forEach(function (x) { var k = x[0].slice(0, 7); perMonth[k] = (perMonth[k] || 0) + 1; });
  var busiest = Object.keys(perMonth).sort(function (a, b) { return perMonth[b] - perMonth[a]; })[0];

  function drawWriting() {
    $('k-stories').textContent = fmt(stories.length);
    $('k-stories-d').textContent = series.length + ' series' + (stories.length ? ' · since ' + new Date(stories[0][0] + 'T00:00:00').toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : '');
    $('k-words').textContent = short(words);
    var hrs = words / 238 / 60;
    $('k-words-d').textContent = '≈ ' + (hrs >= 1 ? Math.round(hrs * 10) / 10 + ' hours' : Math.round(hrs * 60) + ' minutes') + ' of reading';
    spark('sp-stories', total, '#ff7d9c'); spark('sp-words', wcum, '#b48cff');
    if (busiest) $('k-busiest').textContent = new Date(busiest + '-01T00:00:00').toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) + ' · ' + perMonth[busiest] + ' stories';

    // Stacked area, cumulative by series
    var s = clear($('ch-growth')), w = width(s), h = s.getBoundingClientRect().height || 230, Lp = 32, B = 22, T = 10, iw = w - Lp - 12, ih = h - B - T, n = months.length;
    if (n > 1) {
      var mx = nice(Math.max.apply(null, total)), X = function (i) { return Lp + i / (n - 1) * iw; }, Y = function (v) { return T + ih - v / mx * ih; };
      [0, mx / 2, mx].forEach(function (v) { el(s, 'line', { x1: Lp, x2: w - 12, y1: Y(v), y2: Y(v), stroke: '#1b2a47' }); el(s, 'text', { x: Lp - 6, y: Y(v) + 4, 'text-anchor': 'end' }, v); });
      var base = months.map(function () { return 0; });
      series.forEach(function (sr) {
        var top = base.map(function (b, i) { return b + cum[i][sr.slug]; });
        var d = 'M' + top.map(function (v, i) { return X(i) + ',' + Y(v); }).join(' L') + ' L' + base.map(function (v, i) { return X(i) + ',' + Y(v); }).reverse().join(' L') + 'Z';
        el(el(s, 'path', { d: d, fill: color[sr.slug], opacity: 0.85, stroke: '#0c1a33', 'stroke-width': 1 }), 'title', {}, sr.name + ': ' + cum[n - 1][sr.slug] + ' stories');
        base = top;
      });
      el(s, 'circle', { cx: X(n - 1), cy: Y(total[n - 1]), r: 4, fill: '#fff' });
      el(s, 'text', { x: X(n - 1) - 8, y: Y(total[n - 1]) - 8, 'text-anchor': 'end', class: 'lv-hl' }, total[n - 1] + ' stories');
      var ticks = [0, Math.round((n - 1) / 3), Math.round(2 * (n - 1) / 3), n - 1];
      ticks.forEach(function (j, k) { el(s, 'text', { x: X(j), y: h - 5, 'text-anchor': k === 0 ? 'start' : k === 3 ? 'end' : 'middle' }, new Date(months[j] + '-01T00:00:00').toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })); });
    }
    $('lg-growth').innerHTML = series.map(function (sr) { return '<span><i style="background:' + color[sr.slug] + '"></i>' + sr.name + '</span>'; }).join('');

    // Publish-day heatmap, newest week on the right
    var hs = clear($('ch-heat')), hw = width(hs), weeks = hw < 360 ? 20 : 30, g = 3, cell = Math.floor((hw - 2) / weeks) - g;
    var cnt = {}; stories.forEach(function (x) { cnt[x[0]] = (cnt[x[0]] || 0) + 1; });
    var end = new Date(); end.setHours(0, 0, 0, 0);
    var start = new Date(end); start.setDate(start.getDate() - (weeks * 7 - 1) - ((end.getDay() + 6) % 7 === 6 ? 0 : 6 - (end.getDay() + 6) % 7));
    var i = 0;
    for (var d = new Date(start); d <= end; d.setDate(d.getDate() + 1), i++) {
      var k = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2), c = cnt[k] || 0;
      el(el(hs, 'rect', { x: Math.floor(i / 7) * (cell + g), y: (i % 7) * (cell + g) + 2, width: cell, height: cell, rx: 2, fill: c === 0 ? '#14223d' : c === 1 ? '#2f6b52' : c < 4 ? '#3fa576' : '#6ff0b0' }), 'title', {}, dayLabel(k) + ': ' + c + (c === 1 ? ' story' : ' stories'));
    }
    hs.setAttribute('height', 7 * (cell + g) + 22);
    el(hs, 'text', { x: 0, y: 7 * (cell + g) + 18 }, start.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }));
    el(hs, 'text', { x: hw - 2, y: 7 * (cell + g) + 18, 'text-anchor': 'end' }, 'This week');
  }

  /* ── Telemetry (needs the Worker) ── */
  var last = null;
  function drawTelemetry(d) {
    var ser = d.series || [], days = d.days;
    var sum = function (k) { return ser.reduce(function (a, r) { return a + r[k]; }, 0); };
    $('k-site').textContent = fmt(d.site_views);
    $('k-mcp').textContent = fmt(d.mcp_tool_calls);
    $('k-site-d').textContent = fmt(sum('site')) + ' in the last ' + days + ' days';
    $('k-mcp-d').textContent = fmt(sum('mcp')) + ' in the last ' + days + ' days';
    spark('sp-site', ser.map(function (r) { return r.site; }), '#4A78B0');
    spark('sp-mcp', ser.map(function (r) { return r.mcp; }), '#5fd39b');

    var s = clear($('ch-traffic')), w = width(s), h = s.getBoundingClientRect().height || 210, Lp = 40, B = 22, T = 8, iw = w - Lp - 8, ih = h - B - T, n = ser.length;
    var m1 = nice(Math.max(1, Math.max.apply(null, ser.map(function (r) { return r.site; })))), m2 = nice(Math.max(1, Math.max.apply(null, ser.map(function (r) { return r.mcp; }))));
    var bw = iw / Math.max(1, n);
    [0, m1 / 2, m1].forEach(function (v) { var y = T + ih - v / m1 * ih; el(s, 'line', { x1: Lp, x2: w - 8, y1: y, y2: y, stroke: '#1b2a47' }); el(s, 'text', { x: Lp - 6, y: y + 4, 'text-anchor': 'end' }, short(v)); });
    ser.forEach(function (r, i) {
      var bh = r.site / m1 * ih;
      el(el(s, 'rect', { x: Lp + i * bw + Math.min(2, bw * 0.15), y: T + ih - bh, width: Math.max(1, bw - 2 * Math.min(2, bw * 0.15)), height: bh, rx: Math.min(3, bw / 4), fill: '#4A78B0', opacity: 0.85 }), 'title', {}, dayLabel(r.day) + ': ' + fmt(r.site) + ' page views, ' + fmt(r.mcp) + ' MCP tool calls');
    });
    if (n > 1) el(s, 'polyline', { points: ser.map(function (r, i) { return [Lp + i * bw + bw / 2, T + ih - r.mcp / m2 * ih * 0.9].join(','); }).join(' '), fill: 'none', stroke: '#5fd39b', 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
    if (n) [0, Math.floor((n - 1) / 2), n - 1].forEach(function (j, k) { el(s, 'text', { x: Lp + j * bw + bw / 2, y: h - 5, 'text-anchor': k === 0 ? 'start' : k === 2 ? 'end' : 'middle' }, dayLabel(ser[j].day)); });

    var tools = Object.keys(d.mcp_by_tool || {}).map(function (k) { return [k, d.mcp_by_tool[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
    var tmx = tools.length ? tools[0][1] : 1;
    $('ch-tools').innerHTML = tools.length ? tools.map(function (t) { return '<div class="lv-bar"><span>' + t[0] + '</span><b>' + fmt(t[1]) + '</b><i><u style="width:' + Math.max(2, t[1] / tmx * 100) + '%"></u></i></div>'; }).join('') : '<p class="lv-empty">No tool calls yet. <a href="/mcp/">Connect the MCP server</a> and be the first.</p>';
    var top = d.top_pages || [];
    $('top-pages').innerHTML = top.length ? top.map(function (p) { var a = document.createElement('a'); a.href = p.path; a.textContent = p.path; return '<div>' + a.outerHTML + '<b>' + fmt(p.views) + '</b></div>'; }).join('') : '<p class="lv-empty">No page views in this range yet.</p>';
    $('lv-status').textContent = 'Live · counting since ' + (d.counting_since ? new Date(d.counting_since + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'today') + ' · updated ' + new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    document.querySelector('.lv').classList.add('is-live');
  }

  var days = 30;
  function load() {
    if (!API || !window.fetch) { $('lv-status').textContent = 'Telemetry is switched off on this build.'; return; }
    fetch(API + '/stats/series?days=' + days).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { last = d; drawTelemetry(d); })
      .catch(function () {
        // Older Worker without /stats/series: still show the running totals.
        fetch(API + '/stats?path=/').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) {
          $('k-site').textContent = fmt(d.site_views);
          $('k-mcp').textContent = fmt(d.mcp_tool_calls);
          var since = d.counting_since ? 'since ' + new Date(d.counting_since + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '';
          $('k-site-d').textContent = since; $('k-mcp-d').textContent = since;
          var wait = '<p class="lv-empty">Daily history appears once the Worker is updated.</p>';
          $('ch-tools').innerHTML = wait; $('top-pages').innerHTML = '';
          var s = clear($('ch-traffic')); el(s, 'text', { x: 12, y: 24 }, 'Daily history appears once the Worker is updated.');
          $('lv-status').textContent = 'Live totals · daily history pending a Worker update';
          document.querySelector('.lv').classList.add('is-live');
        }).catch(function () { $('lv-status').textContent = 'Telemetry is offline right now. Writing numbers are still current.'; document.querySelector('.lv').classList.remove('is-live'); });
      });
  }
  document.querySelectorAll('.lv-range button').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.lv-range button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      days = +b.getAttribute('data-days'); load();
    });
  });
  var t; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { drawWriting(); if (last) drawTelemetry(last); }, 150); });
  drawWriting(); load();
  setInterval(function () { if (!document.hidden) load(); }, 60000);
})();
