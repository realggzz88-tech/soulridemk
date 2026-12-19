(function () {
  var script = document.currentScript;
  var src = script && script.getAttribute("src") ? script.getAttribute("src") : "";
  var base = src.replace(/hero-boot\.js$/, "");
  if (base.slice(-1) !== "/") base += "/";
  var path = location.pathname;
  if (path.indexOf(base) === 0) path = path.slice(base.length);
  path = path.replace(/\/index\.html$/, "").replace(/^\/+|\/+$/g, "");
  if (path === "") return;
  var hero = document.getElementById("boot-hero");
  var copy = document.getElementById("boot-copy");
  if (hero) hero.remove();
  if (copy) copy.remove();
})();
