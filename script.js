/* VMW Industries: progressive enhancements. No dependencies, no HTML strings
   (the page runs under a strict CSP with Trusted Types). */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  /* Theme ---------------------------------------------------------------- */
  var themeBtn = doc.querySelector('.theme-toggle');
  var themeColors = { light: '#F0F1EB', dark: '#151A0F' };

  function activeTheme() {
    var set = root.getAttribute('data-theme');
    if (set === 'light' || set === 'dark') return set;
    return darkQuery.matches ? 'dark' : 'light';
  }
  function syncTheme() {
    var theme = activeTheme();
    if (themeBtn) themeBtn.setAttribute('aria-pressed', String(theme === 'dark'));
    doc.querySelectorAll('meta[name="theme-color"]').forEach(function (m) {
      if (root.hasAttribute('data-theme')) m.setAttribute('content', themeColors[theme]);
    });
  }
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = activeTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('vmw-theme', next); } catch (e) { /* storage blocked */ }
      syncTheme();
    });
  }
  if (darkQuery.addEventListener) darkQuery.addEventListener('change', syncTheme);
  syncTheme();

  /* Mobile navigation ---------------------------------------------------- */
  var navToggle = doc.querySelector('.nav-toggle');
  var nav = doc.getElementById('site-nav');
  function setNav(open, returnFocus) {
    if (!navToggle || !nav) return;
    nav.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.querySelector('.nav-toggle-text').textContent = open ? 'Close' : 'Menu';
    if (!open && returnFocus) navToggle.focus();
  }
  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      var open = navToggle.getAttribute('aria-expanded') !== 'true';
      setNav(open);
      // the menu sits before the toggle in the DOM, so take focus into it
      if (open) { var first = nav.querySelector('a'); if (first) first.focus(); }
    });
    var header = navToggle.closest('header');
    if (header) header.addEventListener('focusout', function (e) {
      if (nav.classList.contains('is-open') && e.relatedTarget && !header.contains(e.relatedTarget)) setNav(false);
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setNav(false);
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) setNav(false, true);
    });
    doc.addEventListener('click', function (e) {
      if (nav.classList.contains('is-open') && !nav.contains(e.target) && !navToggle.contains(e.target)) setNav(false);
    });
  }

  /* Enquiry topic preselection ------------------------------------------ */
  var topic = doc.getElementById('f-topic');
  doc.addEventListener('click', function (e) {
    var link = e.target.closest('[data-topic]');
    if (link && topic) topic.value = link.getAttribute('data-topic');
  });

  /* Product carousel (WAI-ARIA APG carousel, scroll-snap based) ---------- */
  var track = doc.getElementById('pack-track');
  var goTo = function () {};
  if (track) {
    var slides = Array.prototype.slice.call(track.querySelectorAll('.slide'));
    var picks = Array.prototype.slice.call(doc.querySelectorAll('.pick'));
    var prev = doc.querySelector('.arrow-prev');
    var next = doc.querySelector('.arrow-next');
    var status = doc.querySelector('.carousel-status');
    var current = -1;

    var indexFromScroll = function () {
      var left = track.scrollLeft;
      var best = 0, bestDist = Infinity;
      slides.forEach(function (s, i) {
        var d = Math.abs(s.offsetLeft - left);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      return best;
    };
    var update = function (i, announce) {
      if (i === current) return;
      current = i;
      picks.forEach(function (p, j) {
        if (j === i) p.setAttribute('aria-current', 'true'); else p.removeAttribute('aria-current');
      });
      // aria-disabled (not disabled) keeps a focused arrow focusable at either end
      if (prev) prev.setAttribute('aria-disabled', String(i === 0));
      if (next) next.setAttribute('aria-disabled', String(i === slides.length - 1));
      if (announce && status) status.textContent = slides[i].getAttribute('aria-label');
    };
    goTo = function (i, announce) {
      i = Math.max(0, Math.min(slides.length - 1, i));
      track.scrollTo({ left: slides[i].offsetLeft, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      update(i, announce);
    };

    picks.forEach(function (p) {
      p.addEventListener('click', function () { goTo(Number(p.getAttribute('data-index')), true); });
    });
    if (prev) prev.addEventListener('click', function () { if (current > 0) goTo(current - 1, true); });
    if (next) next.addEventListener('click', function () { if (current < slides.length - 1) goTo(current + 1, true); });

    var ticking = false;
    track.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () { ticking = false; update(indexFromScroll(), false); });
    }, { passive: true });

    // Arrow keys move between packs from the picker and arrow buttons only,
    // so a focused link inside a slide is never scrolled out of view.
    track.closest('.carousel').addEventListener('keydown', function (e) {
      if (!e.target.closest('.pick, .arrow')) {
        // stop the browser's own arrow-key scrolling from snapping the slide away
        if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && e.target.closest('.slide a, .slide button')) e.preventDefault();
        return;
      }
      var to;
      if (e.key === 'ArrowRight') to = current + 1;
      else if (e.key === 'ArrowLeft') to = current - 1;
      else if (e.key === 'Home') to = 0;
      else if (e.key === 'End') to = slides.length - 1;
      else return;
      e.preventDefault();
      to = Math.max(0, Math.min(slides.length - 1, to));
      goTo(to, true);
      if (e.target.closest('.pick') && picks[to]) picks[to].focus();
    });
    // Keyboard focus moving into another slide brings that slide into view
    track.addEventListener('focusin', function (e) {
      var s = e.target.closest('.slide');
      if (s) update(slides.indexOf(s), false);
    });

    update(0, false);
  }

  /* "What do you need to power?" chooser -------------------------------- */
  var chips = Array.prototype.slice.call(doc.querySelectorAll('.chip'));
  var result = doc.querySelector('.chooser-result');
  var matchNotes = {};
  doc.querySelectorAll('.pick').forEach(function (p) {
    var note = doc.createElement('span');
    note.className = 'visually-hidden';
    p.appendChild(note);
    matchNotes[p.getAttribute('data-index')] = note;
  });
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var on = chip.getAttribute('aria-pressed') !== 'true';
      chips.forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
      var keys = on ? chip.getAttribute('data-fit').split(' ') : [];
      if (on) chip.setAttribute('aria-pressed', 'true');
      var first = -1, firstRank = Infinity;
      doc.querySelectorAll('.slide').forEach(function (s, i) {
        var rank = keys.indexOf(s.getAttribute('data-key'));
        var pick = doc.querySelector('.pick[data-index="' + i + '"]');
        if (pick) pick.classList.toggle('is-match', rank !== -1);
        if (matchNotes[i]) matchNotes[i].textContent = rank !== -1 ? ', matches your choice' : '';
        // jump to the pack listed first in data-fit, not the first in the row
        if (rank !== -1 && rank < firstRank) { firstRank = rank; first = i; }
      });
      if (result) result.textContent = on ? chip.getAttribute('data-say') : '';
      if (first !== -1) goTo(first, false);
    });
  });
  chips.forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });

  /* Enquiry form: validates, then opens the visitor's email app ---------- */
  var form = doc.getElementById('enquiry');
  if (form) {
    // native checks stay on for the no-JS fallback; with JS we show our own messages
    form.noValidate = true;
    var formStatus = form.querySelector('.form-status');
    var clean = function (value, max) {
      // drop control characters (keeps newlines in the message), trim, cap length
      return String(value).replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, '').trim().slice(0, max);
    };
    var setError = function (field, message) {
      var err = doc.getElementById(field.id + '-err');
      field.setAttribute('aria-invalid', message ? 'true' : 'false');
      if (err) err.textContent = message;
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameField = form.elements.name;
      var phoneField = form.elements.phone;
      var name = clean(nameField.value, 80).replace(/\s+/g, ' ');
      var phone = clean(phoneField.value, 20);
      var message = clean(form.elements.message.value, 1500);
      var chosen = form.elements.topic.value;
      var topics = ['Buy batteries', 'Become a dealer', 'Sell used batteries', 'Investor enquiry', 'Something else'];
      if (topics.indexOf(chosen) === -1) chosen = 'Something else';

      var nameError = name ? '' : 'Enter your name so we know who to reply to.';
      var digits = phone.replace(/[^\d]/g, '');
      var phoneError = !phone ? 'Enter a phone number so we can call you back.'
        : (!/^[+\d][\d\s()-]*$/.test(phone) || digits.length < 8 || digits.length > 15)
          ? 'Enter a phone number using digits, for example 98294 24421.' : '';
      setError(nameField, nameError);
      setError(phoneField, phoneError);
      if (nameError || phoneError) {
        formStatus.textContent = 'Check the highlighted fields.';
        (nameError ? nameField : phoneField).focus();
        return;
      }

      var subject = chosen + ' - ' + name;
      var head = ['Name: ' + name, 'Phone: ' + phone, 'Enquiry: ' + chosen, '', ''].join('\r\n');
      var build = function (msg) {
        return 'mailto:industriesvmw@gmail.com?subject=' + encodeURIComponent(subject) +
          '&body=' + encodeURIComponent(head + msg);
      };
      // Some mail apps refuse or cut mailto links much past 2,000 characters
      // (non-Latin text encodes to ~9 characters a letter), so trim the message.
      var LIMIT = 1900;
      var chars = Array.from ? Array.from(message) : message.split('');
      var shortened = false;
      while (build(chars.join('')).length > LIMIT && chars.length) {
        chars = chars.slice(0, Math.floor(chars.length * 0.9));
        shortened = true;
      }
      formStatus.textContent = shortened
        ? 'Your message was too long for an email link, so it was shortened. Your email app should open: paste the rest of your message into the email before sending.'
        : 'Your email app should open with this enquiry ready to send. If it doesn’t, write to industriesvmw@gmail.com or call 98294 24421.';
      window.location.href = build(chars.join(''));
    });

    ['name', 'phone'].forEach(function (key) {
      form.elements[key].addEventListener('input', function () {
        if (this.getAttribute('aria-invalid') === 'true' && this.value.trim()) setError(this, '');
      });
    });
  }

  /* Footer year ---------------------------------------------------------- */
  var year = doc.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
