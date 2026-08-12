/* ==========================================================================
   Cooler Sheep — behaviour
   Theme, the clickable sheep, milestones, and a bit of scroll polish.
   ========================================================================== */

(function () {
  "use strict";

  var STORE_THEME = "cs-theme";
  var STORE_BEEHS = "cs-beehs";
  var STORE_MUTE = "cs-muted";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------------------------------------------------------------- storage
     Private browsing can make localStorage throw. Never let that break
     the page — fall back to an in-memory object for the session. */

  var memory = {};

  function read(key) {
    try {
      var v = localStorage.getItem(key);
      return v === null ? memory[key] : v;
    } catch (e) {
      return memory[key];
    }
  }

  function write(key, value) {
    memory[key] = value;
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      /* memory copy is enough */
    }
  }

  /* ------------------------------------------------------------------ theme */

  function applyTheme(mode) {
    if (mode === "light" || mode === "dark") {
      document.documentElement.setAttribute("data-theme", mode);
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
  }

  function currentTheme() {
    var stored = read(STORE_THEME);
    if (stored === "light" || stored === "dark") return stored;
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function initTheme() {
    var btn = document.getElementById("theme-toggle");
    if (!btn) return;

    function paint() {
      var isDark = currentTheme() === "dark";
      btn.textContent = isDark ? "☀" : "☾";
      btn.setAttribute(
        "aria-label",
        isDark ? "Switch to the day pasture" : "Switch to the night pasture"
      );
    }

    paint();

    btn.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      write(STORE_THEME, next);
      applyTheme(next);
      paint();
    });
  }

  /* ------------------------------------------------------------------ sound */

  var muted = read(STORE_MUTE) === "1";

  function initSound() {
    var btn = document.getElementById("sound-toggle");
    if (!btn) return;

    function paint() {
      btn.textContent = muted ? "🔇" : "🔊";
      btn.setAttribute("aria-pressed", muted ? "false" : "true");
      btn.setAttribute(
        "aria-label",
        muted ? "Give the sheep its voice back" : "Hush the sheep"
      );
    }

    paint();

    btn.addEventListener("click", function () {
      muted = !muted;
      write(STORE_MUTE, muted ? "1" : "0");
      paint();
    });
  }

  /* ------------------------------------------------------------------ toast */

  var toastTimer;

  function toast(message) {
    var el = document.getElementById("toast");
    if (!el) return;

    el.textContent = message;
    el.classList.add("is-visible");

    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.classList.remove("is-visible");
    }, 3600);
  }

  /* --------------------------------------------------------- stray sheep */

  function releaseSheep(count) {
    if (reduceMotion.matches) return;

    for (var i = 0; i < count; i++) {
      (function (index) {
        window.setTimeout(function () {
          var sheep = document.createElement("img");
          sheep.src = "images/sheep.png";
          sheep.alt = "";
          sheep.className = "stray pixel";
          sheep.style.bottom = 10 + Math.random() * 90 + "px";
          sheep.style.animationDuration = 6 + Math.random() * 5 + "s";
          document.body.appendChild(sheep);
          sheep.addEventListener("animationend", function () {
            sheep.remove();
          });
        }, index * 450);
      })(i);
    }
  }

  /* ------------------------------------------------------- the main sheep */

  var MILESTONES = [
    { at: 10, say: "Ten beehs. Yer gettin' the hang o' this." },
    { at: 25, say: "Five an' twenty. Me throat's a touch dry, mind." },
    { at: 50, say: "Fifty! Half a hundred. Word's spreadin' round the field." },
    { at: 100, say: "A hundred beehs. Yer officially flock now. Welcome." },
    { at: 250, say: "Two hundred an' fifty. Have ya nowt else on today?" },
    { at: 500, say: "Five hundred. I'm honestly a wee bit worried about ya." },
    { at: 1000, say: "A thousand. Ya magnificent, stubborn creature. Beeh." }
  ];

  function initSheep() {
    var button = document.getElementById("sheep-button");
    var image = document.getElementById("sheep-image");
    var counter = document.getElementById("counter");
    var value = document.getElementById("counter-value");
    var audio = document.getElementById("beeh");

    if (!button || !image || !value) return;

    var count = parseInt(read(STORE_BEEHS), 10);
    if (isNaN(count) || count < 0) count = 0;

    var seen = count; /* don't re-announce milestones already passed */

    function paint() {
      value.textContent = count.toLocaleString("en-GB");
      button.setAttribute(
        "aria-label",
        "Beeh at the sheep. " + count + " beehs so far."
      );
    }

    paint();

    button.addEventListener("click", function () {
      count += 1;
      write(STORE_BEEHS, String(count));
      paint();

      if (audio && !muted) {
        /* Seeking throws if the file never loaded (404, or a
           `media-src` CSP blocking it). Never let that stop the jump. */
        try {
          audio.currentTime = 0;
          var played = audio.play();
          if (played && typeof played.catch === "function") {
            played.catch(function (err) {
              console.warn("Cooler Sheep: the beeh would not play.", err);
            });
          }
        } catch (err) {
          console.warn("Cooler Sheep: the beeh would not play.", err);
        }
      }

      if (!reduceMotion.matches) {
        image.classList.remove("jump");
        void image.offsetWidth; /* restart the animation */
        image.classList.add("jump");

        if (counter) {
          counter.classList.remove("is-popped");
          void counter.offsetWidth;
          counter.classList.add("is-popped");
        }
      }

      for (var i = 0; i < MILESTONES.length; i++) {
        var m = MILESTONES[i];
        if (count === m.at && seen < m.at) {
          toast(m.say);
          releaseSheep(Math.min(3 + i, 7));
          break;
        }
      }
    });

    image.addEventListener("animationend", function () {
      image.classList.remove("jump");
    });
  }

  /* --------------------------------------------------------- scroll spy */

  function initScrollSpy() {
    var links = Array.prototype.slice.call(
      document.querySelectorAll(".nav a[href^='#']")
    );
    if (!links.length || !("IntersectionObserver" in window)) return;

    var sections = links
      .map(function (link) {
        return document.querySelector(link.getAttribute("href"));
      })
      .filter(Boolean);

    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          links.forEach(function (link) {
            link.classList.toggle(
              "is-active",
              link.getAttribute("href") === "#" + entry.target.id
            );
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );

    sections.forEach(function (section) {
      spy.observe(section);
    });
  }

  /* ------------------------------------------------------- scroll reveal */

  function initReveal() {
    var items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    if (!("IntersectionObserver" in window) || reduceMotion.matches) {
      Array.prototype.forEach.call(items, function (el) {
        el.classList.add("is-in");
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    Array.prototype.forEach.call(items, function (el) {
      observer.observe(el);
    });
  }

  /* -------------------------------------------------------------- e-mail
     Assembled at runtime so the harvesters get a mouthful of nothing. */

  function initEmail() {
    var user = "support";
    var domain = "coolersheep.com";
    var address = user + "@" + domain;

    Array.prototype.forEach.call(
      document.querySelectorAll("[data-email]"),
      function (el) {
        el.href = "mailto:" + address;
        if (el.hasAttribute("data-email-text")) {
          el.textContent = address;
        }
      }
    );
  }

  /* --------------------------------------------------------------- year */

  function initYear() {
    Array.prototype.forEach.call(
      document.querySelectorAll("[data-year]"),
      function (el) {
        el.textContent = String(new Date().getFullYear());
      }
    );
  }

  /* --------------------------------------------------------------- boot */

  function boot() {
    initTheme();
    initSound();
    initSheep();
    initScrollSpy();
    initReveal();
    initEmail();
    initYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
