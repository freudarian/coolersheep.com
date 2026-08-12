/* Set the pasture's lighting before first paint, so nowt flashes white.
   Kept in its own file (rather than inline) so a strict
   `script-src 'self'` Content-Security-Policy doesn't block it. */
(function () {
  try {
    var t = localStorage.getItem("cs-theme");
    if (t === "light" || t === "dark") {
      document.documentElement.setAttribute("data-theme", t);
    }
  } catch (e) {}
})();
