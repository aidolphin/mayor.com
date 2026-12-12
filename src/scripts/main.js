/* Bheerkot Vision 2084, minimal scripts: mobile nav, active section, ward input form note. */
'use strict';

document.addEventListener('DOMContentLoaded', function () {
  var toggle = document.getElementById('nav-toggle');
  var links = document.getElementById('nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && links.classList.contains('open')) {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  /* Highlight the section being read in the contents list (fast, passive scroll). */
  var tocLinks = document.querySelectorAll('.toc a[href^="#"]');
  var sections = [];
  tocLinks.forEach(function (a) {
    var el = document.getElementById(a.getAttribute('href').slice(1));
    if (el) sections.push({ link: a, el: el });
  });
  if (sections.length) {
    var ticking = false;
    var updateActive = function () {
      ticking = false;
      var y = window.scrollY + 140;
      var current = null;
      sections.forEach(function (s) { if (s.el.offsetTop <= y) current = s; });
      sections.forEach(function (s) {
        var on = s === current;
        s.link.classList.toggle('active', on);
        if (on) s.link.setAttribute('aria-current', 'true');
        else s.link.removeAttribute('aria-current');
      });
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(updateActive); }
    }, { passive: true });
    updateActive();
  }

  var form = document.getElementById('ward-input-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ward = document.getElementById('wi-ward').value;
      var msg = document.getElementById('wi-message').value.trim();
      var out = document.getElementById('ward-input-result');
      if (!msg) {
        out.textContent = document.documentElement.lang === 'ne'
          ? 'पहिले आफ्नो सन्देश लेख्नुहोस्।'
          : 'Please write your message first.';
        out.style.color = '#b42318';
        return;
      }
      if (msg.length > 2000) {
        out.textContent = document.documentElement.lang === 'ne'
          ? 'सन्देश धेरै लामो छ, कृपया छोटो गर्नुहोस्।'
          : 'Message is too long, please shorten it.';
        out.style.color = '#b42318';
        return;
      }
      out.style.color = 'var(--ink-2)';
      out.textContent = '';
      var picked = [];
      var boxes = form.querySelectorAll('input[name="wi-sectors"]:checked');
      for (var i = 0; i < boxes.length; i++) {
        var lab = boxes[i].closest ? boxes[i].closest('label') : boxes[i].parentNode;
        picked.push(lab ? lab.textContent.replace(/\s+/g, ' ').trim() : boxes[i].value);
      }
      var pickedText = picked.length ? (document.documentElement.lang === 'ne'
        ? ' रोज्नुभएका क्षेत्र: ' + picked.join(', ') + '।'
        : ' Sectors you picked: ' + picked.join(', ') + '.') : '';
      var strong = document.createElement('strong');
      if (document.documentElement.lang === 'ne') {
        strong.textContent = 'धन्यवाद।';
        out.appendChild(strong);
        out.appendChild(document.createTextNode(' तपाईंको टिप्पणी' +
          (ward ? ' (' + ward + ')' : '') +
          ' छलफलका लागि यहाँ टिपिएको छ। यो मस्यौदा पृष्ठले निवेदनहरू अझै भण्डारण वा पठाउँदैन, नगरपालिकामा यस्ता सन्देशहरू दर्ता नम्बरसहित वडा कार्यालयमा अभिलेख गरिनेछन्।'));
        out.appendChild(document.createTextNode(pickedText));
      } else {
        strong.textContent = 'Thank you.';
        out.appendChild(strong);
        out.appendChild(document.createTextNode(' Your note' +
          (ward ? ' for ' + ward : '') +
          ' is noted here for discussion. This draft page does not store or send submissions yet, ' +
          'in the municipality, messages like this would be logged at the ward office with a receipt number.'));
        out.appendChild(document.createTextNode(pickedText));
      }
      form.reset();
    });
  }
});
