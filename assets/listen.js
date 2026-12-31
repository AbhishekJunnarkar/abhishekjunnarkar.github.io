/* Listen: read a story or Field Manual note aloud with the Web Speech API.
   - Chunks the page per paragraph, then per sentence (short utterances avoid
     Chrome's cut-off on long ones); a keep-alive nudges Chrome's online voices.
   - Highlights the paragraph being read and scrolls it into view if needed.
   - Pause is implemented as cancel + resume-from-paragraph, which works on
     every browser (native pause is unreliable on Android and some voices).
   - Hidden when speech synthesis or English voices are unavailable.
   - Several players can share a page (e.g. About and CV on the home page).
     data-read="<selector>" reads that element instead of the story article;
     data-fresh re-reads the content on every start (for dialogs whose text
     changes); class ls-static keeps the player in place instead of docking.
     Starting one player stops the others. */
(function () {
  var synth = window.speechSynthesis;
  if (!synth || typeof window.SpeechSynthesisUtterance !== 'function') return;
  [].forEach.call(document.querySelectorAll('.ls'), init);

function init(box) {

  var play = box.querySelector('.ls-play'), stop = box.querySelector('.ls-stop'), label = box.querySelector('.ls-label');
  var bar = box.querySelector('.ls-bar'), fill = bar.querySelector('u'), time = box.querySelector('.ls-time');
  var rateSel = box.querySelector('.ls-rate'), voiceSel = box.querySelector('.ls-voice');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var store = { get: function (k) { try { return localStorage.getItem('listen.' + k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem('listen.' + k, v); } catch (e) {} } };

  // ── Collect what to read ──
  var SKIP = 'form, .about-links, .cv-meta, .ls-skip, figure, pre, code, table, svg, nav, .sk-fig, .vs, .ls, .st-tags, .st-meta, .fm-toc, .fm-crumbs, .sd-toc, script, style, [aria-hidden="true"]';
  function visible(el) { return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length); }
  var custom = box.getAttribute('data-read');
  function collect() {
    var art = document.querySelector(custom || '.st-article'); if (!art) return [];
    var parts = custom
      ? art.querySelectorAll('h2, h3, h4, h5, p, li, summary, dt, dd, blockquote')
      : art.querySelectorAll('.st-head h1, .st-head .st-sub, .st-arc .st-beat, .st-curious li, .st-prose p, .st-prose h2, .st-prose h3, .st-prose h4, .st-prose li, .st-prose summary, .st-prose blockquote, .st-climax h2, .st-climax p');
    var out = [];
    [].forEach.call(parts, function (el) {
      if (el.closest(SKIP) || !visible(el)) return;
      for (var i = 0; i < out.length; i++) if (out[i].el.contains(el)) return; // already read via an ancestor
      var asked = el.matches('.st-hq') && el.querySelector('summary'); // read the question, not its hidden answer
      var text = ((asked || el).textContent || '').replace(/\s+/g, ' ').trim();
      if (text.length < 2) return;
      if (/^H[1-4]$/.test(el.tagName) || el.tagName === 'SUMMARY') text = text.replace(/[.:;]?$/, '.');
      out.push({ el: el, text: text });
    });
    return out;
  }
  function sentences(text) {
    var bits = text.match(/[^.!?…]+(?:[.!?…]+["'”’)]*|$)/g) || [text], out = [], cur = '';
    // Keep the original spacing so abbreviations like "J.P." stay intact.
    bits.forEach(function (b) {
      if (!b.trim()) return;
      if ((cur + b).length > 220 && cur.trim()) { out.push(cur.trim()); cur = b; } else cur += b;
    });
    if (cur.trim()) out.push(cur.trim());
    // Split any single run-on sentence at commas so no utterance is very long.
    return out.reduce(function (acc, s) {
      if (s.length <= 260) { acc.push(s); return acc; }
      var piece = ''; s.split(/(?<=,|;|:)\s+/).forEach(function (w) { if ((piece + ' ' + w).length > 220 && piece) { acc.push(piece); piece = w; } else piece = piece ? piece + ' ' + w : w; });
      if (piece) acc.push(piece); return acc;
    }, []);
  }

  var paras = [], total = 0, before = [];
  function prepare() {
    paras = collect(); total = 0; before = [];
    paras.forEach(function (p) { before.push(total); p.chunks = sentences(p.text); total += p.text.length; });
  }

  // ── Voices ──
  var voices = [];
  function score(v) {
    var n = v.name.toLowerCase(), s = 0;
    if (/^en[-_]gb/i.test(v.lang)) s += 40; else if (/^en[-_](ie|au|nz|in)/i.test(v.lang)) s += 15; else if (/^en/i.test(v.lang)) s += 10;
    if (/natural|neural|premium|enhanced|online/.test(n)) s += 25;
    if (/google uk|serena|daniel|kate|libby|sonia|ryan|maisie|thomas|arthur|martha/.test(n)) s += 10;
    if (/compact|espeak|robot/.test(n)) s -= 30;
    return s;
  }
  function loadVoices() {
    voices = synth.getVoices().filter(function (v) { return /^en/i.test(v.lang); }).sort(function (a, b) { return score(b) - score(a) || a.name.localeCompare(b.name); });
    if (!voices.length) return false;
    var saved = store.get('voice');
    voiceSel.innerHTML = voices.map(function (v, i) { return '<option value="' + i + '" title="' + v.lang.replace('_', '-') + '">' + v.name.replace(/\s*\(.*\)$/, '').replace(/^(Microsoft|Google)\s+/, '') + '</option>'; }).join('');
    var idx = 0; voices.forEach(function (v, i) { if (v.name === saved) idx = i; });
    voiceSel.value = String(idx);
    box.hidden = false;
    return true;
  }
  if (!loadVoices()) {
    if ('onvoiceschanged' in synth) synth.addEventListener('voiceschanged', loadVoices);
    setTimeout(loadVoices, 700); setTimeout(loadVoices, 2000);
  }
  var savedRate = store.get('rate'); if (savedRate && rateSel.querySelector('option[value="' + savedRate + '"]')) rateSel.value = savedRate;

  // ── Playback ──
  var state = 'idle', pi = 0, ci = 0, gen = 0, keepAlive = null, current = null;
  function voice() { return voices[+voiceSel.value] || null; }
  function rate() { return parseFloat(rateSel.value) || 1; }

  function highlight(el) {
    if (current === el) return;
    if (current) current.classList.remove('ls-now');
    current = el;
    if (!el) return;
    el.classList.add('ls-now');
    var r = el.getBoundingClientRect(), h = window.innerHeight || 800;
    if (r.top < 70 || r.bottom > h - 90) el.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
  }
  function progress() {
    if (!total) return;
    var p = paras[pi], done = (before[pi] || 0);
    if (p && p.chunks.length) done += p.text.length * (ci / p.chunks.length);
    var pct = Math.min(100, Math.round(100 * done / total));
    fill.style.width = pct + '%'; bar.setAttribute('aria-valuenow', pct);
    var mins = Math.max(0, (total - done) / (14.5 * rate()) / 60);
    time.textContent = state === 'idle' && !done ? '≈ ' + Math.max(1, Math.round(total / 14.5 / 60)) + ' min' : (mins < 1 ? '<1 min left' : Math.round(mins) + ' min left');
  }
  function setUi() {
    box.classList.toggle('is-on', state !== 'idle');
    if (!box.classList.contains('ls-static')) document.body.classList.toggle('ls-playing', state !== 'idle');
    box.classList.toggle('is-playing', state === 'playing');
    play.setAttribute('aria-pressed', state === 'playing' ? 'true' : 'false');
    label.textContent = state === 'playing' ? 'Pause' : state === 'paused' ? 'Resume' : 'Listen';
    stop.hidden = state === 'idle';
  }
  function next() {
    var my = gen;
    if (pi >= paras.length) { finish(); return; }
    var p = paras[pi];
    if (ci >= p.chunks.length) { pi++; ci = 0; next(); return; }
    highlight(p.el); progress();
    var u = new SpeechSynthesisUtterance(p.chunks[ci]);
    var v = voice(); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-GB';
    u.rate = rate();
    u.onend = function () { if (my !== gen || state !== 'playing') return; ci++; next(); };
    u.onerror = function (e) { if (my !== gen) return; if (e && (e.error === 'interrupted' || e.error === 'canceled')) return; ci++; next(); };
    synth.speak(u);
  }
  function start() {
    if (custom) [].forEach.call(document.querySelectorAll(custom + ', ' + custom + ' details'), function (d) { if (d.tagName === 'DETAILS' && d.hasAttribute('data-ls-open')) d.open = true; });
    if (!paras.length || (box.hasAttribute('data-fresh') && state === 'idle')) prepare();
    if (!paras.length) return;
    document.dispatchEvent(new CustomEvent('ls:start', { detail: box }));
    gen++; synth.cancel(); state = 'playing'; setUi();
    clearInterval(keepAlive);
    var v = voice();
    if (v && !v.localService && /chrome/i.test(navigator.userAgent)) keepAlive = setInterval(function () { if (synth.speaking && state === 'playing') { synth.pause(); synth.resume(); } }, 10000);
    next();
  }
  function pause() { gen++; state = 'paused'; synth.cancel(); clearInterval(keepAlive); setUi(); progress(); }
  function finish() { gen++; state = 'idle'; synth.cancel(); clearInterval(keepAlive); highlight(null); pi = 0; ci = 0; setUi(); progress(); }

  play.addEventListener('click', function () { if (state === 'playing') pause(); else start(); });
  stop.addEventListener('click', finish);
  rateSel.addEventListener('change', function () { store.set('rate', rateSel.value); if (state === 'playing') start(); else progress(); });
  voiceSel.addEventListener('change', function () { var v = voice(); if (v) store.set('voice', v.name); if (state === 'playing') start(); });
  function seek(frac) {
    if (!paras.length) prepare();
    var target = frac * total, i = 0;
    while (i < paras.length - 1 && before[i + 1] <= target) i++;
    pi = i; ci = 0;
    if (state === 'playing') start(); else { if (state === 'idle') state = 'paused'; setUi(); highlight(paras[pi] && paras[pi].el); progress(); }
  }
  bar.addEventListener('click', function (e) { var r = bar.getBoundingClientRect(); seek(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width))); });
  bar.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault(); if (!paras.length) prepare();
    pi = Math.max(0, Math.min(paras.length - 1, pi + (e.key === 'ArrowRight' ? 1 : -1))); ci = 0;
    if (state === 'playing') start(); else { if (state === 'idle') state = 'paused'; setUi(); highlight(paras[pi].el); progress(); }
  });
  // Click a paragraph while listening to jump there.
  document.addEventListener('click', function (e) {
    if (state === 'idle' || e.target.closest('a, button, select, .ls')) return;
    for (var i = 0; i < paras.length; i++) if (paras[i].el.contains(e.target)) { pi = i; ci = 0; if (state === 'playing') start(); else { highlight(paras[i].el); progress(); } return; }
  });
  window.addEventListener('pagehide', function () { synth.cancel(); });
  // Only one player speaks at a time.
  document.addEventListener('ls:start', function (e) { if (e.detail !== box && state !== 'idle') { gen++; state = 'idle'; clearInterval(keepAlive); highlight(null); pi = 0; ci = 0; setUi(); progress(); } });
  // A player inside a dialog stops when the dialog closes.
  var dlg = box.closest('dialog'); if (dlg) dlg.addEventListener('close', function () { if (state !== 'idle') finish(); });

  prepare(); progress(); setUi();
}
})();
