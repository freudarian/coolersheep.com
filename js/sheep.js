/* ==========================================================================
   Cooler Sheep — behaviour
   Theme, the clickable sheep and a bit of scroll polish.
   ========================================================================== */

(function () {
  "use strict";

  var STORE_THEME = "cs-theme";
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

    function syncSound() {
      muted = read(STORE_MUTE) === "1";
      paint();
    }

    paint();
    window.addEventListener("pageshow", syncSound);
    window.addEventListener("storage", function (event) {
      if (event.key === STORE_MUTE) syncSound();
    });

    btn.addEventListener("click", function () {
      muted = !muted;
      write(STORE_MUTE, muted ? "1" : "0");
      paint();
    });
  }

  /* ------------------------------------------------------- the main sheep */

  function initSheep() {
    var button = document.getElementById("sheep-button");
    var image = document.getElementById("sheep-image");
    var audio = document.getElementById("beeh");

    if (!button || !image) return;

    button.addEventListener("click", function () {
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

    // The hero has no matching menu item, so it clears the previous highlight.
    var hero = document.getElementById("top");
    if (hero) sections.push(hero);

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
