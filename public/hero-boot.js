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

  var passportBoot = document.getElementById("boot-passport");
  if (path === "profile" && passportBoot && lang === "en") {
    var bootTitle = passportBoot.querySelector(".passport-title");
    var bootNote = passportBoot.querySelector(".vintage-note");
    if (bootTitle) bootTitle.textContent = "RIDER PASSPORT";
    if (bootNote) bootNote.textContent = "Your journey. Your stamps.";
    var bootStamps = passportBoot.querySelectorAll(".ink-stamp");
    var bootNames = passportBoot.querySelectorAll(".ink-stamp span");
    var enPlaces = ["Ohrid", "Mavrovo", "Matka", "Pelister", "Kokino"];
    ["OHRID", "MAVROVO", "MATKA", "PELISTER", "KOKINO"].forEach(function (name, index) {
      if (bootNames[index]) bootNames[index].textContent = name;
      if (bootStamps[index]) bootStamps[index].setAttribute("aria-label", enPlaces[index] + ", not stamped yet");
    });
    var count = passportBoot.querySelector(".leather-wallet__count");
    if (count) count.textContent = "0 of 5 stamps";
    var earn = document.getElementById("boot-passport-earn");
    var signin = document.getElementById("boot-passport-signin");
    if (earn) earn.textContent = "A stamp is earned when you check in at a place.";
    if (signin) signin.textContent = "Sign in";
    var ride = document.getElementById("boot-passport-ride");
    var checkin = document.getElementById("boot-passport-checkin");
    var stampStep = document.getElementById("boot-passport-stamp");
    if (ride) ride.textContent = "Ride";
    if (checkin) checkin.textContent = "Check in at the place";
    if (stampStep) stampStep.textContent = "Get the stamp";
  } else if (passportBoot && path !== "profile") {
    passportBoot.remove();
  }

  var signupBoot = document.getElementById("boot-signup");
  if (path === "signup" && signupBoot) {
    var signupHeading = signupBoot.querySelector("h1");
    var lead = signupBoot.querySelector(".boot-lead");
    if (signupHeading) signupHeading.textContent = lang === "en" ? "Join the ride" : "Приклучи се на возењето";
    if (lead) lead.textContent = lang === "en" ? "Start your journey with soul" : "Започни го твоето патување со душа";
    var passportTitle = signupBoot.querySelector(".passport-title");
    var subtitle = signupBoot.querySelector(".vintage-note");
    if (passportTitle) passportTitle.textContent = lang === "en" ? "RIDER PASSPORT" : "ПАСОШ НА ВОЗАЧ";
    if (lang === "en") {
      var stamps = signupBoot.querySelectorAll(".stamp");
      var names = ["OHRID", "MAVROVO", "MATKA", "PELISTER", "KOKINO"];
      stamps.forEach(function (stamp, index) { stamp.textContent = names[index] || stamp.textContent; });
    }
    if (subtitle) subtitle.textContent = lang === "en" ? "Your journey. Your stamps." : "Твоето патување. Твоите печати.";
    var note = document.getElementById("boot-signup-note");
    if (note) {
      note.textContent =
        lang === "en"
          ? "Every account gets a vintage rider passport. Collect stamps from the places you ride."
          : "Секоја сметка добива винтиџ пасош на возач. Собирај печати од местата што ги возиш.";
    }
    signupBoot.hidden = false;
  } else if (signupBoot) {
    signupBoot.remove();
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
    preloadImage(base + "img/routes/eastern-waterfalls-loop-480.webp");
    preloadChunk("routes");
    var routesBoot = document.getElementById("boot-routes") || document.createElement("div");
    routesBoot.id = "boot-routes";
    routesBoot.innerHTML =
      "<h1>" +
      (lang === "en" ? "All routes" : "Сите рути") +
      "</h1><p>" +
      (lang === "en"
        ? "The road remembers the rider who rides with heart"
        : "Патот го памети оној што вози со срце") +
      "</p>";
    if (!routesBoot.parentNode) document.body.insertBefore(routesBoot, document.getElementById("root"));
    var routesImage = document.getElementById("boot-routes-image");
    if (!routesImage) {
      routesImage = document.createElement("img");
      routesImage.id = "boot-routes-image";
      routesImage.src = base + "img/routes/eastern-waterfalls-loop-480.webp";
      routesImage.alt = "";
      routesImage.width = 480;
      routesImage.height = 360;
      routesImage.setAttribute("fetchpriority", "high");
      document.body.insertBefore(routesImage, document.getElementById("root"));
    }
    ["boot-routes", "boot-routes-image"].forEach(function (id) {
      var nodes = document.querySelectorAll('[id="' + id + '"]');
      for (var nodeIndex = 1; nodeIndex < nodes.length; nodeIndex += 1) nodes[nodeIndex].remove();
    });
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
      if (!document.getElementById("boot-route-hero")) {
        var bootHero = document.createElement("img");
        bootHero.id = "boot-route-hero";
        bootHero.src = base + heroSrc;
        bootHero.alt = "";
        bootHero.width = 480;
        bootHero.height = 360;
        bootHero.setAttribute("fetchpriority", "high");
        document.body.insertBefore(bootHero, document.getElementById("root"));
      }
    }
    preloadChunk("routeDetail");
  }

  if (path === "signup" || path === "login") {
    preloadChunk("auth");
  }
})();
