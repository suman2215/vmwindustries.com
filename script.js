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
      slides.forEach(function (s, j) { s.classList.toggle('is-front', j === i); });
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

  // no hover on touch screens: the same effects run from scrolling and taps
  var touch = window.matchMedia('(hover: none), (pointer: coarse)');

  /* Waste-to-metal pictures: hover, focus, tap, or (touch) scroll ---------- */
  var previews = [];
  Array.prototype.forEach.call(doc.querySelectorAll('.swap'), function (card) {
    var pic = card.querySelector('.swap-pic');
    var btn = card.querySelector('.swap-btn');
    var text = card.querySelector('.swap-btn-t');
    var pinned = false;
    var chosen = false;
    var show = function (out) {
      card.classList.toggle('is-out', out);
      text.textContent = out ? 'See what goes in' : 'See what comes out';
    };
    // hover previews; a click or tap holds the picture where it is
    pic.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') show(true); });
    pic.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') show(pinned); });
    btn.addEventListener('click', function () {
      // always do what the label says
      chosen = true;
      pinned = !card.classList.contains('is-out');
      show(pinned);
    });
    // scrolling plays the change once a picture is well in view, until it's tapped
    previews.push(function (vh, order) {
      if (chosen) return;
      var r = pic.getBoundingClientRect();
      var mid = (r.top + r.height / 2) / vh;
      var out = card.classList.contains('is-out');
      if (!out && mid < 0.54 - order * 0.05) show(true);
      else if (out && mid > 0.72) show(false);
    });
  });

  /* Scroll-driven motion --------------------------------------------------
     Everything below only runs when motion is welcome. `.anim` on <html>
     switches the stylesheet from its still layout to the moving one. */
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var ramp = function (p, a, b) { return clamp((p - a) / (b - a)); };
  var ease = function (t) { return t * t * (3 - 2 * t); };

  var tear = doc.querySelector('.tear');
  var line = doc.querySelector('.line');
  var lineTrack = doc.querySelector('.line-track');
  var stops = Array.prototype.slice.call(doc.querySelectorAll('.stop'));
  var swaps = Array.prototype.slice.call(doc.querySelectorAll('.swap'));
  var steps = doc.querySelector('.steps');
  var stepItems = Array.prototype.slice.call(doc.querySelectorAll('.steps li'));
  var build = doc.querySelector('.build-frame');
  var spectrum = doc.querySelector('.spectrum');
  var field = doc.querySelector('.ipo');
  var fieldImg = doc.querySelector('.ipo-img');
  var beats = Array.prototype.slice.call(doc.querySelectorAll('.beat'));
  var parts = Array.prototype.slice.call(doc.querySelectorAll('.part'));
  var headerH = 72;
  var panDistance = 0;
  var stopW = 0;
  var tearPin = doc.querySelector('.tear-pin');
  var linePin = doc.querySelector('.line-pin');
  var packs = doc.querySelector('.carousel-track');
  // must match the "don't pin" query in the stylesheet
  var unpinned = window.matchMedia('(max-height: 260px), (max-height: 490px) and (max-width: 559px), (max-height: 540px) and (max-width: 339px)');
  var set = function (el, name, value) { el.style.setProperty(name, value); };
  var num = function (n) { return n.toFixed(4); };
  // how far an element has travelled up the screen: 0 entering, 1 leaving
  var travel = function (r, vh) { return clamp((vh - r.top) / (vh + r.height)); };

  function drawTear(vh) {
    if (unpinned.matches) {
      ['--e', '--f', '--g', '--b1', '--b2', '--b3', '--d2'].forEach(function (n) { tear.style.removeProperty(n); });
      beats.forEach(function (el) { el.classList.remove('is-off'); });
      return;
    }
    var r = tear.getBoundingClientRect();
    if (r.bottom < 0) return;
    var p = clamp((headerH - r.top) / (r.height - tearPin.offsetHeight));
    var e = ease(ramp(p, 0.05, 0.36));
    var g = ease(ramp(p, 0.6, 0.8));
    set(tear, '--e', num(e));
    set(tear, '--f', num(ease(ramp(p, 0.54, 0.72))));
    set(tear, '--g', num(g));
    var b = [1 - ramp(p, 0.09, 0.17), Math.min(ramp(p, 0.19, 0.27), 1 - ramp(p, 0.54, 0.6)), ramp(p, 0.7, 0.79)];
    set(tear, '--b1', num(b[0]));
    set(tear, '--b2', num(b[1]));
    set(tear, '--b3', num(b[2]));
    set(tear, '--d2', p > 0.4 ? '-1' : '1');
    beats.forEach(function (el, i) { el.classList.toggle('is-off', b[i] < 0.5); });
    parts.forEach(function (el, i) { el.classList.toggle('is-on', p > 0.25 + i * 0.03 && p < 0.56); });
  }

  function drawLine(vh) {
    var r = line.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) return;
    if (line.classList.contains('is-pan')) {
      var p = clamp((headerH - r.top) / (r.height - linePin.offsetHeight));
      var x = -p * panDistance;
      var here = Math.min(stops.length - 1, Math.floor(p * stops.length));
      if (line.classList.contains('is-narrow')) {
        // rest at each machine, then roll on to the next
        var last = stops.length - 1;
        var leg = Math.min(last - 1, Math.floor(p * last));
        var at = leg + ease(ramp(p * last - leg, 0.2, 0.8));
        here = Math.round(at);
        x = Math.min(0, Math.max(window.innerWidth - stopW * stops.length, window.innerWidth / 2 - stopW * (at + 0.5)));
      }
      set(lineTrack, '--x', x.toFixed(1) + 'px');
      stops.forEach(function (s, i) { s.classList.toggle('is-here', i === here); });
    } else {
      stops.forEach(function (s) {
        set(s, '--pan', ((0.5 - travel(s.getBoundingClientRect(), vh)) * 13).toFixed(2) + '%');
      });
    }
  }

  function drawRest(vh) {
    var wide = window.innerWidth > 1080 && !touch.matches;
    if (touch.matches) {
      // side by side they follow one another; stacked they each wait their turn
      var row = window.innerWidth > 699;
      previews.forEach(function (play, i) { play(vh, row ? i : 0); });
      if (packs) {
        var pr = packs.getBoundingClientRect();
        packs.classList.toggle('is-near', pr.top < vh * 0.55 && pr.bottom > vh * 0.3);
      }
    }
    swaps.forEach(function (el) {
      var r = el.parentNode.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var k = Number(el.getAttribute('data-drift'));
      set(el, '--drift', wide ? ((1 - ease(ramp(travel(r, vh), 0, 0.36))) * k * 90).toFixed(1) + 'px' : '0px');
    });
    if (steps) {
      var s = ramp(vh - steps.getBoundingClientRect().top, vh * 0.15, vh * 0.62);
      set(steps, '--s', num(s));
      stepItems.forEach(function (li, i) { li.classList.toggle('is-done', s >= (i / stepItems.length) + 0.01); });
    }
    if (build) set(build, '--e', num(1 - ease(ramp(travel(build.getBoundingClientRect(), vh), 0.22, 0.52))));
    if (spectrum) set(spectrum, '--na', num(ease(ramp(travel(spectrum.getBoundingClientRect(), vh), 0.24, 0.44))));
    if (field && fieldImg) {
      var f = field.getBoundingClientRect();
      if (f.bottom > 0 && f.top < vh) set(fieldImg, '--py', ((travel(f, vh) - 0.5) * 24).toFixed(2) + '%');
    }
  }

  var moving = false;
  var queued = false;
  function draw() {
    queued = false;
    if (!moving) return;
    var vh = window.innerHeight;
    if (tear) drawTear(vh);
    if (line) drawLine(vh);
    drawRest(vh);
  }
  function queue() {
    if (queued || !moving) return;
    queued = true;
    window.requestAnimationFrame(draw);
  }
  function measure() {
    if (!moving) return;
    var head = doc.querySelector('.site-header');
    if (head) headerH = head.offsetHeight;
    if (line && lineTrack) {
      // hold the page's length while testing, or the browser may lose the reader's place
      line.style.minHeight = line.offsetHeight + 'px';
      line.classList.add('is-pan');
      set(line, '--vw', root.clientWidth + 'px');
      // the screen height with a phone's toolbar showing: unlike innerHeight, it
      // stays the same when the toolbar hides, so the layout can't switch mid-scroll
      var screenH = linePin.offsetHeight + headerH;
      var narrow = window.innerWidth <= 860 || screenH < 580 || screenH > window.innerWidth;
      var low = screenH < 580 && window.innerWidth >= 560;
      line.classList.toggle('is-narrow', narrow);
      line.classList.toggle('is-low', low);
      // large text or a short window: if the words would be cut off, don't pin
      var lineHead = doc.querySelector('.line-head');
      var pan = lineHead.offsetHeight + lineTrack.offsetHeight + (narrow ? 12 : 24) <= linePin.clientHeight;
      line.classList.toggle('is-pan', pan);
      line.classList.toggle('is-narrow', pan && narrow);
      line.classList.toggle('is-low', pan && low);
      if (pan) {
        stopW = stops[0].offsetWidth;
        panDistance = Math.max(0, stopW * stops.length - window.innerWidth);
        // measured from the pin, not the window, so a phone's address bar can't change it
        line.style.height = Math.round((narrow ? Math.max(stopW, 340) * 4.4 : panDistance) + linePin.offsetHeight) + 'px';
      } else {
        line.style.height = '';
      }
      line.style.minHeight = '';
    }
    queue();
  }

  var arrivals = Array.prototype.slice.call(doc.querySelectorAll('[data-in]'));
  var watcher = null;
  function startMotion() {
    if (moving || !('IntersectionObserver' in window)) return;
    moving = true;
    root.classList.add('anim');
    watcher = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting && en.boundingClientRect.top > 0) return;
        en.target.classList.add('is-in');
        watcher.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -14% 0px' });
    arrivals.forEach(function (el) { watcher.observe(el); });
    measure();
    draw();
    // text wraps differently once the web fonts arrive, so check the fit again
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(measure);
  }
  function stopMotion() {
    moving = false;
    root.classList.remove('anim');
    if (watcher) watcher.disconnect();
    if (line) { line.classList.remove('is-pan', 'is-narrow', 'is-low'); line.style.height = ''; }
    [tear, build, spectrum, steps].forEach(function (el) { if (el) el.removeAttribute('style'); });
  }
  if (!reduceMotion.matches) startMotion();
  if (reduceMotion.addEventListener) {
    reduceMotion.addEventListener('change', function () { if (reduceMotion.matches) stopMotion(); else startMotion(); });
  }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);

  // Tabbing to a button inside a faded-out panel scrolls to where it shows
  if (tear) tear.addEventListener('focusin', function (e) {
    var beat = e.target.closest('.beat');
    if (!moving || !beat || !beat.classList.contains('is-off')) return;
    var at = [0, 0.45, 0.9][beats.indexOf(beat)];
    var top = tear.getBoundingClientRect().top + window.pageYOffset - headerH;
    window.scrollTo(0, top + at * (tear.offsetHeight - tearPin.offsetHeight));
  });

  if (build) build.addEventListener('click', function () {
    if (touch.matches && moving) build.classList.toggle('is-open');
  });

  // Photos of the engraved lids zoom toward the pointer, or where you tap
  Array.prototype.forEach.call(doc.querySelectorAll('.loupe'), function (el) {
    var aim = function (e) {
      var r = el.getBoundingClientRect();
      set(el, '--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      set(el, '--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    };
    el.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') aim(e); });
    el.addEventListener('click', function (e) {
      if (!el.classList.contains('is-zoomed')) aim(e);
      if (!touch.matches) return;
      el.classList.toggle('is-zoomed');
    });
  });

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
      var topics = Array.prototype.map.call(form.elements.topic.options, function (o) { return o.value; });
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
        return 'mailto:enquiries@vmwindustries.com?subject=' + encodeURIComponent(subject) +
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
        : 'Your email app should open with this enquiry ready to send. If it doesn’t, write to enquiries@vmwindustries.com or call 98294 24421.';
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
