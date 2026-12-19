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
  var title = document.getElementById("boot-title");

  if (path === "") {
    if (hero) {
      hero.setAttribute(
        "alt",
        lang === "en" ? "A road at sunset through the mountains" : "Пат на зајдисонце низ планини",
      );
    }
    if (title && lang === "en") {
      title.innerHTML = 'The forgotten<br /><span class="relative">roads</span>';
    }
    return;
  }

  if (hero) hero.remove();
  if (title) title.remove();

  if (path === "spots") {
    var heading = document.createElement("h1");
    heading.id = "boot-spots-title";
    heading.textContent = lang === "en" ? "Explore spots" : "Истражи ги местата";
    heading.style.cssText =
      "position:absolute;z-index:2;top:7.5rem;left:1rem;right:1rem;margin:0;text-align:center;font-family:Inter,system-ui,sans-serif;font-weight:700;font-size:2.25rem;line-height:1.1;color:#fff";
    document.body.appendChild(heading);
  }
})();
