// Projects page: a filter bar that drops down, and a slide-over drawer with the
// full entry for whichever project is clicked.

(function () {
  var PROJECTS = {
    book: {
      kicker: "writing",
      title: "no one told me",
      tag: "(published book)",
      body: [
        "this is a special book, not because i wrote it, but because it documents 15 years of my life. the book is merely a collection of scraps from a 6-year-old's picture diary to a 15-year-old's venting journal. i wrote psychology at a level for students to understand: the mechanics of attention, memory, and decision making, written in plain language.",
        "100% of the proceeds are donated to saigonchildren to support youth education in vietnam and copies live in the ssis library."
      ],
      link: {
        href: "https://www.amazon.com/One-Told-Everything-Friendships-Relationships-ebook/dp/B0H8T7K9D6",
        label: "see the book \u2197",
        external: true
      }
    },
    redesign: {
      kicker: "website",
      title: "cognitive ux/ui redesign",
      tag: "(summer 2027)",
      body: [
        "over summer '27 i will be interning at kv communication to redesign their homepage.",
        "i will be documenting the journey along the way and publishing a final case study including the screen-by-screen teardown, the redesign, and what the changes did to how people moved through the site."
      ],
      link: { href: "case-study.html", label: "read full case study \u2192", external: false }
    },
    think: {
      kicker: "film & media",
      title: "think with lee",
      tag: "(shorts and video)",
      body: [
        "educational psychology short videos on instagram. i realized i spend more attention on short-form videos than long ones, which led me to create my own account with one goal in mind: help individuals achieve their full potential in school."
      ],
      link: {
        href: "https://instagram.com/thinkwithlee",
        label: "think with lee on insta \u2197",
        external: true
      }
    }
  };

  // ---------------------------------------------------------------- filter bar

  var filter = document.getElementById("filter");
  var toggle = document.getElementById("filterToggle");
  var current = document.getElementById("filterCurrent");
  var options = [].slice.call(document.querySelectorAll(".filter-option"));
  var projects = [].slice.call(document.querySelectorAll(".project-list .project"));

  function setFilter(kind, label) {
    projects.forEach(function (item) {
      var show = kind === "all" || item.dataset.category === kind;
      item.classList.toggle("is-filtered", !show);
    });
    options.forEach(function (btn) {
      var on = btn.dataset.filter === kind;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (current) current.textContent = label;
  }

  function closeBar() {
    if (!filter || !toggle) return;
    filter.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  }

  function openBar() {
    if (!filter || !toggle) return;
    filter.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
  }

  if (toggle) {
    toggle.addEventListener("click", function () {
      if (filter.classList.contains("is-open")) closeBar();
      else openBar();
    });
  }

  options.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setFilter(btn.dataset.filter, btn.textContent.trim());
      closeBar();
    });
  });

  // ------------------------------------------------------------- slide-over

  var drawer = document.getElementById("projectDrawer");
  var backdrop = document.getElementById("drawerBackdrop");
  var closeBtn = document.getElementById("drawerClose");
  var elKicker = document.getElementById("drawerKicker");
  var elTitle = document.getElementById("drawerTitle");
  var elTag = document.getElementById("drawerTag");
  var elBody = document.getElementById("drawerBody");
  var elLink = document.getElementById("drawerLink");
  var lastFocused = null;
  var open = false;

  function openDrawer(id) {
    var p = PROJECTS[id];
    if (!p || !drawer) return;

    elKicker.textContent = p.kicker;
    elTitle.textContent = p.title;
    elTag.textContent = p.tag;

    elBody.innerHTML = "";
    p.body.forEach(function (text) {
      var par = document.createElement("p");
      par.textContent = text;
      elBody.appendChild(par);
    });

    elLink.textContent = p.link.label;
    elLink.setAttribute("href", p.link.href);
    if (p.link.external) {
      elLink.setAttribute("target", "_blank");
      elLink.setAttribute("rel", "noopener");
    } else {
      elLink.removeAttribute("target");
      elLink.removeAttribute("rel");
    }

    lastFocused = document.activeElement;
    open = true;
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    backdrop.classList.add("is-open");
    document.body.classList.add("drawer-open");
    if (closeBtn) closeBtn.focus();
  }

  function closeDrawer() {
    if (!open) return;
    open = false;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    backdrop.classList.remove("is-open");
    document.body.classList.remove("drawer-open");
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  [].slice.call(document.querySelectorAll(".project-open")).forEach(function (btn) {
    btn.addEventListener("click", function () {
      openDrawer(btn.dataset.project);
    });
  });

  if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
  if (backdrop) backdrop.addEventListener("click", closeDrawer);

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && open) closeDrawer();
  });

  // start on "all"
  setFilter("all", "all");
})();
