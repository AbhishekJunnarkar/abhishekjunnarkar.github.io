/* Arnova Startup Studio (/startup/). Search, cluster and status filters, the
   idea detail dialog (deep-linkable as /startup/#<id>) and the interest form,
   which posts to the Worker (worker/src/startup.js). */
(function () {
  var cfg = window.STARTUPS || {};
  var API = (cfg.api || '').replace(/\/+$/, '');
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var byId = {}; (cfg.ideas || []).forEach(function (i) { byId[i.id] = i; });
  var name = function (list, id) { for (var k = 0; k < (list || []).length; k++) if (list[k].id === id) return list[k].name; return id; };
  var counts = {};
  var form = $('#su-form'), msg = $('#su-msg'), go = $('#su-go');

  // ── filters ──
  var cards = $$('.su-card'), q = $('#su-q'), st = $('#su-status'), cl = '';
  cards.forEach(function (c) { c._text = c.textContent.toLowerCase(); });
  function filter() {
    var words = q.value.toLowerCase().split(/\s+/).filter(Boolean), s = st.value, shown = 0;
    cards.forEach(function (c) {
      var ok = (!cl || c.dataset.cl === cl) && (!s || c.dataset.status === s) && words.every(function (w) { return c._text.indexOf(w) > -1; });
      c.hidden = !ok; if (ok) shown++;
    });
    $('#su-count').textContent = shown === cards.length ? 'Showing all ' + shown + ' ideas' : 'Showing ' + shown + ' of ' + cards.length + ' ideas';
    $('#su-none').hidden = shown > 0;
  }
  q.addEventListener('input', filter);
  st.addEventListener('change', filter);
  $$('.su-chips button').forEach(function (b) {
    b.addEventListener('click', function () {
      cl = b.dataset.cl;
      $$('.su-chips button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      filter();
    });
  });
  filter();

  // ── detail dialog ──
  var dlg = $('#su-dlg'), current = null, lastFocus = null;
  function text(id, v) { $(id).textContent = v || ''; }
  function open(id) {
    var i = byId[id]; if (!i) return;
    current = i;
    text('#su-d-cl', name(cfg.clusters, i.cluster));
    var s = $('#su-d-st'); s.textContent = name(cfg.statuses, i.status); s.className = 'su-st su-s-' + i.status;
    text('#su-d-name', i.name); text('#su-d-pitch', i.pitch);
    text('#su-d-problem', i.problem); text('#su-d-payers', i.who_pays);
    text('#su-d-price', 'Price idea: ' + i.price);
    var band = (cfg.ranges || {})[i.proof && i.proof.range];
    text('#su-d-proof', i.pattern + (band ? ' Top public examples earn ' + band + '.' : ''));
    text('#su-d-proofcat', i.proof ? i.proof.category : '');
    text('#su-d-twist', i.india_twist); text('#su-d-moat', i.moat);
    var pl = $('#su-d-plan'); pl.hidden = !i.plan; if (i.plan) $('a', pl).href = i.plan;
    var ol = $('#su-d-mvp'); ol.textContent = '';
    (i.mvp || []).forEach(function (m) { var li = document.createElement('li'); li.textContent = m; ol.appendChild(li); });
    var sk = $('#su-d-stack'); sk.href = '/stack/#' + (i.stack || 'app');
    var label = { app: 'application stack', frontend: 'front-end stack', database: 'database', model: 'AI model' }[i.stack];
    sk.textContent = label ? 'choose the ' + label + ' in the stack chooser' : 'open the stack chooser';
    resetForm();
    lastFocus = document.activeElement;
    if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); }
    dlg.scrollTop = 0; $('.su-dlg-in').scrollTop = 0;
    if (location.hash.slice(1) !== id) history.replaceState(null, '', '#' + id);
  }
  function close() {
    if (dlg.open) { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
  }
  dlg.addEventListener('close', function () {
    current = null;
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  });
  $('#su-x').addEventListener('click', close);
  dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (byId[id]) { e.preventDefault(); open(id); }
  });
  function fromHash() { var id = decodeURIComponent(location.hash.slice(1)); if (byId[id]) open(id); }
  window.addEventListener('hashchange', fromHash);
  fromHash();

  // ── interest counts ──
  function showCounts() {
    $$('[data-int]').forEach(function (el) {
      var n = counts[el.dataset.int] || 0;
      el.textContent = n ? n + (n === 1 ? ' person interested' : ' people interested') : '';
    });
  }

  // ── interest form ──
  function say(t, kind) { msg.textContent = t; msg.className = 'bk-msg' + (kind ? ' is-' + kind : ''); }
  function resetForm() { say(''); go.disabled = !API; go.textContent = 'Register interest'; if (!API) say('The interest form isn\'t switched on yet. Message me on LinkedIn instead.', 'warn'); }
  if (!API || !window.fetch) { resetForm(); return; }
  fetch(API + '/startup/stats').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    if (d && d.counts) { counts = d.counts; showCounts(); }
  }).catch(function () {});

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!current) return;
    if (!form.checkValidity()) { form.reportValidity(); return; }
    var f = form.elements;
    go.disabled = true; say('Sending…');
    fetch(API + '/startup/interest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idea: current.id, role: f.role.value, name: f.name.value, email: f.email.value, phone: f.phone.value, note: f.note.value, website: f.website.value })
    }).then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); }).then(function (res) {
      go.disabled = false;
      if (!res.ok) { say(res.d.error || 'Something went wrong. Please try again.', 'err'); return; }
      if (typeof res.d.count === 'number') { counts[current.id] = res.d.count; showCounts(); }
      say((res.d.updated ? 'Updated. ' : 'Thank you. ') + 'I\'ll be in touch about ' + current.name + '.', 'ok');
      go.textContent = 'Update my interest';
    }).catch(function () {
      go.disabled = false;
      say('Couldn\'t reach the server. Please try again, or message me on LinkedIn.', 'err');
    });
  });
})();
