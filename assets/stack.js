/* Stack chooser: step-by-step questions -> weighted score over a ratings matrix. */
(function () {
  var M = window.STACK || [], panel = document.getElementById('sk-panel');
  if (!panel || !M.length) return;
  var tabs = document.querySelectorAll('.sk-tabs [role=tab]');
  var state = { m: 0, step: 0, answers: [] };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; }

  function readHash() {
    var h = location.hash.replace(/^#/, '').split('/');
    if (!h[0]) return;
    for (var i = 0; i < M.length; i++) if (M[i].id === h[0]) {
      state.m = i; state.answers = h[1] ? h[1].split('').map(Number).filter(function (n, k) { return k < M[i].questions.length && M[i].questions[k].options[n]; }) : [];
      state.step = state.answers.length;
    }
  }
  function writeHash() {
    var id = M[state.m].id, a = state.answers.join('');
    history.replaceState(null, '', '#' + id + (a ? '/' + a : ''));
  }

  function score(m) {
    var w = {}, boost = {};
    m.criteria.forEach(function (c) { w[c.id] = 0; });
    state.answers.forEach(function (ai, qi) {
      var o = m.questions[qi].options[ai];
      for (var k in (o.weights || {})) w[k] += o.weights[k];
      for (var p in (o.boost || {})) boost[p] = (boost[p] || 0) + o.boost[p];
    });
    var rows = m.products.map(function (p) {
      var s = 0, parts = [];
      m.criteria.forEach(function (c) { var v = w[c.id] * p.ratings[c.id]; s += v; parts.push([c, v]); });
      s += boost[p.id] || 0;
      parts.sort(function (a, b) { return b[1] - a[1]; });
      return { p: p, s: s, strong: parts.filter(function (x) { return x[1] > 0 && p.ratings[x[0].id] >= 4; }).slice(0, 2).map(function (x) { return x[0].name; }), fit: !!boost[p.id] };
    });
    rows.sort(function (a, b) { return b.s - a.s; });
    return { w: w, rows: rows };
  }

  function dots(n) { var h = ''; for (var i = 1; i <= 5; i++) h += '<i class="' + (i <= n ? 'on' : '') + '"></i>'; return '<span class="sk-dots" aria-label="' + n + ' out of 5">' + h + '</span>'; }

  function render() {
    var m = M[state.m];
    tabs.forEach(function (t, i) { t.setAttribute('aria-selected', i === state.m ? 'true' : 'false'); });
    var n = m.questions.length;
    var prog = '<ol class="sk-prog" aria-label="Progress">' + m.questions.map(function (_, i) { return '<li class="' + (i < state.step ? 'done' : i === state.step ? 'now' : '') + '"></li>'; }).join('') + '<li class="' + (state.step >= n ? 'now' : '') + '"></li></ol>';
    if (state.step < n) {
      var q = m.questions[state.step];
      panel.innerHTML = '<div class="sk-head"><p class="sk-intro">' + esc(m.intro) + '</p>' + prog + '</div>' +
        '<p class="sk-step">Step ' + (state.step + 1) + ' of ' + n + '</p><h2 class="sk-q">' + esc(q.q) + '</h2>' +
        '<div class="sk-opts">' + q.options.map(function (o, i) { return '<button type="button" class="sk-opt" data-a="' + i + '">' + esc(o.label) + '</button>'; }).join('') + '</div>' +
        (state.step ? '<button type="button" class="sk-back">← Back</button>' : '');
      var first = panel.querySelector('.sk-opt'); if (first && document.activeElement && document.activeElement.classList.contains('sk-opt')) first.focus();
      return;
    }
    var r = score(m), top = r.rows.slice(0, 3);
    var maxS = r.rows[0].s || 1;
    var picked = state.answers.map(function (a, i) { return '<li><span>' + esc(m.questions[i].q) + '</span><b>' + esc(m.questions[i].options[a].label) + '</b></li>'; }).join('');
    var wmax = Math.max.apply(null, m.criteria.map(function (c) { return r.w[c.id]; })) || 1;
    panel.innerHTML = '<div class="sk-head"><p class="sk-intro">' + esc(m.intro) + '</p>' + prog + '</div>' +
      '<h2 class="sk-q">Your starting point</h2>' +
      '<div class="sk-top">' + top.map(function (x, i) {
        return '<article class="sk-card' + (i === 0 ? ' sk-best' : '') + '"><span class="sk-rank">' + (i === 0 ? 'Best fit' : '#' + (i + 1)) + '</span><h3>' + esc(x.p.name) + '</h3><p>' + esc(x.p.why) + '</p>' +
          '<div class="sk-bar"><u style="width:' + Math.max(6, Math.round(100 * x.s / maxS)) + '%"></u></div>' +
          (x.strong.length ? '<p class="sk-why">Strong where you need it: ' + esc(x.strong.map(function (t) { return /^.[a-z]/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t; }).join(', plus ')) + (x.fit ? ', and it fits your answers directly.' : '.') + '</p>' : (x.fit ? '<p class="sk-why">It fits your answers directly.</p>' : '')) + '</article>';
      }).join('') + '</div>' +
      '<h3 class="sk-sub">The full matrix</h3><p class="sk-help">Rows are sorted by score. The darker a column, the more your answers weighted it.</p>' +
      '<div class="sk-scroll"><table class="sk-mx"><thead><tr><th scope="col">Option</th>' + m.criteria.map(function (c) { var a = r.w[c.id] / wmax; return '<th scope="col" style="--a:' + a.toFixed(2) + '"' + (r.w[c.id] ? ' class="w"' : '') + '>' + esc(c.name) + (r.w[c.id] ? '<small>×' + r.w[c.id] + '</small>' : '') + '</th>'; }).join('') + '<th scope="col">Score</th></tr></thead><tbody>' +
      r.rows.map(function (x, i) { return '<tr' + (i < 3 ? ' class="t"' : '') + '><th scope="row">' + esc(x.p.name) + '</th>' + m.criteria.map(function (c) { return '<td style="--a:' + (r.w[c.id] / wmax).toFixed(2) + '">' + dots(x.p.ratings[c.id]) + '</td>'; }).join('') + '<td class="sk-s">' + x.s + '</td></tr>'; }).join('') +
      '</tbody></table></div>' +
      '<details class="sk-ans"><summary>Your answers</summary><ul>' + picked + '</ul></details>' +
      '<div class="sk-actions"><button type="button" class="sk-restart">Start again</button><button type="button" class="sk-copy">Copy link to this result</button>' +
      (state.m < M.length - 1 ? '<button type="button" class="sk-next">Next: ' + esc(M[state.m + 1].short) + ' →</button>' : '') + '</div>';
  }

  panel.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('sk-opt')) { state.answers[state.step] = +b.getAttribute('data-a'); state.answers.length = state.step + 1; state.step++; }
    else if (b.classList.contains('sk-back')) { state.step--; state.answers.length = state.step; }
    else if (b.classList.contains('sk-restart')) { state.step = 0; state.answers = []; }
    else if (b.classList.contains('sk-next')) { state.m++; state.step = 0; state.answers = []; }
    else if (b.classList.contains('sk-copy')) {
      var done = function () { b.textContent = 'Link copied'; setTimeout(function () { b.textContent = 'Copy link to this result'; }, 1800); };
      if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(done, done); else done();
      return;
    } else return;
    writeHash(); render();
    var f = panel.querySelector('.sk-opt, .sk-q'); if (f && f.focus) { f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); }
  });
  tabs.forEach(function (t, i) { t.addEventListener('click', function () { state.m = i; state.step = 0; state.answers = []; writeHash(); render(); }); });
  window.addEventListener('hashchange', function () { readHash(); render(); });
  readHash(); render();
})();
