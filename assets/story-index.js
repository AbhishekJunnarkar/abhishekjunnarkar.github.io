/* Story index on /stories/: sort, filter, featured/all and group by topic.
   Rows are rendered by Jekyll, so the table works without this script. */
(function () {
  var table = document.getElementById('si-table');
  if (!table) return;
  var tbody = table.tBodies[0];
  var rows = Array.prototype.slice.call(tbody.querySelectorAll('tr[data-title]'));
  var topicOrder = Array.prototype.map.call(document.querySelectorAll('[data-si-topic]'), function (b) { return b.getAttribute('data-si-topic'); }).filter(Boolean);
  var st = { q: '', scope: 'featured', topic: '', group: false, sort: 'date', dir: -1 };
  var colours = {};
  document.querySelectorAll('.si-topic[data-si-topic]').forEach(function (b) { if (b.style.getPropertyValue('--c')) colours[b.getAttribute('data-si-topic')] = b.style.getPropertyValue('--c'); });

  function val(r, k) {
    if (k === 'mins') return +r.dataset.mins;
    if (k === 'topic') { var i = topicOrder.indexOf(r.dataset.topic); return i < 0 ? 99 : i; }
    return (r.dataset[k] || '').toLowerCase();
  }
  function cmp(a, b) {
    var x = val(a, st.sort), y = val(b, st.sort);
    if (x < y) return -st.dir; if (x > y) return st.dir;
    return a.dataset.date < b.dataset.date ? 1 : -1;
  }
  function matches(r, ignoreTopic) {
    if (st.scope === 'featured' && r.dataset.featured !== '1') return false;
    if (!ignoreTopic && st.topic && r.dataset.topic !== st.topic) return false;
    if (st.q) { var words = st.q.split(/\s+/); for (var i = 0; i < words.length; i++) if (r.dataset.text.indexOf(words[i]) < 0) return false; }
    return true;
  }
  function render() {
    tbody.querySelectorAll('.si-group').forEach(function (g) { g.remove(); });
    var shown = rows.filter(function (r) { return matches(r); }).sort(cmp);
    rows.forEach(function (r) { r.hidden = true; });
    var frag = document.createDocumentFragment();
    if (st.group) {
      var by = {};
      shown.forEach(function (r) { (by[r.dataset.topic] = by[r.dataset.topic] || []).push(r); });
      var names = Object.keys(by).sort(function (a, b) { var i = topicOrder.indexOf(a), j = topicOrder.indexOf(b); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j); });
      names.forEach(function (n) {
        var list = by[n], mins = list.reduce(function (a, r) { return a + +r.dataset.mins; }, 0);
        var g = document.createElement('tr'); g.className = 'si-group';
        var td = document.createElement('td'); td.colSpan = 7;
        td.innerHTML = '<span class="si-chip" style="--c:' + (colours[n] || '#8fa1c2') + '"><i></i></span><b></b><span class="si-muted"></span>';
        td.querySelector('b').textContent = n;
        td.querySelector('.si-muted').textContent = list.length + (list.length === 1 ? ' story' : ' stories') + ' · ' + mins + ' min of reading';
        g.appendChild(td); frag.appendChild(g);
        list.forEach(function (r) { r.hidden = false; frag.appendChild(r); });
      });
    } else {
      shown.forEach(function (r) { r.hidden = false; frag.appendChild(r); });
    }
    rows.forEach(function (r) { if (r.hidden) frag.appendChild(r); });
    tbody.appendChild(frag);

    var total = rows.filter(function (r) { return st.scope === 'all' || r.dataset.featured === '1'; }).length;
    document.getElementById('si-sum').textContent = shown.length + ' of ' + total + (st.scope === 'featured' ? ' featured stories' : ' stories') + (st.group ? ' · grouped by topic' : '');
    document.getElementById('si-empty').hidden = shown.length > 0;
    document.querySelectorAll('[data-si-count]').forEach(function (s) {
      var n = s.getAttribute('data-si-count');
      var c = rows.filter(function (r) { return r.dataset.topic === n && matches(r, true); }).length;
      s.textContent = c; s.parentNode.classList.toggle('is-zero', c === 0);
    });
    table.querySelectorAll('[data-si-sort]').forEach(function (b) {
      if (b.getAttribute('data-si-sort') === st.sort) b.setAttribute('aria-sort', st.dir > 0 ? 'ascending' : 'descending'); else b.removeAttribute('aria-sort');
    });
  }

  table.querySelectorAll('[data-si-sort]').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-si-sort');
      if (st.sort === k) st.dir = -st.dir; else { st.sort = k; st.dir = (k === 'date' || k === 'mins') ? -1 : 1; }
      render();
    });
  });
  document.querySelectorAll('[data-si-scope]').forEach(function (b) {
    b.addEventListener('click', function () {
      st.scope = b.getAttribute('data-si-scope');
      document.querySelectorAll('[data-si-scope]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      render();
    });
  });
  document.querySelectorAll('[data-si-topic]').forEach(function (b) {
    b.addEventListener('click', function () {
      st.topic = b.getAttribute('data-si-topic');
      document.querySelectorAll('[data-si-topic]').forEach(function (x) { x.classList.toggle('is-on', x === b); });
      if (st.topic && st.scope === 'featured' && !rows.some(function (r) { return r.dataset.topic === st.topic && r.dataset.featured === '1'; })) document.querySelector('[data-si-scope="all"]').click();
      else render();
    });
  });
  var q = document.getElementById('si-q'), t;
  q.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { st.q = q.value.trim().toLowerCase(); render(); }, 80); });
  document.getElementById('si-group').addEventListener('change', function (e) { st.group = e.target.checked; render(); });
  document.getElementById('si-reset').addEventListener('click', function () {
    q.value = ''; st.q = ''; st.topic = '';
    document.querySelectorAll('[data-si-topic]').forEach(function (x) { x.classList.toggle('is-on', !x.getAttribute('data-si-topic')); });
    document.querySelector('[data-si-scope="all"]').click();
  });
  render();
})();
