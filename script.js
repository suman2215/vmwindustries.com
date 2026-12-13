(function () {
  // Mobile navigation
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? 'Close' : 'Menu';
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.textContent = 'Menu';
      }
    });
  }

  // Links that preselect the enquiry topic
  var topic = document.getElementById('f-topic');
  document.querySelectorAll('[data-topic]').forEach(function (link) {
    link.addEventListener('click', function () {
      if (topic) topic.value = link.getAttribute('data-topic');
    });
  });

  // Enquiry form: opens the visitor's email app with the message filled in
  var form = document.getElementById('enquiry');
  var status = form ? form.querySelector('.form-status') : null;
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.elements.name;
      var phone = form.elements.phone;
      var missing = [];
      [name, phone].forEach(function (f) {
        var empty = !f.value.trim();
        f.setAttribute('aria-invalid', empty ? 'true' : 'false');
        if (empty) missing.push(f.id === 'f-name' ? 'your name' : 'a phone number');
      });
      if (missing.length) {
        status.textContent = 'Add ' + missing.join(' and ') + ' so we can reply.';
        (name.value.trim() ? phone : name).focus();
        return;
      }
      var subject = form.elements.topic.value + ' - ' + name.value.trim();
      var body = [
        'Name: ' + name.value.trim(),
        'Phone: ' + phone.value.trim(),
        'Enquiry: ' + form.elements.topic.value,
        '',
        form.elements.message.value.trim()
      ].join('\n');
      window.location.href = 'mailto:industriesvmw@gmail.com?subject=' +
        encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      status.textContent = 'Your email app should open with this enquiry ready to send. If it doesn’t, write to industriesvmw@gmail.com or call 98294 24421.';
    });
  }

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
