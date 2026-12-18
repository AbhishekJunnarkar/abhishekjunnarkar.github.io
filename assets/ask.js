/* "Ask my work": calls the Worker's /ask, animates the agent pipeline, renders the cited answer and trace. */
(function () {
  var API = (window.ASK && window.ASK.api || '').replace(/\/+$/, '');
  var form = document.getElementById('ak-form'), input = document.getElementById('ak-q'), go = document.getElementById('ak-go');
  var out = document.getElementById('ak-out'), pipe = document.getElementById('ak-pipe'), trace = document.getElementById('ak-trace');
  var $ = function (id) { return document.getElementById(id); };
  var fmt = function (n) { return Number(n || 0).toLocaleString('en-GB'); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var nodes = pipe ? [].slice.call(pipe.children) : [];
  var timer = null;

  function animate() {
    var i = 0;
    nodes.forEach(function (n) { n.className = ''; n.querySelector('span').textContent = n.getAttribute('data-default') || n.querySelector('span').textContent; });
    nodes[0].className = 'run';
    timer = setInterval(function () { if (i < nodes.length - 2) { nodes[i].className = 'wait'; i++; nodes[i].className = 'run'; } }, 1400);
  }
  function settle(tr) {
    clearInterval(timer);
    nodes.forEach(function (n) {
      var name = n.getAttribute('data-agent');
      var steps = (tr || []).filter(function (t) { return t.agent === name; });
      if (!steps.length) { n.className = 'skip'; return; }
      var t = steps[steps.length - 1];
      n.className = t.error ? 'bad' : (t.fallback ? 'done fb' : 'done');
      var label = t.provider === 'rules' ? 'Rules' : t.provider === 'search' ? 'Search' : (t.provider + (t.model ? ' · ' + t.model.replace(/^@cf\//, '').split('/').pop() : ''));
      n.querySelector('span').textContent = label + ' · ' + (t.ms < 1000 ? t.ms + ' ms' : (t.ms / 1000).toFixed(1) + ' s');
    });
  }
  nodes.forEach(function (n) { n.setAttribute('data-default', n.querySelector('span').textContent); });

  function render(d) {
    out.hidden = false;
    if (d.status === 'peak' || d.status === 'off' || d.status === 'slow') {
      out.innerHTML = '<div class="ak-peak"><b>' + (d.status === 'peak' ? "Today's free credits have peaked" : d.status === 'off' ? 'Not switched on yet' : 'One moment') + '</b><p>' + esc(d.message) + '</p><p><a href="/stories/">Browse the stories</a> · <a href="/field-manual/">Read the Field Manual</a></p></div>';
    } else {
      var cites = d.citations || [];
      var byN = {}; cites.forEach(function (c) { byN[c.n] = c; });
      var html = esc(d.answer).replace(/\[S(\d+)\]/g, function (m, n) { var c = byN[n]; return c ? '<a class="ak-cite" href="' + esc(c.url) + '" title="' + esc(c.title) + '">' + n + '</a>' : ''; });
      out.innerHTML = '<div class="ak-ans"><p>' + html + '</p>' + (cites.length ? '<ol class="ak-src">' + cites.map(function (c) { return '<li value="' + c.n + '"><a href="' + esc(c.url) + '">' + esc(c.title) + '</a></li>'; }).join('') + '</ol>' : '') +
        '<p class="ak-meta">' + (d.status === 'ok' ? 'Answered from the sources above in ' + (d.ms / 1000).toFixed(1) + ' s. AI can still make mistakes, so check the source.' : '') + '</p></div>';
    }
    var tb = trace.querySelector('tbody');
    tb.innerHTML = (d.trace || []).map(function (t) {
      return '<tr><td>' + esc(t.agent) + '</td><td>' + esc(t.provider) + (t.fallback ? ' <i class="ak-fb">fallback</i>' : '') + '</td><td>' + esc(t.model || '–') + '</td><td>' + (t.tokens_in || t.tokens_out ? fmt(t.tokens_in) + ' / ' + fmt(t.tokens_out) : '–') + '</td><td>' + fmt(t.ms) + ' ms</td><td>' + esc(t.outcome || 'done') + '</td></tr>';
    }).join('');
    trace.hidden = !(d.trace && d.trace.length);
  }

  function ask(q) {
    if (!API) { render({ status: 'off', message: "The assistant isn't switched on for this build." }); return; }
    go.disabled = true; out.hidden = true; trace.hidden = true; animate();
    fetch(API + '/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: q }) })
      .then(function (r) { return r.json().catch(function () { return { status: 'off', message: 'The assistant is unavailable right now.' }; }); })
      .then(function (d) { settle(d.trace); render(d); stats(); })
      .catch(function () { settle([]); render({ status: 'off', message: 'The assistant is unavailable right now. Please try again later.' }); })
      .then(function () { go.disabled = false; });
  }

  if (form) {
    form.addEventListener('submit', function (e) { e.preventDefault(); var q = input.value.trim(); if (q.length >= 3) ask(q); });
    [].forEach.call(form.querySelectorAll('.ak-chips button'), function (b) { b.addEventListener('click', function () { input.value = b.textContent; ask(b.textContent); }); });
  }

  function stats() {
    if (!API) { $('ak-status').textContent = 'Agent telemetry is switched off on this build.'; return; }
    fetch(API + '/ask/stats').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (s) {
      var runs = 0, ans = 0; (s.series || []).forEach(function (d) { runs += d.runs; ans += d.answered; });
      var calls = 0, tin = 0, tout = 0, fb = 0;
      var models = (s.agents || []).filter(function (a) { return a.provider !== 'rules' && a.provider !== 'search'; });
      models.forEach(function (a) { calls += a.calls; tin += a.tokens_in; tout += a.tokens_out; fb += a.fallbacks; });
      $('ak-today').textContent = fmt(s.today.runs); $('ak-cap').textContent = 'of ' + s.daily_cap + ' free runs a day';
      $('ak-runs').textContent = fmt(runs); $('ak-ans').textContent = runs ? Math.round(100 * ans / runs) + '% answered with sources' : 'No runs yet';
      $('ak-calls').textContent = fmt(calls); $('ak-tok').textContent = fmt(tin + tout) + ' tokens';
      $('ak-fb').textContent = fmt(fb); $('ak-fbd').textContent = calls ? Math.round(100 * fb / calls) + '% of model calls' : 'Workers AI steps in on a 429';
      var rows = (s.agents || []).slice().sort(function (a, b) { return b.calls - a.calls; });
      $('ak-agents').innerHTML = rows.length ? rows.map(function (a) {
        return '<div><span>' + esc(a.agent) + ' · ' + esc(a.provider) + (a.model ? ' · ' + esc(a.model) : '') + '</span><b>' + fmt(a.calls) + ' calls · ' + fmt(Math.round(a.ms / Math.max(1, a.calls))) + ' ms avg</b></div>';
      }).join('') : '<p class="lv-empty">No runs yet. Ask the first question above.</p>';
      $('ak-status').textContent = s.enabled ? 'Live · agent telemetry, counts only' : 'The assistant is not switched on yet';
      document.querySelector('.ak-tel').classList.toggle('is-live', !!s.enabled);
    }).catch(function () { $('ak-status').textContent = 'Agent telemetry is offline right now.'; });
  }
  stats();
})();
