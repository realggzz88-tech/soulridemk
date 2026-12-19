(function () {
  var script = document.currentScript;
  var src = script && script.getAttribute("src") ? script.getAttribute("src") : "";
  var base = src.replace(/hero-boot\.js$/, "");
  if (base.slice(-1) !== "/") base += "/";
  var path = location.pathname;
  if (path.indexOf(base) === 0) path = path.slice(base.length);
  path = path.replace(/\/index\.html$/, "").replace(/^\/+|\/+$/g, "");

  var lang = "mk";
  try {
    if (localStorage.getItem("soulride.lang") === "en") lang = "en";
  } catch (e) {}
  document.documentElement.lang = lang;

  var hero = document.getElementById("boot-hero");
  var copy = document.getElementById("boot-copy");

  function preloadImage(href) {
    var link = document.createElement("link");
    link.rel = "preload";
    link.as = "image";
    link.href = href;
    link.setAttribute("fetchpriority", "high");
    document.head.appendChild(link);
  }

  function preloadChunk(name) {
    var chunks = window.__SOULRIDE_CHUNKS__ || {};
    var href = chunks[name];
    if (!href) return;
    var link = document.createElement("link");
    link.rel = "modulepreload";
    link.href = href;
    document.head.appendChild(link);
  }

  if (path === "") {
    if (lang === "en" && copy) {
      var title = document.getElementById("hero-title");
      if (title) title.textContent = "Rides you remember";
      var links = copy.querySelectorAll("a");
      if (links[0]) links[0].textContent = "Explore routes";
      if (links[1]) links[1].textContent = "Open your passport";
    }
    return;
  }

  if (hero) hero.remove();
  if (copy) copy.remove();

  if (path === "spots") {
    var heading = document.createElement("h1");
    heading.id = "boot-spots-title";
    heading.textContent = lang === "en" ? "Explore spots" : "Истражи ги местата";
    heading.style.cssText =
      "position:absolute;z-index:2;top:7.5rem;left:1rem;right:1rem;margin:0;text-align:center;font-family:Inter,system-ui,sans-serif;font-weight:700;font-size:2.25rem;line-height:1.1;color:#fff";
    document.body.appendChild(heading);
  }

  if (path === "routes") {
    preloadImage(base + "img/routes/eastern-waterfalls-loop.webp");
    preloadChunk("routes");
  }

  var routeHero = {
    "eastern-waterfalls-loop": "img/routes/eastern-waterfalls-loop/01-480.webp",
    "western-lakes-tour": "img/routes/western-lakes-tour/01-480.webp",
    "central-canyon-ride": "img/routes/central-canyon-ride/01-480.webp",
    "northern-mountain-pass": "img/routes/northern-mountain-pass/02-480.webp",
    "southern-winery-escape": "img/routes/southern-winery-escape/01-480.webp",
    "pelister-peaks-hike": "img/routes/pelister-peaks-hike/02-480.webp",
    "prespa-hidden-shores": "img/routes/prespa-hidden-shores/02-480.webp",
  };
  if (path.indexOf("routes/") === 0) {
    var routeId = path.slice("routes/".length);
    var heroSrc = routeHero[routeId];
    if (heroSrc) {
      preloadImage(base + heroSrc);
      var bootHero = document.createElement("img");
      bootHero.id = "boot-route-hero";
      bootHero.src = base + heroSrc;
      bootHero.alt = "";
      bootHero.width = 480;
      bootHero.height = 360;
      bootHero.setAttribute("fetchpriority", "high");
      document.body.insertBefore(bootHero, document.getElementById("root"));
    }
    preloadChunk("routeDetail");
  }

  if (path === "signup" || path === "login") {
    preloadChunk("auth");
  }

  if (path === "signup") {
    var passport = document.createElement("div");
    passport.id = "boot-signup";
    passport.innerHTML =
      '<div class="passport-book leather grain"><p class="passport-title">' +
      (lang === "en" ? "RIDER PASSPORT" : "ПАСОШ НА ВОЗАЧ") +
      '</p><p class="vintage-note" style="margin-top:8px;color:#D6C3A5">' +
      (lang === "en" ? "Your journey. Your stamps." : "Твоето патување. Твоите печати.") +
      "</p></div>";
    document.body.insertBefore(passport, document.getElementById("root"));
  }
})();
