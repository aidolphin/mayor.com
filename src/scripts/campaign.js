/* Bheerkot Vision 2084, campaign data renderer.
   Reads src/data/campaign.json (visits, posts, social links) and renders it
   with textContent only. If the file cannot be loaded (for example file://),
   a small embedded fallback copy keeps the page complete. */
'use strict';

var CAMPAIGN_FALLBACK = {
  visits: [
    { ward: 1, place_en: 'Bayarghari', place_ne: 'बयरघारी', focus_en: 'Campaign contact centre and market-town meeting', focus_ne: 'सम्पर्क केन्द्र र बजार क्षेत्रको बैठक', date: '', status: 'to-announce' },
    { ward: 2, place_en: 'Ward office area', place_ne: 'वडा कार्यालय क्षेत्र', focus_en: 'Skills hub and school visit', focus_ne: 'सीप केन्द्र र विद्यालय भ्रमण', date: '', status: 'to-announce' },
    { ward: 3, place_en: 'Ward office area', place_ne: 'वडा कार्यालय क्षेत्र', focus_en: 'Remote-access listening visit: roads, health outreach, water', focus_ne: 'टाढाको पहुँच सुन्ने भ्रमण: सडक, स्वास्थ्य पहुँच, पानी', date: '', status: 'to-announce' },
    { ward: 4, place_en: 'Ward office area', place_ne: 'वडा कार्यालय क्षेत्र', focus_en: 'Farm access and collection-point talk', focus_ne: 'खेती पहुँच र सङ्कलन केन्द्र छलफल', date: '', status: 'to-announce' },
    { ward: 5, place_en: 'Swarek', place_ne: 'स्वरेक', focus_en: 'Swarek safety, local sky jobs and homestay meeting', focus_ne: 'स्वरेक सुरक्षा, स्थानीय आकाश रोजगारी र होमस्टे बैठक', date: '', status: 'to-announce' },
    { ward: 6, place_en: 'Ward office area', place_ne: 'वडा कार्यालय क्षेत्र', focus_en: 'Water scheme repair and school support visit', focus_ne: 'पानी योजना मर्मत र विद्यालय सहयोग भ्रमण', date: '', status: 'to-announce' },
    { ward: 7, place_en: 'Khilung', place_ne: 'खिलुङ', focus_en: 'Heritage and Khilung Kalika temple area visit', focus_ne: 'सम्पदा र खिलुङ कालिका मन्दिर क्षेत्र भ्रमण', date: '', status: 'to-announce' },
    { ward: 8, place_en: 'Tamuko', place_ne: 'तामुको', focus_en: 'Tamuko Lake trail and homestay meeting', focus_ne: 'तामुको ताल बाटो र होमस्टे बैठक', date: '', status: 'to-announce' },
    { ward: 9, place_en: 'Narayangiri', place_ne: 'नारायणगिरी', focus_en: 'Narayangiri Temple and heritage circuit visit', focus_ne: 'नारायणगिरी मन्दिर र सम्पदा सर्किट भ्रमण', date: '', status: 'to-announce' }
  ],
  posts: [
    { date: '2026-12-12', title_en: 'First, honesty about the job', title_ne: 'पहिले, कामबारे इमानदारी', body_en: "A mayor cannot build national highways, change the national curriculum, or issue paragliding permits. This plan says so openly, then treats the municipality's job as preparing the case, the design and the local share. Voters can check every promise against that line.", body_ne: 'नगरप्रमुखले राष्ट्रिय राजमार्ग बनाउन, राष्ट्रिय पाठ्यक्रम बदल्न वा प्याराग्लाइडिङ अनुमति दिन सक्नुहुन्न। यो योजनाले त्यो खुला रूपमा भन्छ, अनि नगरपालिकाको काम प्रस्ताव, डिजाइन र स्थानीय हिस्सा तयार गर्नु हो भन्छ। मतदाताले हरेक वाचालाई यही सीमासँग तुलना गरेर जाँच्न सक्छन्।' },
    { date: '2026-12-12', title_en: 'Work at home, care close to home', title_ne: 'घर नजिकै काम, नजिकै उपचार', body_en: 'By 2089, a young person in Bheerkot should be able to build a life at home, and a family should get care and documents without travelling far. That is why the plan starts with ward work, skills hubs, insurance help and services at the ward office.', body_ne: 'सन् २०८९ सम्ममा भीरकोटका युवाले घरैबाट आफ्नो भविष्य बनाउन सकून्, र परिवारले टाढा नगई उपचार र कागजातको काम पाओस्। त्यसैले यो योजना वडाको काम, सीप केन्द्र, बीमा सहयोग र वडा कार्यालयको सेवाबाट सुरु हुन्छ।' }
  ],
  social: {
    facebook: 'https://www.facebook.com/quantumleaf/',
    instagram: 'https://www.instagram.com/quantumleaf.ai/',
    linkedin: 'https://www.linkedin.com/in/dolphin-st-4514852aa/',
    github: 'https://github.com/aidolphin',
    youtube: '', tiktok: '', x: ''
  }
};

var STATUS_TEXT = {
  'to-announce': { en: 'Date to be announced', ne: 'मिति घोषणा हुन बाँकी' },
  planned: { en: 'Planned', ne: 'योजना गरिएको' },
  confirmed: { en: 'Confirmed', ne: 'पक्का भएको' },
  done: { en: 'Completed', ne: 'सम्पन्न' }
};

function campLang() { return document.documentElement.lang === 'ne' ? 'ne' : 'en'; }
function campPick(obj, base) {
  var v = obj[base + '_' + campLang()];
  var out = (v && String(v).trim()) ? v : (obj[base + '_en'] || '');
  return String(out).slice(0, 5000);
}
function campDate(v) {
  var s = String(v || '').slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : '';
}
function campSafeUrl(u) {
  if (typeof u !== 'string') return '';
  var t = u.trim();
  return /^https:\/\//i.test(t) ? t : '';
}
function campEl(tag, cls, text) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

function renderCampaign(data) {
  var lang = campLang();
  var visits = Array.isArray(data.visits) ? data.visits : [];
  var posts = Array.isArray(data.posts) ? data.posts : [];

  /* dashboard counters */
  var announced = visits.filter(function (v) { return campDate(v.date); }).length;
  var setNum = function (id, n) { var e = document.getElementById(id); if (e) e.textContent = String(n); };
  setNum('stat-visits', visits.length);
  setNum('stat-dates', announced);
  setNum('stat-posts', posts.length);
  setNum('stat-sectors', 9);

  /* visits table */
  var tbody = document.getElementById('visits-body');
  var thead = document.getElementById('visits-head');
  if (tbody && thead) {
    var heads = lang === 'ne'
      ? ['वडा', 'ठाउँ', 'भ्रमणको विषय', 'योजनाबद्ध मिति', 'अवस्था']
      : ['Ward', 'Place', 'Visit focus', 'Planned date', 'Status'];
    thead.textContent = '';
    var htr = document.createElement('tr');
    heads.forEach(function (h) { htr.appendChild(campEl('th', '', h)); });
    thead.appendChild(htr);

    tbody.textContent = '';
    visits.forEach(function (v) {
      var tr = document.createElement('tr');
      var wardText = lang === 'ne' ? 'वडा ' + toDevanagariNum(v.ward) : 'Ward ' + v.ward;
      var place = campPick(v, 'place');
      var focus = campPick(v, 'focus');
      var dateText = campDate(v.date) || STATUS_TEXT['to-announce'][lang];
      var st = STATUS_TEXT[v.status] || STATUS_TEXT['to-announce'];
      var cells = [
        { t: wardText, label: heads[0], strong: true },
        { t: place, label: heads[1] },
        { t: focus, label: heads[2] },
        { t: dateText, label: heads[3] },
        { t: st[lang], label: heads[4] }
      ];
      cells.forEach(function (c) {
        var td = document.createElement('td');
        td.setAttribute('data-label', c.label);
        if (c.strong) {
          var s = document.createElement('strong');
          s.textContent = c.t;
          td.appendChild(s);
        } else {
          td.textContent = c.t;
        }
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
  }

  /* posts */
  var list = document.getElementById('post-list');
  if (list) {
    list.textContent = '';
    posts.slice().sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')); })
      .forEach(function (p) {
        var art = campEl('article', 'post');
        var pd = campDate(p.date);
        if (pd) art.appendChild(campEl('p', 'post-date', pd));
        art.appendChild(campEl('h3', '', campPick(p, 'title')));
        art.appendChild(campEl('p', '', campPick(p, 'body')));
        list.appendChild(art);
      });
  }

  /* social links: only https URLs are rendered */
  var socialBox = document.getElementById('social-links');
  if (socialBox && data.social) {
    socialBox.textContent = '';
    var names = { facebook: 'Facebook', instagram: 'Instagram', linkedin: 'LinkedIn', github: 'GitHub', youtube: 'YouTube', tiktok: 'TikTok', x: 'X' };
    Object.keys(names).forEach(function (key) {
      var url = campSafeUrl(data.social[key]);
      if (!url) return;
      var a = campEl('a', 'social-link', names[key]);
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      socialBox.appendChild(a);
    });
  }
}

function toDevanagariNum(n) {
  return String(n).replace(/[0-9]/g, function (d) { return '०१२३४५६७८९'[Number(d)]; });
}

var campaignData = CAMPAIGN_FALLBACK;
function loadCampaign() {
  fetch('src/data/campaign.json', { credentials: 'same-origin' })
    .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
    .then(function (d) { campaignData = d; renderCampaign(d); })
    .catch(function () { renderCampaign(campaignData); });
}

document.addEventListener('DOMContentLoaded', function () {
  loadCampaign();
  var htmlEl = document.documentElement;
  new MutationObserver(function () { renderCampaign(campaignData); })
    .observe(htmlEl, { attributes: true, attributeFilter: ['lang'] });
});
