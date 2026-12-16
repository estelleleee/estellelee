// Opening sequence, index page only: type the name in the middle of an empty
// page, hold for a beat, then fade the intro away and reveal the site.

(function () {
  var intro = document.getElementById("introScreen");
  var target = document.getElementById("typed");
  if (!intro || !target) return;

  // Each page can set its own typed line with data-text; the home page falls
  // back to the name.
  var NAME = intro.dataset.text || "estelle lee";
  var DURATION = intro.dataset.text ? Math.max(900, NAME.length * 90) : 1500;
  var HOLD = 620; // ms the finished line stays before the fade

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var revealed = false;
  var started = false;
  var stepTimer = null;
  var holdTimer = null;
  var autoTimer = null;

  function reveal() {
    if (revealed) return;
    revealed = true;
    window.clearTimeout(stepTimer);
    window.clearTimeout(holdTimer);
    window.clearTimeout(autoTimer);
    window.removeEventListener("pointerdown", onPress);
    window.removeEventListener("keydown", onPress);
    intro.classList.add("is-hidden");
    intro.setAttribute("aria-hidden", "true");
    window.setTimeout(function () {
      intro.hidden = true;
    }, 620);
  }

  if (reduced) {
    target.textContent = NAME;
    reveal();
    return;
  }

  var perChar = DURATION / NAME.length;
  var i = 0;
  var started = false;

  // Browsers block sound until the visitor clicks or taps. Ask for one click
  // first, so the opening can be heard. If nobody clicks, start anyway after a
  // short pause, without sound.
  var hint = document.createElement("span");
  hint.className = "intro-hint";
  hint.textContent = "click to begin";
  intro.appendChild(hint);

  function start() {
    if (started || revealed) return;
    started = true;
    window.clearTimeout(autoTimer);
    intro.classList.add("is-typing");
    requestAnimationFrame(function () {
      stepTimer = window.setTimeout(step, perChar);
    });
  }

  // First press starts the typing (it also unlocks sound). A press while the
  // name is typing skips the rest and shows the page right away.
  function onPress() {
    if (revealed) return;
    if (!started) start();
    else reveal();
  }

  window.addEventListener("pointerdown", onPress);
  window.addEventListener("keydown", onPress);
  autoTimer = window.setTimeout(start, 3000);

  function step() {
    if (revealed) return;
    i += 1;
    target.textContent = NAME.slice(0, i);
    // one mechanical click per letter, on the same beat as the letter appears
    if (window.siteSound) {
      window.siteSound.play(NAME.charAt(i - 1) === " " ? "space" : "tick");
    }
    if (i < NAME.length) {
      stepTimer = window.setTimeout(step, perChar);
    } else {
      holdTimer = window.setTimeout(reveal, HOLD);
    }
  }
})();

// Home hero photos: full screen at the top, then they get shorter as the
// page scrolls, so the text below comes up under them.
(function () {
  var hero = document.getElementById("hero");
  if (!hero) return;

  var bar = document.querySelector(".topbar");
  var ticking = false;

  function update() {
    ticking = false;
    var vh = window.innerHeight;
    var scroll = window.scrollY || window.pageYOffset || 0;
    var min = vh * (window.innerWidth <= 640 ? 0.66 : 0.58);
    var h = Math.max(min, vh - scroll);
    hero.style.height = h + "px";
    if (bar) bar.classList.toggle("is-solid", scroll > vh - 90);
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
})();

// Keep the footer year current.
(function () {
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
