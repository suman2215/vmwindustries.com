/* Runs before first paint: mark JS as available, apply a saved theme choice,
   switch to the moving layout, and hide the page if another site has framed it. */
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  // The moving layout has to be in place before the first paint, or the opening
  // section jumps as it loads.
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.classList.add('anim');
  }
  // If script.js never arrives, go back to the complete page that needs no script.
  window.addEventListener('load', function () {
    if (!root.hasAttribute('data-ready')) root.classList.remove('js', 'anim');
  });
  // Clickjacking defence. GitHub Pages cannot send X-Frame-Options or
  // frame-ancestors, and browsers block a framed page from navigating the top
  // window, so hide the content instead (styles.css: .is-framed).
  if (window.top !== window.self) root.classList.add('is-framed');
  try {
    var saved = localStorage.getItem('vmw-theme');
    if (saved === 'light' || saved === 'dark') root.setAttribute('data-theme', saved);
  } catch (e) { /* storage blocked: follow the system theme */ }
})();
