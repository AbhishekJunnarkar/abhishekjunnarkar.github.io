/* Cohort book pre-order (/books/). Quantities, bundle maths, live progress
   and the reserve-now form, which posts to the Worker (worker/src/books.js). */
(function () {
  var cfg = window.BOOKS || {};
  var API = (cfg.api || '').replace(/\/+$/, '');
  var cur = cfg.currency || '₹';
  var target = cfg.target || 25;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var money = function (n) { return cur + Number(n).toLocaleString('en-IN'); };

  var cards = $$('.bk-card').map(function (el) {
    var num = function (v) { var n = parseFloat(v); return isFinite(n) && n > 0 ? n : null; };
    return { el: el, id: el.dataset.id, title: $('h3', el).textContent, mrp: num(el.dataset.mrp), bulk: num(el.dataset.bulk), qty: 0 };
  });
  var priced = cards.every(function (c) { return c.mrp && c.bulk; });

  function setQty(c, n) {
    c.qty = Math.max(0, Math.min(10, n));
    $('[data-qty="' + c.id + '"]').textContent = c.qty;
    c.el.classList.toggle('is-picked', c.qty > 0);
    summary();
  }
  cards.forEach(function (c) {
    $$('[data-step]', c.el).forEach(function (b) {
      b.addEventListener('click', function () { setQty(c, c.qty + Number(b.dataset.step)); });
    });
  });
  $('#bk-add-all').addEventListener('click', function () {
    cards.forEach(function (c) { if (!c.qty) setQty(c, 1); });
    $('#bk-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  $$('[data-money]').forEach(function (el) { el.textContent = money(el.dataset.money); });
  var marketTotal = cards.every(function (c) { return c.mrp; }) ? cards.reduce(function (a, c) { return a + c.mrp; }, 0) : null;
  if (marketTotal && !priced) {
    $('#bk-bundle-price').textContent = 'Market price for all three is about ' + money(marketTotal) + '. The group discount is being negotiated and the final price is shared once all orders are in.';
  }

  if (priced) {
    var mrp = cards.reduce(function (a, c) { return a + c.mrp; }, 0);
    var bulk = cards.reduce(function (a, c) { return a + c.bulk; }, 0);
    $('#bk-bundle-price').innerHTML = '<s>' + money(mrp) + '</s> <b>' + money(bulk) + '</b> · you save ' + money(mrp - bulk);
  }

  function summary() {
    var picked = cards.filter(function (c) { return c.qty; });
    var copies = picked.reduce(function (a, c) { return a + c.qty; }, 0);
    var el = $('#bk-summary');
    if (!copies) { el.textContent = 'No books added yet.'; return; }
    var text = picked.map(function (c) { return c.qty + ' × ' + c.title; }).join(', ');
    if (priced) text += ' · ' + money(picked.reduce(function (a, c) { return a + c.qty * c.bulk; }, 0)) + ' at the group rate';
    else text += ' · group price shared once all orders are in';
    el.textContent = text;
  }

  // Delivery: show the city box only for shipping.
  var city = $('.bk-city');
  $$('input[name="delivery"]').forEach(function (r) {
    r.addEventListener('change', function () { city.hidden = r.value !== 'ship' || !r.checked; if (!city.hidden) $('input', city).focus(); });
  });

  function showProgress(p) {
    if (!p) return;
    var n = p.bookings || 0;
    $('#bk-count').textContent = n;
    $('#bk-fill').style.width = Math.min(100, (n / target) * 100) + '%';
    $('.bk-bar').setAttribute('aria-valuenow', n);
    $('#bk-copies').textContent = p.total_copies ? '· ' + p.total_copies + ' copies reserved' : '';
    showList(p.list);
  }

  // Who has booked: first name + last initial and books only (from the Worker).
  function showList(list) {
    if (!Array.isArray(list)) return;
    var ol = $('#bk-list');
    $('#bk-list-n').textContent = list.length ? '(' + list.length + ')' : '';
    if (!list.length) return;
    var titles = cfg.titles || {};
    ol.textContent = '';
    list.forEach(function (r) {
      var li = document.createElement('li');
      var b = document.createElement('b');
      b.textContent = r.name;
      var span = document.createElement('span');
      span.textContent = Object.keys(r.items || {}).map(function (id) {
        var n = r.items[id];
        return (n > 1 ? n + ' × ' : '') + (titles[id] || id);
      }).join(', ');
      li.appendChild(b); li.appendChild(span);
      ol.appendChild(li);
    });
  }

  var closed = cfg.closesOn && new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10) > cfg.closesOn;
  var form = $('#bk-form'), msg = $('#bk-msg'), go = $('#bk-go');
  function say(text, kind) { msg.textContent = text; msg.className = 'bk-msg' + (kind ? ' is-' + kind : ''); }

  if (!API || !window.fetch) {
    go.disabled = true;
    say('Online booking isn\'t switched on yet. Message me on the cohort WhatsApp group to reserve.', 'warn');
    return;
  }
  fetch(API + '/books/stats').then(function (r) { return r.ok ? r.json() : null; }).then(function (p) {
    showProgress(p);
    if (p && p.closed) closed = true;
    if (closed) { go.disabled = true; say('Bookings for this order have closed.', 'warn'); }
  }).catch(function () {});

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (closed) return;
    var f = form.elements;
    var items = {};
    cards.forEach(function (c) { if (c.qty) items[c.id] = c.qty; });
    if (!Object.keys(items).length) { say('Add at least one book above first.', 'err'); $('.bk-grid').scrollIntoView({ behavior: 'smooth' }); return; }
    if (!form.checkValidity()) { form.reportValidity(); return; }
    var delivery = f.delivery.value;
    if (delivery === 'ship' && !f.city.value.trim()) { say('Tell us which city to ship to.', 'err'); f.city.focus(); return; }
    go.disabled = true; say('Reserving…');
    fetch(API + '/books/reserve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: f.name.value, email: f.email.value, phone: f.phone.value, delivery: delivery, city: f.city.value, items: items, website: f.website.value })
    }).then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); }).then(function (res) {
      go.disabled = false;
      if (!res.ok) { say(res.d.error || 'Something went wrong. Please try again.', 'err'); return; }
      showProgress(res.d.progress);
      say((res.d.updated ? 'Your booking is updated. ' : 'You\'re booked. ') + 'Reference ' + res.d.ref + '. You\'ll get the confirmed price and a UPI link on WhatsApp once ' + target + ' bookings are in.', 'ok');
      go.textContent = 'Update my booking';
    }).catch(function () {
      go.disabled = false;
      say('Couldn\'t reach the booking service. Please try again, or message me on the cohort WhatsApp group.', 'err');
    });
  });
})();
