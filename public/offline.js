const lang = localStorage.getItem("soulride.lang");
if (lang === "en") {
  document.documentElement.lang = "en";
  document.title = "No network · SoulRide";
  document.getElementById("mk").hidden = true;
  document.getElementById("en").hidden = false;
}
