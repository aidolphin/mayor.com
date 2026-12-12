/* Separate candidate dashboard (/dashboard/), local admin only.
   Data lives in localStorage on this device only. Export downloads
   campaign.json for ../src/data/. Everything is rendered with textContent. */
'use strict';

var LS_KEY = 'bheerkot-campaign-data-v1';
var STATUSES = ['to-announce', 'planned', 'confirmed', 'done'];
var SOC_KEYS = ['facebook', 'instagram', 'linkedin', 'github', 'youtube', 'tiktok', 'x'];
var SOC_NAMES = { facebook: 'Facebook', instagram: 'Instagram', linkedin: 'LinkedIn', github: 'GitHub', youtube: 'YouTube', tiktok: 'TikTok', x: 'X' };

var data = { visits: [], posts: [], social: {} };

function dashMsg(t) {
  var e = document.getElementById('dash-msg');
  if (e) e.textContent = t || '';
}
function cleanStr(v, max) {
  return (typeof v === 'string') ? v.slice(0, max || 500) : '';
}
function cleanDate(v) {
  var s = cleanStr(v, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : '';
}
function cleanData(d) {
  var visits = (Array.isArray(d && d.visits) ? d.visits : []).slice(0, 200).map(function (v) {
    var ward = parseInt(v && v.ward, 10);
    return {
      ward: (ward >= 1 && ward <= 9) ? ward : 1,
      place_en: cleanStr(v && v.place_en, 200),
      place_ne: cleanStr(v && v.place_ne, 200),
      focus_en: cleanStr(v && v.focus_en, 500),
      focus_ne: cleanStr(v && v.focus_ne, 500),
      date: cleanDate(v && v.date),
      status: (v && STATUSES.indexOf(v.status) !== -1) ? v.status : 'to-announce'
    };
  });
  var posts = (Array.isArray(d && d.posts) ? d.posts : []).slice(0, 100).map(function (p) {
    return {
      date: cleanDate(p && p.date),
      title_en: cleanStr(p && p.title_en, 200),
      title_ne: cleanStr(p && p.title_ne, 200),
      body_en: cleanStr(p && p.body_en, 5000),
      body_ne: cleanStr(p && p.body_ne, 5000)
    };
  });
  var social = {};
  var src = (d && d.social && typeof d.social === 'object') ? d.social : {};
  SOC_KEYS.forEach(function (k) {
    var u = cleanStr(src[k], 500).trim();
    social[k] = /^https:\/\//i.test(u) ? u : '';
  });
  return { visits: visits, posts: posts, social: social };
}
function save() {
  try { localStorage.setItem(LS_KEY, JSON.stringify(data)); } catch (e) { /* private mode */ }
  updateCounts();
}
function loadLocal() {
  try {
    var raw = localStorage.getItem(LS_KEY);
    if (raw) { data = cleanData(JSON.parse(raw)); return true; }
  } catch (e) { /* ignore */ }
  return false;
}
function loadPublished() {
  return fetch('../src/data/campaign.json', { credentials: 'same-origin' })
    .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
    .then(function (d) { data = cleanData(d); save(); renderAll(); })
    .catch(function () {
      renderAll();
      dashMsg('Could not load data file. Use Import.');
    });
}
function updateCounts() {
  var e = document.getElementById('dash-counts');
  if (!e) return;
  var announced = data.visits.filter(function (v) { return v.date; }).length;
  e.textContent = 'Visits ' + data.visits.length + ' · Dates ' + announced + ' · Posts ' + data.posts.length;
}

function el(tag, cls, text) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}
function field(labelText, input) {
  var wrap = el('div', 'field');
  var lab = el('label', '', labelText);
  wrap.appendChild(lab);
  wrap.appendChild(input);
  return wrap;
}
function textInput(value, attrs) {
  var i = document.createElement('input');
  i.type = 'text';
  i.value = value || '';
  Object.keys(attrs || {}).forEach(function (k) { i.setAttribute(k, attrs[k]); });
  return i;
}
function delButton(kind, idx) {
  var b = el('button', 'btn btn-plain', 'Delete');
  b.type = 'button';
  b.setAttribute('data-delete', kind);
  b.setAttribute('data-idx', String(idx));
  return b;
}

function renderVisits() {
  var box = document.getElementById('dash-visits');
  box.textContent = '';
  data.visits.forEach(function (v, idx) {
    var item = el('div', 'dash-item');
    var ward = textInput(v.ward, { 'data-kind': 'visit', 'data-idx': idx, 'data-field': 'ward', inputmode: 'numeric' });
    ward.type = 'number'; ward.min = '1'; ward.max = '9';
    item.appendChild(field('Ward', ward));
    item.appendChild(field('Place EN', textInput(v.place_en, { 'data-kind': 'visit', 'data-idx': idx, 'data-field': 'place_en' })));
    item.appendChild(field('ठाउँ NE', textInput(v.place_ne, { 'data-kind': 'visit', 'data-idx': idx, 'data-field': 'place_ne' })));
    item.appendChild(field('Focus EN', textInput(v.focus_en, { 'data-kind': 'visit', 'data-idx': idx, 'data-field': 'focus_en' })));
    item.appendChild(field('Focus NE', textInput(v.focus_ne, { 'data-kind': 'visit', 'data-idx': idx, 'data-field': 'focus_ne' })));
    var date = textInput(v.date, { 'data-kind': 'visit', 'data-idx': idx, 'data-field': 'date' });
    date.type = 'date';
    item.appendChild(field('Date', date));
    var sel = document.createElement('select');
    sel.setAttribute('data-kind', 'visit'); sel.setAttribute('data-idx', idx); sel.setAttribute('data-field', 'status');
    STATUSES.forEach(function (s) {
      var o = el('option', '', s);
      o.value = s;
      if (s === v.status) o.selected = true;
      sel.appendChild(o);
    });
    item.appendChild(field('Status', sel));
    item.appendChild(delButton('visit', idx));
    box.appendChild(item);
  });
}

function renderPosts() {
  var box = document.getElementById('dash-posts');
  box.textContent = '';
  data.posts.forEach(function (p, idx) {
    var item = el('div', 'dash-item');
    var date = textInput(p.date, { 'data-kind': 'post', 'data-idx': idx, 'data-field': 'date' });
    date.type = 'date';
    item.appendChild(field('Date', date));
    item.appendChild(field('Title EN', textInput(p.title_en, { 'data-kind': 'post', 'data-idx': idx, 'data-field': 'title_en' })));
    item.appendChild(field('Title NE', textInput(p.title_ne, { 'data-kind': 'post', 'data-idx': idx, 'data-field': 'title_ne' })));
    var be = document.createElement('textarea');
    be.value = p.body_en || '';
    be.rows = 3;
    be.setAttribute('data-kind', 'post'); be.setAttribute('data-idx', idx); be.setAttribute('data-field', 'body_en');
    item.appendChild(field('Body EN', be));
    var bn = document.createElement('textarea');
    bn.value = p.body_ne || '';
    bn.rows = 3;
    bn.setAttribute('data-kind', 'post'); bn.setAttribute('data-idx', idx); bn.setAttribute('data-field', 'body_ne');
    item.appendChild(field('Body NE', bn));
    item.appendChild(delButton('post', idx));
    box.appendChild(item);
  });
}

function renderSocial() {
  var box = document.getElementById('dash-social');
  box.textContent = '';
  SOC_KEYS.forEach(function (key) {
    var inp = textInput(data.social[key], { 'data-kind': 'social', 'data-field': key, placeholder: 'https://…' });
    inp.type = 'url';
    box.appendChild(field(SOC_NAMES[key] + ' URL', inp));
  });
}

function renderPreview() {
  var box = document.getElementById('dash-preview');
  if (!box) return;
  box.textContent = '';
  var posts = data.posts.slice().sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')); });
  if (posts[0]) {
    var p = posts[0];
    box.appendChild(el('p', 'post-date', p.date || ''));
    box.appendChild(el('h3', '', p.title_en || '(no English title)'));
    box.appendChild(el('p', '', p.body_en || ''));
    if (p.title_ne) box.appendChild(el('h3', '', p.title_ne));
    if (p.body_ne) box.appendChild(el('p', '', p.body_ne));
  } else {
    box.appendChild(el('p', '', 'No posts yet.'));
  }
  var next = null;
  data.visits.forEach(function (v) { if (!next && v.date) next = v; });
  if (next) {
    box.appendChild(el('p', 'post-date', 'Next visit'));
    box.appendChild(el('p', '', 'Ward ' + next.ward + ' · ' + (next.place_en || '') + ' · ' + next.date + ' · ' + (next.status || '')));
  }
}

function renderAll() { renderVisits(); renderPosts(); renderSocial(); renderPreview(); updateCounts(); }

document.addEventListener('DOMContentLoaded', function () {
  document.addEventListener('input', function (e) {
    var t = e.target;
    var kind = t.getAttribute('data-kind');
    if (!kind) return;
    var idx = Number(t.getAttribute('data-idx'));
    var f = t.getAttribute('data-field');
    if (kind === 'visit' && data.visits[idx]) data.visits[idx][f] = (f === 'ward') ? Number(t.value || 0) : t.value;
    if (kind === 'post' && data.posts[idx]) data.posts[idx][f] = t.value;
    if (kind === 'social') data.social[f] = t.value.trim();
    save();
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.getAttribute('data-kind') === 'visit' && t.getAttribute('data-field') === 'status') {
      var idx = Number(t.getAttribute('data-idx'));
      if (data.visits[idx]) { data.visits[idx].status = t.value; save(); }
    }
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-delete]') : null;
    if (!b) return;
    var idx = Number(b.getAttribute('data-idx'));
    if (b.getAttribute('data-delete') === 'visit') data.visits.splice(idx, 1);
    if (b.getAttribute('data-delete') === 'post') data.posts.splice(idx, 1);
    save(); renderAll();
  });

  document.getElementById('add-visit').addEventListener('click', function () {
    data.visits.push({ ward: 1, place_en: '', place_ne: '', focus_en: '', focus_ne: '', date: '', status: 'to-announce' });
    save(); renderAll();
  });
  document.getElementById('add-post').addEventListener('click', function () {
    data.posts.push({ date: '', title_en: '', title_ne: '', body_en: '', body_ne: '' });
    save(); renderAll();
  });
  document.getElementById('export-btn').addEventListener('click', function () {
    var blob = new Blob([JSON.stringify({ note: 'Edited in the separate /dashboard/ area. Visit dates stay empty until fixed with local people.', visits: data.visits, posts: data.posts, social: data.social }, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'campaign.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    dashMsg('Downloaded campaign.json.');
  });

  /* Publish campaign.json straight to GitHub with the Contents API.
     The repo push triggers the Pages workflow, so the live site updates
     itself. The token lives only in this browser's localStorage. */
  var GH_TOKEN_KEY = 'bheerkot-gh-token-v1';
  var GH_REPO = 'aidolphin/mayor.com';
  var GH_PATH = 'src/data/campaign.json';
  function ghMsg(t) { var e = document.getElementById('gh-msg'); if (e) e.textContent = t || ''; }
  function ghToken() { try { return localStorage.getItem(GH_TOKEN_KEY) || ''; } catch (e) { return ''; } }
  function b64enc(str) {
    var bytes = new TextEncoder().encode(str);
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }
  function b64dec(b64) {
    var bin = atob(String(b64 || '').replace(/\s/g, ''));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  function ghHeaders() {
    return { 'Authorization': 'Bearer ' + ghToken(), 'Accept': 'application/vnd.github+json' };
  }
  document.getElementById('gh-save').addEventListener('click', function () {
    var v = (document.getElementById('gh-token').value || '').trim();
    if (v.length < 10) { ghMsg('Token too short.'); return; }
    try { localStorage.setItem(GH_TOKEN_KEY, v); } catch (e) { /* ignore */ }
    document.getElementById('gh-token').value = '';
    ghMsg('Token saved on this device.');
  });
  document.getElementById('gh-clear').addEventListener('click', function () {
    try { localStorage.removeItem(GH_TOKEN_KEY); } catch (e) { /* ignore */ }
    document.getElementById('gh-token').value = '';
    ghMsg('Token removed.');
  });
  var publishing = false;
  document.getElementById('publish-btn').addEventListener('click', function () {
    if (publishing) return;
    if (!ghToken()) { ghMsg('Add GitHub token first.'); return; }
    publishing = true;
    ghMsg('Publishing…');
    var payload = JSON.stringify({ note: 'Edited in the separate /dashboard/ area. Visit dates stay empty until fixed with local people.', visits: data.visits, posts: data.posts, social: data.social }, null, 2) + '\n';
    var url = 'https://api.github.com/repos/' + GH_REPO + '/contents/' + GH_PATH;
    fetch(url + '?ref=main', { headers: ghHeaders() }).then(function (r) {
      if (!r.ok) throw new Error('Publish failed (' + r.status + ').');
      return r.json();
    }).then(function (cur) {
      var same = false;
      try { same = JSON.stringify(cleanData(JSON.parse(b64dec(cur.content)))) === JSON.stringify(data); } catch (e) { same = false; }
      if (same) { publishing = false; ghMsg('Already published.'); return; }
      return fetch(url, {
        method: 'PUT',
        headers: ghHeaders(),
        body: JSON.stringify({ message: 'Update campaign data from dashboard', content: b64enc(payload), sha: cur.sha, branch: 'main' })
      }).then(function (r) {
        publishing = false;
        if (!r.ok) { ghMsg('Publish failed (' + r.status + '). Check token.'); return; }
        ghMsg('Published. Website updates in about a minute.');
      });
    }).catch(function (err) {
      publishing = false;
      if (err && String(err.message || '').indexOf('Publish failed') === 0) {
        ghMsg(String(err.message) + ' Check token.');
      } else {
        ghMsg('Publish failed. Check connection and token.');
      }
    });
  });
  document.getElementById('import-file').addEventListener('change', function (e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        data = cleanData(JSON.parse(String(reader.result)));
        save(); renderAll();
        dashMsg('Imported.');
      } catch (err) {
        dashMsg('Import failed.');
      }
    };
    reader.readAsText(file);
  });
  document.getElementById('reset-btn').addEventListener('click', function () {
    if (!window.confirm('Reset local edits?')) return;
    try { localStorage.removeItem(LS_KEY); } catch (e) { /* ignore */ }
    loadPublished();
  });

  /* Device PIN lock, mandatory: the lock screen always comes before the
     dashboard shell. First open creates the PIN on the lock screen itself.
     A correct PIN unlocks once and immediately generates a new PIN for the
     next open; the new PIN is shown in the sidebar while unlocked. Only a
     salted hash is stored on this device. This is not server authentication. */
  var PIN_KEY = 'bheerkot-dashboard-pin-v1';
  var appStarted = false;
  function pinStored() {
    try { return JSON.parse(localStorage.getItem(PIN_KEY)); } catch (e) { return null; }
  }
  function pinHash(pin, salt) {
    var msg = new TextEncoder().encode(salt + ':' + pin);
    if (window.crypto && crypto.subtle && crypto.subtle.digest) {
      return crypto.subtle.digest('SHA-256', msg).then(function (buf) {
        return Array.prototype.map.call(new Uint8Array(buf), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
      });
    }
    var h = 5381; var s = salt + pin;
    for (var i = 0; i < 2000; i++) for (var j = 0; j < s.length; j++) h = (((h << 5) + h) + s.charCodeAt(j)) >>> 0;
    return Promise.resolve(String(h));
  }
  function pinSalt() {
    var a = new Uint8Array(8);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(a);
    else for (var i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 256);
    return Array.prototype.map.call(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
  }
  function genPin() {
    var n;
    if (window.crypto && crypto.getRandomValues) {
      var a = new Uint32Array(1);
      crypto.getRandomValues(a);
      n = a[0] % 1000000;
    } else {
      n = Math.floor(Math.random() * 1000000);
    }
    return ('000000' + n).slice(-6);
  }
  function storePin(pin) {
    var salt = pinSalt();
    return pinHash(pin, salt).then(function (hash) {
      try { localStorage.setItem(PIN_KEY, JSON.stringify({ salt: salt, hash: hash })); } catch (e) { /* ignore */ }
    });
  }
  function showCurrentPin(pin) {
    var e = document.getElementById('pin-current');
    if (e) e.textContent = pin ? ('Current PIN: ' + pin) : '';
  }
  function pinShake() {
    var c = document.getElementById('dash-lock');
    c.classList.remove('shake');
    void c.offsetWidth;
    c.classList.add('shake');
  }
  function startApp() {
    if (appStarted) return;
    appStarted = true;
    if (ghToken()) ghMsg('Token saved on this device.');
    if (loadLocal()) { renderAll(); } else { loadPublished(); }
  }
  function openShell() {
    document.getElementById('dash-lock').hidden = true;
    document.getElementById('dash-shell').hidden = false;
    startApp();
  }
  function gate() {
    var stored = pinStored();
    var creating = !(stored && stored.hash);
    document.getElementById('dash-lock').hidden = false;
    document.getElementById('dash-shell').hidden = true;
    document.getElementById('pin-confirm-wrap').hidden = !creating;
    document.getElementById('pin-label').textContent = creating ? 'Create PIN' : 'PIN';
    document.getElementById('pin-unlock').textContent = creating ? 'Set PIN and open' : 'Unlock';
    var inp = document.getElementById('pin-input');
    if (inp) { inp.value = ''; inp.focus(); }
    var cin = document.getElementById('pin-confirm');
    if (cin) cin.value = '';
  }
  document.getElementById('pin-set').addEventListener('click', function () {
    var inp = document.getElementById('pin-new');
    var msg = document.getElementById('pin-msg2');
    var pin = inp.value || '';
    if (pin.length < 4) { msg.textContent = 'PIN too short.'; return; }
    storePin(pin).then(function () {
      inp.value = '';
      showCurrentPin(pin);
      msg.textContent = 'PIN set.';
    });
  });
  document.getElementById('pin-clear').addEventListener('click', function () {
    try { localStorage.removeItem(PIN_KEY); } catch (e) { /* ignore */ }
    showCurrentPin('');
    document.getElementById('pin-msg2').textContent = 'PIN removed.';
  });
  document.getElementById('pin-unlock').addEventListener('click', unlock);
  document.getElementById('pin-input').addEventListener('keydown', function (e) { if (e.key === 'Enter') unlock(); });
  document.getElementById('pin-confirm').addEventListener('keydown', function (e) { if (e.key === 'Enter') unlock(); });
  function unlock() {
    var stored = pinStored();
    var msg = document.getElementById('pin-msg');
    var pin = document.getElementById('pin-input').value || '';
    if (!stored || !stored.hash) {
      var again = document.getElementById('pin-confirm').value || '';
      if (pin.length < 4) { msg.textContent = 'PIN too short.'; pinShake(); return; }
      if (pin !== again) { msg.textContent = 'PINs do not match.'; pinShake(); return; }
      storePin(pin).then(function () {
        msg.textContent = '';
        document.getElementById('pin-input').value = '';
        document.getElementById('pin-confirm').value = '';
        openShell();
        showCurrentPin(pin);
        document.getElementById('pin-msg2').textContent = 'PIN set. It changes after every unlock.';
      });
      return;
    }
    pinHash(pin, stored.salt).then(function (hash) {
      if (hash !== stored.hash) { msg.textContent = 'Wrong PIN.'; pinShake(); return; }
      var newPin = genPin();
      storePin(newPin).then(function () {
        document.getElementById('pin-input').value = '';
        msg.textContent = '';
        openShell();
        showCurrentPin(newPin);
        document.getElementById('pin-msg2').textContent = 'Unlocked. New PIN for next open.';
      });
    });
  }
  gate();
});
