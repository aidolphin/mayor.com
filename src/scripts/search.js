/* In-page search: finds a section by keyword in the current language,
   jumps to it and flashes a highlight. Renders with textContent only. */
(function () {
  'use strict';
  var input = document.getElementById('site-search-input');
  var results = document.getElementById('site-search-results');
  if (!input || !results) return;
  var index = [];
  var indexedNepali = null;
  var lastBuild = 0;
  function isNe() { return document.documentElement.lang === 'ne'; }
  function build() {
    index = [];
    var secs = document.querySelectorAll('main section[id]');
    for (var i = 0; i < secs.length; i++) {
      var h = secs[i].querySelector('h2');
      if (!h) continue;
      var text = (secs[i].innerText || secs[i].textContent || '').replace(/\s+/g, ' ').trim();
      index.push({
        id: secs[i].id,
        title: h.textContent.replace(/\s+/g, ' ').trim(),
        text: text,
        lower: text.toLowerCase()
      });
    }
    indexedNepali = isNe();
    lastBuild = Date.now();
  }
  function snippet(text, term) {
    var i = text.toLowerCase().indexOf(term);
    if (i < 0) return text.slice(0, 140) + '…';
    var start = Math.max(0, i - 50);
    return (start > 0 ? '…' : '') + text.slice(start, i + 110) + '…';
  }
  function close() { results.hidden = true; results.textContent = ''; }
  function go(id) {
    var sec = document.getElementById(id);
    close();
    if (!sec) return;
    sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    try { window.history.pushState(null, '', '#' + id); } catch (e) { /* ignore */ }
    sec.classList.remove('search-flash');
    void sec.offsetWidth;
    sec.classList.add('search-flash');
    setTimeout(function () { sec.classList.remove('search-flash'); }, 2600);
    input.blur();
  }
  function run() {
    var q = input.value.trim().toLowerCase();
    if (q.length < 2) { close(); return; }
    if (indexedNepali !== isNe() || Date.now() - lastBuild > 400) build();
    var terms = q.split(/\s+/);
    var hits = [];
    for (var i = 0; i < index.length && hits.length < 8; i++) {
      var e = index[i];
      var ok = true;
      for (var t = 0; t < terms.length; t++) {
        if (e.lower.indexOf(terms[t]) === -1) { ok = false; break; }
      }
      if (ok) hits.push(e);
    }
    results.textContent = '';
    if (!hits.length) {
      var empty = document.createElement('li');
      empty.className = 'search-empty';
      empty.textContent = isNe() ? 'केही भेटिएन। अरू शब्दले खोज्नुहोस्।' : 'No results. Try another word.';
      results.appendChild(empty);
    } else {
      hits.forEach(function (e) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = '#' + e.id;
        var strong = document.createElement('strong');
        strong.textContent = e.title;
        var span = document.createElement('span');
        span.textContent = snippet(e.text, terms[0]);
        a.appendChild(strong);
        a.appendChild(span);
        li.appendChild(a);
        a.addEventListener('click', function (ev) { ev.preventDefault(); go(e.id); });
        results.appendChild(li);
      });
    }
    results.hidden = false;
  }
  input.addEventListener('input', run);
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      var a = results.querySelector('a');
      if (a) { e.preventDefault(); a.click(); }
    }
    if (e.key === 'Escape') close();
  });
  document.addEventListener('click', function (e) {
    if (!results.hidden && !(e.target.closest && e.target.closest('.site-search'))) close();
  });
  var langWatcher = new MutationObserver(function () { build(); });
  langWatcher.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  build();
  setTimeout(build, 900);
})();
