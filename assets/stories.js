// Stories: filter by series, tag and search text. State lives in the URL (?series=&tag=&q=).
(function () {
  var list = document.getElementById('st-list');
  if (!list) return;
  var cards = Array.prototype.slice.call(list.querySelectorAll('.st-card'));
  var q = document.getElementById('st-q');
  var count = document.getElementById('st-count');
  var params = new URLSearchParams(location.search);
  var state = { series: params.get('series') || '', tag: params.get('tag') || '', q: params.get('q') || '' };
  if (q) q.value = state.q;

  function apply() {
    var shown = 0, text = state.q.trim().toLowerCase();
    cards.forEach(function (c) {
      var ok = (!state.series || c.dataset.series === state.series) &&
               (!state.tag || c.dataset.tags.split('|').indexOf(state.tag) > -1) &&
               (!text || c.dataset.text.indexOf(text) > -1);
      c.hidden = !ok;
      if (ok) shown++;
    });
    document.querySelectorAll('[data-filter-series]').forEach(function (b) {
      b.classList.toggle('is-on', b.dataset.filterSeries === state.series);
      b.setAttribute('aria-pressed', b.dataset.filterSeries === state.series);
    });
    document.querySelectorAll('[data-filter-tag]').forEach(function (b) {
      b.classList.toggle('is-on', b.dataset.filterTag === state.tag);
      b.setAttribute('aria-pressed', b.dataset.filterTag === state.tag);
    });
    var filtered = state.series || state.tag || text;
    count.textContent = filtered ? shown + ' of ' + cards.length + ' stories' : '';
    var p = new URLSearchParams();
    if (state.series) p.set('series', state.series);
    if (state.tag) p.set('tag', state.tag);
    if (state.q) p.set('q', state.q);
    var s = p.toString();
    history.replaceState(null, '', location.pathname + (s ? '?' + s : ''));
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-filter-series],[data-filter-tag]');
    if (!b) return;
    if (b.hasAttribute('data-filter-series')) state.series = b.dataset.filterSeries;
    else state.tag = state.tag === b.dataset.filterTag ? '' : b.dataset.filterTag;
    apply();
  });
  if (q) q.addEventListener('input', function () { state.q = q.value; apply(); });
  apply();
})();
