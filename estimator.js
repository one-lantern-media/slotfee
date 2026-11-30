/* SlotFee sponsorship cost and reach estimator. Every number comes from the visitor; nothing is sent anywhere.
   Mounts into <div data-tool="estimator"></div>. Exposes window.SlotFeeEstimator.calc for tests. */
(function () {
  'use strict';
  function num(v) { if (v === '' || v === null || v === undefined) return null; var n = Number(String(v).replace(/[$,%\s]/g, '')); return isFinite(n) ? n : NaN; }
  function calc(i) {
    var s = num(i.subs), o = num(i.open), c = num(i.click), p = num(i.price), k = num(i.placements);
    if (s === null || isNaN(s) || s <= 0) return { error: 'Enter subscribers above 0.' };
    if (p === null || isNaN(p) || p <= 0) return { error: 'Enter the price you were quoted, above $0.' };
    if (k === null) k = 1;
    if (isNaN(k) || k < 1 || Math.floor(k) !== k) return { error: 'Enter placements as a whole number, 1 or more.' };
    var r = { perK: p / s * 1000, totalCost: p * k, placements: k };
    if (o !== null) {
      if (isNaN(o) || o <= 0 || o > 100) return { error: 'Enter an open rate between 0 and 100%.' };
      r.opens = Math.round(s * o / 100); r.perOpen = r.opens > 0 ? p / r.opens : null;
    }
    if (c !== null) {
      if (isNaN(c) || c <= 0 || c > 100) return { error: 'Enter a click rate between 0 and 100%.' };
      var base = i.clickOf === 'sends' ? s : r.opens;
      if (base === undefined) return { error: 'Enter an open rate too, or switch the click rate to "of all subscribers".' };
      r.clicks = Math.round(base * c / 100); r.perClick = r.clicks > 0 ? p / r.clicks : null;
    }
    return r;
  }
  function calcCPM(i) {
    var c = num(i.cost), m = num(i.impr);
    if (c === null && m === null) return { empty: true };
    if (c === null || isNaN(c) || c <= 0) return { error: 'Enter the campaign cost, above $0.' };
    if (m === null || isNaN(m) || m <= 0) return { error: 'Enter impressions above 0.' };
    return { cpm: c / m * 1000, perImpr: c / m };
  }
  function money(n, d) { return '$' + n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function whole(n) { return Math.round(n).toLocaleString('en-US'); }
  var FIELDS = [
    ['subs', 'Subscribers', 'e.g. 12000', 'Number of people on the list, from the publisher'],
    ['price', 'Price quoted, per placement ($)', 'e.g. 500', 'What the publisher quoted you for one placement'],
    ['open', 'Expected open rate (%)', 'e.g. 40', 'Optional. Ask the publisher for recent issues'],
    ['click', 'Expected click rate (%)', 'e.g. 2', 'Optional. Your own estimate'],
    ['placements', 'Placements', 'e.g. 1', 'Optional. Leave empty for one']
  ];
  function mount(el) {
    if (el.getAttribute('data-ready')) return; el.setAttribute('data-ready', '1');
    var id = 'sfe' + Math.random().toString(36).slice(2, 7);
    var h = '<form class="sfe sfe-cpm" novalidate><h2 class="sfe-t">CPM calculator</h2><p class="sfe-sub">Cost per 1,000 impressions for any ad placement.</p><div class="sfe-grid">' +
      '<label class="sfe-f" for="' + id + 'cost"><span class="sfe-l">Campaign cost ($)</span><input id="' + id + 'cost" name="cost" inputmode="decimal" autocomplete="off" placeholder="e.g. 500"></label>' +
      '<label class="sfe-f" for="' + id + 'impr"><span class="sfe-l">Impressions</span><input id="' + id + 'impr" name="impr" inputmode="decimal" autocomplete="off" placeholder="e.g. 20000"><span class="sfe-h">For a newsletter, use opens or list size, and say which when you compare</span></label>' +
      '</div><div class="sfe-out sfe-cpm-out" aria-live="polite"></div><p class="sfe-how">CPM = campaign cost ÷ impressions × 1,000.</p></form>';
    h += '<form class="sfe" novalidate><h2 class="sfe-t">Newsletter sponsorship estimator</h2><p class="sfe-sub">Turn a quote into cost per 1,000 subscribers, per open and per click.</p><div class="sfe-grid">';
    FIELDS.forEach(function (f) {
      h += '<label class="sfe-f" for="' + id + f[0] + '"><span class="sfe-l">' + f[1] + '</span><input id="' + id + f[0] + '" name="' + f[0] + '" inputmode="decimal" autocomplete="off" placeholder="' + f[2] + '"><span class="sfe-h">' + f[3] + '</span></label>';
    });
    h += '</div><fieldset class="sfe-tog"><legend>Click rate is a share of</legend><label><input type="radio" name="clickOf" value="opens" checked> people who open</label><label><input type="radio" name="clickOf" value="sends"> all subscribers</label></fieldset>';
    h += '<div class="sfe-out" aria-live="polite"></div><p class="sfe-note">Results are based on the numbers you entered. Nothing you type leaves this page.</p></form>';
    el.innerHTML = h;
    var cf = el.querySelector('.sfe-cpm'), cout = el.querySelector('.sfe-cpm-out');
    function updCPM() {
      var r = calcCPM({ cost: cf.elements.cost.value, impr: cf.elements.impr.value });
      if (r.empty) { cout.innerHTML = '<p class="sfe-prompt">Enter a cost and impressions to see the CPM.</p>'; return; }
      if (r.error) { cout.innerHTML = '<p class="sfe-prompt">' + r.error + '</p>'; return; }
      cout.innerHTML = '<div class="sfe-r"><span class="sfe-rl">CPM (cost per 1,000 impressions)</span><span class="sfe-rv">' + money(r.cpm, 2) + '</span></div>' +
        '<div class="sfe-r"><span class="sfe-rl">Cost per impression</span><span class="sfe-rv">' + money(r.perImpr, r.perImpr < 0.01 ? 4 : 2) + '</span></div>';
    }
    cf.addEventListener('input', updCPM); cf.addEventListener('submit', function (e) { e.preventDefault(); updCPM(); }); updCPM();
    var form = el.querySelectorAll('form')[1], out = form.querySelector('.sfe-out');
    function row(label, value, note) { return '<div class="sfe-r"><span class="sfe-rl">' + label + '</span><span class="sfe-rv">' + value + '</span>' + (note ? '<span class="sfe-rn">' + note + '</span>' : '') + '</div>'; }
    function update() {
      var v = {}; [].forEach.call(form.elements, function (e) { if (e.name && (e.type !== 'radio' || e.checked)) v[e.name] = e.value; });
      if (!v.subs && !v.price) { out.innerHTML = '<p class="sfe-prompt">Enter subscribers and the price you were quoted to see the cost.</p>'; return; }
      var r = calc(v);
      if (r.error) { out.innerHTML = '<p class="sfe-prompt">' + r.error + '</p>'; return; }
      var html = row('Cost per 1,000 subscribers', money(r.perK, 2));
      if (r.opens !== undefined) html += row('Estimated opens', whole(r.opens), 'your assumption') + row('Cost per open', r.perOpen ? money(r.perOpen, 2) : 'n/a');
      if (r.clicks !== undefined) html += row('Estimated clicks', whole(r.clicks), 'your assumption, not SlotFee data') + row('Cost per click', r.perClick ? money(r.perClick, 2) : 'No clicks at these numbers');
      if (r.placements > 1) html += row('Total for ' + r.placements + ' placements', money(r.totalCost, 0));
      out.innerHTML = html + '<p class="sfe-how">Cost per 1,000 = price ÷ subscribers × 1,000. Opens = subscribers × open rate. Clicks = opens (or subscribers) × click rate.</p>' +
        '<p class="sfe-next"><a href="/page/directory">Compare published rates by niche</a></p>';
    }
    form.addEventListener('input', update); form.addEventListener('change', update); form.addEventListener('submit', function (e) { e.preventDefault(); update(); }); update();
  }
  function init() { [].forEach.call(document.querySelectorAll('[data-tool="estimator"]'), mount); }
  window.SlotFeeEstimator = { calc: calc, calcCPM: calcCPM, init: init };
  init();
})();
