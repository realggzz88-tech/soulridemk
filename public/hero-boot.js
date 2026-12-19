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
})();
