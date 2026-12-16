(function () {
  var root = document.documentElement;
  var btns = document.querySelectorAll(".textsize button");

  function apply(size) {
    if (size === "large" || size === "largest") {
      root.setAttribute("data-text", size);
    } else {
      root.removeAttribute("data-text");
      size = "default";
    }
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute("aria-pressed", btns[i].getAttribute("data-size") === size ? "true" : "false");
    }
    try { localStorage.setItem("bis-text", size); } catch (e) {}
  }

  for (var i = 0; i < btns.length; i++) {
    btns[i].addEventListener("click", function () {
      apply(this.getAttribute("data-size"));
    });
  }
  apply(root.getAttribute("data-text") || "default");

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute("href").slice(1);
    var t = id && document.getElementById(id);
    if (t && id !== "top") {
      if (!t.hasAttribute("tabindex")) t.setAttribute("tabindex", "-1");
      setTimeout(function () { t.focus({ preventScroll: true }); }, 0);
    }
  });

  var factEl = document.getElementById("fun-fact-text");
  var factsNode = document.getElementById("fun-facts-data");
  if (factEl && factsNode) {
    var facts = [];
    try { facts = JSON.parse(factsNode.textContent); } catch (e) { facts = []; }
    if (facts.length) {
      var now = new Date();
      var start = new Date(now.getFullYear(), 0, 0);
      var day = Math.floor((now - start) / 86400000);
      var item = facts[day % facts.length];
      factEl.textContent = item.text || item;
    } else {
      factEl.textContent = "A space fact will appear here.";
    }
  }

  var field = document.getElementById("star-field");
  var live = document.getElementById("star-live");
  if (field && live) {
    var stars = field.querySelectorAll("button[data-star]");
    function countLit() {
      var n = 0;
      for (var s = 0; s < stars.length; s++) {
        if (stars[s].getAttribute("aria-pressed") === "true") n++;
      }
      return n;
    }
    function announce() {
      var n = countLit();
      if (n === 0) live.textContent = "No stars are lit yet.";
      else if (n === 1) live.textContent = "1 star is shining.";
      else live.textContent = n + " stars are shining.";
    }
    for (var s = 0; s < stars.length; s++) {
      stars[s].addEventListener("click", function () {
        var on = this.getAttribute("aria-pressed") === "true";
        var next = !on;
        this.setAttribute("aria-pressed", next ? "true" : "false");
        var num = this.getAttribute("data-star");
        this.setAttribute("aria-label", next ? "Star " + num + ", lit" : "Star " + num + ", not lit");
        announce();
      });
    }
  }


  // Mark JS as available so reveal-on-scroll CSS can run safely
  root.classList.add("js");

  var reduce = false;
  try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}

  var sections = document.querySelectorAll("main > section");
  if (!reduce) {
    for (var r = 0; r < sections.length; r++) {
      if (!sections[r].classList.contains("hero")) sections[r].classList.add("reveal");
    }
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        for (var e = 0; e < entries.length; e++) {
          if (entries[e].isIntersecting) {
            entries[e].target.classList.add("in");
            io.unobserve(entries[e].target);
          }
        }
      }, { threshold: 0.12 });
      var reveals = document.querySelectorAll(".reveal");
      for (var v = 0; v < reveals.length; v++) io.observe(reveals[v]);
    } else {
      var reveals2 = document.querySelectorAll(".reveal");
      for (var v2 = 0; v2 < reveals2.length; v2++) reveals2[v2].classList.add("in");
    }
    // Fallback so no section stays hidden if the observer misses it
    setTimeout(function () {
      var leftover = document.querySelectorAll(".reveal:not(.in)");
      for (var i = 0; i < leftover.length; i++) leftover[i].classList.add("in");
    }, 2000);
  }

  // Highlight the in-page nav item for the section in view
  var navLinks = document.querySelectorAll("nav.primary a[href^='#']");
  if ("IntersectionObserver" in window && navLinks.length) {
    var byId = {};
    for (var n = 0; n < navLinks.length; n++) {
      byId[navLinks[n].getAttribute("href").slice(1)] = navLinks[n];
    }
    var navIo = new IntersectionObserver(function (entries) {
      for (var e = 0; e < entries.length; e++) {
        if (!entries[e].isIntersecting) continue;
        var id = entries[e].target.id;
        if (!byId[id]) continue;
        for (var n = 0; n < navLinks.length; n++) navLinks[n].removeAttribute("aria-current");
        byId[id].setAttribute("aria-current", "true");
      }
    }, { rootMargin: "-40% 0px -50% 0px", threshold: 0 });
    for (var id in byId) {
      var el = document.getElementById(id);
      if (el) navIo.observe(el);
    }
  }

  // Play a guitar moment: hook a play/pause button here once a verified
  // clip of Les playing exists (copy a 15–30s excerpt into audio/, never
  // autoplay, never modify the radio-archive original). Left out for now.
})();
