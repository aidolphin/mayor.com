/* Bheerkot Vision 2084, minimal scripts: mobile nav + ward input form note. */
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
      if (e.target.tagName === 'A') links.classList.remove('open');
    });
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
      out.style.color = 'var(--ink-2)';
      if (document.documentElement.lang === 'ne') {
        out.innerHTML = '<strong>धन्यवाद।</strong> तपाईंको टिप्पणी' +
          (ward ? ' ' + ward + ' का लागि' : '') +
          ' छलफलका लागि यहाँ टिपिएको छ। यो मसौदा पृष्ठले निवेदनहरू अझै भण्डारण वा पठाउँदैन, नगरपालिकामा यस्ता सन्देशहरू दर्ता नम्बरसहित वडा कार्यालयमा अभिलेख गरिनेछन्।';
      } else {
        out.innerHTML = '<strong>Thank you.</strong> Your note' +
          (ward ? ' for ' + ward : '') +
          ' is noted here for discussion. This draft page does not store or send submissions yet, ' +
          'in the municipality, messages like this would be logged at the ward office with a receipt number.';
      }
      form.reset();
    });
  }
});
