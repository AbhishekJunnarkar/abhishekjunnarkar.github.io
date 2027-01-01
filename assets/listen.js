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
     Starting one player stops the others.
   - data-rec / data-cues / data-secs: the page has a recording with timings
     (tools/make_audio.py). It becomes the first voice in the list, and the
     sentence being spoken is highlighted. If the page's text no longer fits
     the timings, the browser's voice is used as before. */
(function () {
  var speech = window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function';
  var synth = speech ? window.speechSynthesis : { cancel: function () {}, getVoices: function () { return []; } };
  [].forEach.call(document.querySelectorAll('.ls'), init);

function init(box) {
  if (!speech && !box.hasAttribute('data-rec')) return;

  var play = box.querySelector('.ls-play'), stop = box.querySelector('.ls-stop'), label = box.querySelector('.ls-label');
  var bar = box.querySelector('.ls-bar'), fill = bar.querySelector('u'), time = box.querySelector('.ls-time');
  var rateSel = box.querySelector('.ls-rate'), voiceSel = box.querySelector('.ls-voice');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var store = { get: function (k) { try { return localStorage.getItem('listen.' + k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem('listen.' + k, v); } catch (e) {} } };

  // ── Collect what to read ──
  var SKIP = 'form, .about-links, .cv-meta, .ls-skip, figure, pre, code, table, svg, nav, .sk-fig, .vs, .ls, .st-tags, .st-meta, .fm-toc, .fm-crumbs, .sd-toc, script, style, [aria-hidden="true"]';
  function visible(el) { return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length); }
  var custom = box.getAttribute('data-read');
  // whole: also what is folded away, exactly as tools/make_audio.py reads it.
  function collect(whole) {
    var art = document.querySelector(custom || '.st-article'); if (!art) return [];
    var parts = custom
      ? art.querySelectorAll('h2, h3, h4, h5, p, li, summary, dt, dd, blockquote')
      : art.querySelectorAll('.st-head h1, .st-head .st-sub, .st-arc .st-beat, .st-curious li, .st-prose p, .st-prose h2, .st-prose h3, .st-prose h4, .st-prose li, .st-prose summary, .st-prose blockquote, .st-climax h2, .st-climax p');
    var out = [];
    [].forEach.call(parts, function (el) {
      if (el.closest(SKIP) || (!whole && !visible(el))) return;
      for (var i = 0; i < out.length; i++) if (out[i].el.contains(el)) return; // already read via an ancestor
      var asked = el.matches('.st-hq') && el.querySelector('summary'); // read the question, not its hidden answer
      var text = ((asked || el).textContent || '').replace(/figures shown as \*{3}/i, 'Some figures').replace(/\*{3}\s?%/g, 'an undisclosed percentage').replace(/\*{3}/g, 'an undisclosed number of').replace(/\s+/g, ' ').trim(); // *** = a figure left out on purpose
      if (text.length < 2 || (whole && (/friend link/i.test(text) || !/[\p{L}\p{N}]/u.test(text)))) return;
      if (whole) { out.push({ el: asked || el, text: text }); return; }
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

  var cues = null, recParas = [], audio = null, secs = 0, startAt = 0;
  var paras = [], total = 0, before = [];
  function prepare() {
    if (useRec()) return;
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
    if (!voices.length && !cues) return false;
    var saved = store.get('voice');
    voiceSel.innerHTML = (cues ? '<option value="rec">Recorded voice</option>' : '') + voices.map(function (v, i) { return '<option value="' + i + '" title="' + v.lang.replace('_', '-') + '">' + v.name.replace(/\s*\(.*\)$/, '').replace(/^(Microsoft|Google)\s+/, '') + '</option>'; }).join('');
    var idx = cues ? 'rec' : 0; voices.forEach(function (v, i) { if (v.name === saved && !(cues && store.get('recorded') !== 'no')) idx = i; });
    voiceSel.value = String(idx);
    box.hidden = false;
    return true;
  }
  if (!loadVoices() && speech) {
    if ('onvoiceschanged' in synth) synth.addEventListener('voiceschanged', loadVoices);
    setTimeout(loadVoices, 700); setTimeout(loadVoices, 2000);
  }
  var savedRate = store.get('rate'); if (savedRate && rateSel.querySelector('option[value="' + savedRate + '"]')) rateSel.value = savedRate;

  // ── The recording, if the page has one ──
  // cues: one entry per sentence, { t: start in seconds, p: paragraph, from, to: characters }.
  function useRec() { return !!cues && voiceSel.value === 'rec'; }
  function loadRecording() {
    fetch(box.getAttribute('data-cues')).then(function (r) { return r.ok ? r.json() : null; }).then(function (list) {
      if (!list || state !== 'idle') return;
      var own = collect(true);
      if (own.length !== list.length) return;
      var flat = [];
      for (var i = 0; i < list.length; i++) {
        if (own[i].text.length !== list[i][list[i].length - 1][1]) return; // text was edited since
        for (var j = 0; j < list[i].length; j++) flat.push({ t: list[i][j][0], p: i, from: j ? list[i][j - 1][1] : 0, to: list[i][j][1] });
      }
      cues = flat; recParas = own; secs = +box.getAttribute('data-secs');
      audio = new Audio(); audio.preload = 'none'; audio.src = box.getAttribute('data-rec');
      audio.addEventListener('loadedmetadata', function () { if (startAt) { audio.currentTime = startAt; startAt = 0; } });
      audio.addEventListener('timeupdate', function () { if (state === 'playing' && useRec()) { follow(); progress(); } });
      audio.addEventListener('ended', finish);
      // Paused from outside: the lock screen, headphones, or a phone call.
      audio.addEventListener('pause', function () { if (state === 'playing' && useRec() && !audio.ended) { state = 'paused'; setUi(); progress(); } });
      audio.addEventListener('play', function () { if (state === 'paused' && useRec()) { state = 'playing'; setUi(); } });
      if ('mediaSession' in navigator && window.MediaMetadata) audio.addEventListener('playing', function () {
        navigator.mediaSession.metadata = new MediaMetadata({ title: box.getAttribute('data-title') || own[0].text, artist: 'Abhishek Junnarkar', artwork: [{ src: '/images/profile.png' }] });
      });
      loadVoices();
      var from = /^#listen=(\d+)$/.exec(location.hash); // handed over by the catalogue's player
      if (from && +from[1] < secs) { goTo(+from[1]); state = 'paused'; setUi(); follow(); }
      progress();
    }).catch(function () {});
  }
  function now() { return startAt || audio.currentTime; }
  function goTo(s) { if (audio.readyState) audio.currentTime = s; else startAt = s; following = true; }
  function cueAt(s) { var i = 0; while (i < cues.length - 1 && cues[i + 1].t <= s + 0.05) i++; return cues[i]; }
  // The page text with its spaces tidied is what the timings count, so walk it the same way.
  function rangeOf(el, from, to) {
    var walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), range = document.createRange(), n = 0, gap = true, begun = false, node;
    while ((node = walk.nextNode())) for (var i = 0; i < node.data.length; i++) {
      var space = /\s/.test(node.data[i]);
      if (space && gap) continue;
      if (!begun && !space && n >= from) { range.setStart(node, i); begun = true; }
      n++; gap = space;
      if (begun) range.setEnd(node, i + 1);
      if (n >= to) return begun ? range : null;
    }
    return begun ? range : null;
  }
  var canMark = window.CSS && CSS.highlights && window.Highlight, said = null, following = true;
  function follow() {
    var cue = cueAt(now());
    if (cue === said) return;
    said = cue;
    var el = recParas[cue.p].el, fold = el.tagName !== 'SUMMARY' && el.closest('details');
    if (fold) fold.open = true;
    if (current !== el) { if (current) current.classList.remove('ls-now'); el.classList.add('ls-now'); current = el; }
    var range = rangeOf(el, cue.from, cue.to);
    if (canMark && range) CSS.highlights.set('ls-say', new Highlight(range));
    var r = (range || el).getBoundingClientRect(), h = window.innerHeight || 800, seen = r.top >= 70 && r.bottom <= h - 100;
    if (dlg) { var d = dlg.getBoundingClientRect(); seen = r.top >= d.top + 170 && r.bottom <= d.bottom - 20; } // a dialog scrolls itself, not the page
    if (seen) following = true;
    else if (following && dlg) dlg.scrollBy({ top: r.top - d.top - 180, behavior: reduce ? 'auto' : 'smooth' });
    else if (following) window.scrollTo({ top: window.scrollY + r.top - h * 0.35, behavior: reduce ? 'auto' : 'smooth' });
  }
  function unmark() { said = null; if (canMark) CSS.highlights.delete('ls-say'); }
  // Someone who scrolls away, say to study the code, isn't pulled back.
  ['wheel', 'touchmove'].forEach(function (e) { window.addEventListener(e, function () { following = false; }, { passive: true }); });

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
    if (useRec()) {
      var at = now(), part = Math.min(100, Math.round(100 * at / secs)), left = Math.max(0, secs - at) / rate() / 60;
      fill.style.width = part + '%'; bar.setAttribute('aria-valuenow', part);
      time.textContent = state === 'idle' ? Math.max(1, Math.round(secs / 60)) + ' min' : (left < 1 ? '<1 min left' : Math.round(left) + ' min left');
      return;
    }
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
    if (useRec()) {
      document.dispatchEvent(new CustomEvent('ls:start', { detail: box }));
      state = 'playing'; following = true; said = null; setUi(); follow();
      audio.playbackRate = audio.defaultPlaybackRate = rate();
      audio.play().catch(function () { if (state === 'playing') { state = 'paused'; setUi(); } });
      return;
    }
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
  function pause() {
    if (useRec()) { state = 'paused'; audio.pause(); setUi(); progress(); return; }
    gen++; state = 'paused'; synth.cancel(); clearInterval(keepAlive); setUi(); progress(); }
  function finish() {
    if (audio) { state = 'idle'; audio.pause(); startAt = 0; if (audio.readyState) audio.currentTime = 0; unmark(); }
    gen++; state = 'idle'; synth.cancel(); clearInterval(keepAlive); highlight(null); pi = 0; ci = 0; setUi(); progress(); }

  play.addEventListener('click', function () { if (state === 'playing') pause(); else start(); });
  stop.addEventListener('click', finish);
  rateSel.addEventListener('change', function () { store.set('rate', rateSel.value); if (useRec()) { audio.playbackRate = audio.defaultPlaybackRate = rate(); progress(); return; } if (state === 'playing') start(); else progress(); });
  var lastChoice = null;
  voiceSel.addEventListener('focus', function () { lastChoice = voiceSel.value; });
  voiceSel.addEventListener('change', function () {
    var v = voice(), was = state;
    if (v) store.set('voice', v.name);
    if (cues) {
      store.set('recorded', useRec() ? 'yes' : 'no');
      if (useRec() || lastChoice === 'rec' || !paras.length) { finish(); prepare(); progress(); } // the two count positions differently
      lastChoice = voiceSel.value;
    }
    if (was === 'playing') start();
  });
  function seek(frac) {
    if (useRec()) { jump(frac * secs); return; }
    if (!paras.length) prepare();
    var target = frac * total, i = 0;
    while (i < paras.length - 1 && before[i + 1] <= target) i++;
    pi = i; ci = 0;
    if (state === 'playing') start(); else { if (state === 'idle') state = 'paused'; setUi(); highlight(paras[pi] && paras[pi].el); progress(); }
  }
  function jump(s) { goTo(Math.max(0, Math.min(secs - 1, s))); if (state === 'idle') { state = 'paused'; setUi(); } said = null; follow(); progress(); }
  bar.addEventListener('click', function (e) { var r = bar.getBoundingClientRect(); seek(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width))); });
  bar.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    if (useRec()) { jump(now() + (e.key === 'ArrowRight' ? 10 : -10)); return; }
    if (!paras.length) prepare();
    pi = Math.max(0, Math.min(paras.length - 1, pi + (e.key === 'ArrowRight' ? 1 : -1))); ci = 0;
    if (state === 'playing') start(); else { if (state === 'idle') state = 'paused'; setUi(); highlight(paras[pi].el); progress(); }
  });
  // Click a paragraph while listening to jump there.
  document.addEventListener('click', function (e) {
    if (state === 'idle' || e.target.closest('a, button, select, .ls')) return;
    if (useRec()) {
      if (e.target.closest('summary') || String(window.getSelection())) return;
      for (var c = 0; c < cues.length; c++) if (recParas[cues[c].p].el.contains(e.target)) { jump(cues[c].t); return; }
      return;
    }
    for (var i = 0; i < paras.length; i++) if (paras[i].el.contains(e.target)) { pi = i; ci = 0; if (state === 'playing') start(); else { highlight(paras[i].el); progress(); } return; }
  });
  window.addEventListener('pagehide', function () { synth.cancel(); });
  // Only one player speaks at a time.
  document.addEventListener('ls:start', function (e) { if (e.detail !== box && state !== 'idle') { if (useRec()) { finish(); return; } gen++; state = 'idle'; clearInterval(keepAlive); highlight(null); pi = 0; ci = 0; setUi(); progress(); } });
  // A player inside a dialog stops when the dialog closes.
  var dlg = box.closest('dialog'); if (dlg) dlg.addEventListener('close', function () { if (state !== 'idle') finish(); });

  prepare(); progress(); setUi();
  if (box.hasAttribute('data-rec') && window.fetch) loadRecording();
}
})();
