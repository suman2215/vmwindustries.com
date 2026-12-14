/* Runs before first paint: mark JS as available, apply a saved theme choice,
   and hide the page if another site has framed it. */
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  // Clickjacking defence. GitHub Pages cannot send X-Frame-Options or
  // frame-ancestors, and browsers block a framed page from navigating the top
  // window, so hide the content instead (styles.css: .is-framed).
  if (window.top !== window.self) root.classList.add('is-framed');
  try {
    var saved = localStorage.getItem('vmw-theme');
    if (saved === 'light' || saved === 'dark') root.setAttribute('data-theme', saved);
  } catch (e) { /* storage blocked: follow the system theme */ }
})();
