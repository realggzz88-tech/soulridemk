import { routes } from "@/data/routes";
import { spots } from "@/data/spots";
import { MAP_HEIGHT, MAP_WIDTH, projectPoint } from "@/features/map/macedonia-paths";
import { spreadPins } from "@/features/map/spreadPins";
import { sagPath } from "@/features/map/twine";
import { routeText, spotText } from "@/lib/place-copy";

const COMPASS_SVG = `<svg aria-hidden="true" width="56" height="56" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="30" stroke="#C9A66B" stroke-width="1.5"/><circle cx="32" cy="32" r="18" stroke="#C9A66B" stroke-width="1"/><path d="M32 4 L36 28 L32 32 L28 28 Z" fill="#C9A66B"/><path d="M32 60 L36 36 L32 32 L28 36 Z" fill="#8C6A3A"/><path d="M4 32 L28 28 L32 32 L28 36 Z" fill="#8C6A3A"/><path d="M60 32 L36 28 L32 32 L36 36 Z" fill="#C9A66B"/><circle cx="32" cy="32" r="3" fill="#C9A66B"/></svg>`;

export function enhanceBootBanner(
  lang: string,
  copy: {
    title: string;
    cta: string;
    passport: string;
    mapLabel: string;
    attribution: string;
    linkedPlaces: string;
  },
) {
  const node = document.getElementById("boot-copy");
  if (!node) return;
  const title = document.getElementById("hero-title");
  if (title) title.textContent = copy.title;
  const links = [...node.querySelectorAll("a")].filter((link) => !(link as HTMLAnchorElement).dataset.pin);
  if (links[0]) links[0].textContent = copy.cta;
  if (links[1]) links[1].textContent = copy.passport;

  const map = node.querySelector("svg.vintage-boot-map");
  if (!map) return;

  if (!map.querySelector(".twine")) {
    const ns = "http://www.w3.org/2000/svg";
    for (const route of routes) {
      const projected = route.spotIds.flatMap((id) => {
        const spot = spots.find((item) => item.id === id);
        return spot ? [projectPoint(spot.coordinates.lat, spot.coordinates.lng)] : [];
      });
      const d = sagPath(projected);
      if (!d) continue;
      const group = document.createElementNS(ns, "g");
      group.setAttribute("opacity", "0.75");
      for (const className of ["twine", "twine-dash"]) {
        const path = document.createElementNS(ns, "path");
        path.setAttribute("class", className);
        path.setAttribute("d", d);
        path.setAttribute("fill", "none");
        group.appendChild(path);
      }
      map.appendChild(group);
    }
  }

  let figure = node.querySelector("figure.physical-map");
  if (!figure) {
    figure = document.createElement("figure");
    figure.className = "physical-map paper grain";
    figure.setAttribute("role", "group");
    const frame = document.createElement("div");
    frame.className = "leather-frame grain";
    map.parentElement?.insertBefore(frame, map);
    frame.appendChild(figure);
    const canvas = document.createElement("div");
    canvas.className = "physical-map__canvas";
    figure.appendChild(canvas);
    canvas.appendChild(map);
    const folds = document.createElement("div");
    folds.className = "physical-map__folds";
    folds.setAttribute("aria-hidden", "true");
    canvas.appendChild(folds);
    const vignette = document.createElement("div");
    vignette.className = "physical-map__vignette";
    vignette.setAttribute("aria-hidden", "true");
    canvas.appendChild(vignette);
    const age = document.createElement("div");
    age.className = "physical-map__age";
    age.setAttribute("aria-hidden", "true");
    canvas.appendChild(age);
    for (const pos of ["left-2 top-2", "right-2 top-2", "bottom-2 left-2", "bottom-2 right-2"]) {
      const rivet = document.createElement("span");
      rivet.className = `rivet ${pos}`;
      rivet.setAttribute("aria-hidden", "true");
      frame.appendChild(rivet);
    }
  }

  figure.setAttribute("aria-label", copy.mapLabel);

  const canvas = figure.querySelector(".physical-map__canvas");
  if (canvas && !canvas.querySelector(".map-compass")) {
    const compass = document.createElement("div");
    compass.className = "map-compass";
    compass.setAttribute("aria-hidden", "true");
    compass.innerHTML = COMPASS_SVG;
    canvas.appendChild(compass);
  }
  if (canvas) {
    let legend = canvas.querySelector(".route-legend");
    if (!legend) {
      legend = document.createElement("ul");
      legend.className = "route-legend";
      legend.setAttribute("aria-hidden", "true");
      canvas.appendChild(legend);
    }
    legend.replaceChildren();
    for (const route of routes) {
      const item = document.createElement("li");
      item.textContent = routeText(route.id, lang, route).title;
      legend.appendChild(item);
    }
  }
  if (canvas && !canvas.querySelector("[data-pin]")) {
    const ids = [...new Set(routes.flatMap((route) => route.spotIds))];
    const placed = spreadPins(
      ids.flatMap((id) => {
        const spot = spots.find((item) => item.id === id);
        if (!spot) return [];
        return [{ id, spot, ...projectPoint(spot.coordinates.lat, spot.coordinates.lng) }];
      }),
      MAP_WIDTH,
      MAP_HEIGHT,
    );
    for (const item of placed) {
      const pin = document.createElement("a");
      pin.href = `${import.meta.env.BASE_URL}spots/${item.spot.id}`.replace(/\/{2,}/g, "/");
      pin.className = "pushpin";
      pin.dataset.pin = item.id;
      pin.setAttribute("aria-label", spotText(item.spot.id, lang, item.spot).title);
      pin.style.left = `${(item.x / MAP_WIDTH) * 100}%`;
      pin.style.top = `${(item.y / MAP_HEIGHT) * 100}%`;
      pin.innerHTML =
        '<span class="pushpin__head" aria-hidden="true"></span><span class="pushpin__needle" aria-hidden="true"></span><span class="pushpin__label"></span>';
      const label = pin.querySelector(".pushpin__label");
      if (label) label.textContent = spotText(item.spot.id, lang, item.spot).title;
      canvas.appendChild(pin);
    }
  } else if (canvas) {
    for (const pin of canvas.querySelectorAll<HTMLAnchorElement>("[data-pin]")) {
      const id = pin.dataset.pin;
      const spot = spots.find((item) => item.id === id);
      if (!spot) continue;
      const label = spotText(spot.id, lang, spot).title;
      pin.setAttribute("aria-label", label);
      const text = pin.querySelector(".pushpin__label");
      if (text) text.textContent = label;
    }
  }

  let caption = figure.querySelector("figcaption");
  if (!caption) {
    caption = document.createElement("figcaption");
    caption.className = "sr-only";
    figure.appendChild(caption);
  }
  caption.textContent = copy.linkedPlaces;

  let list = figure.querySelector("ol");
  if (!list) {
    list = document.createElement("ol");
    list.className = "sr-only";
    figure.appendChild(list);
  }
  list.replaceChildren();
  const ids = [...new Set(routes.flatMap((route) => route.spotIds))];
  for (const id of ids) {
    const spot = spots.find((item) => item.id === id);
    if (!spot) continue;
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = `${import.meta.env.BASE_URL}spots/${spot.id}`.replace(/\/{2,}/g, "/");
    link.dataset.pin = id;
    link.textContent = spotText(spot.id, lang, spot).title;
    item.appendChild(link);
    list.appendChild(item);
  }

  let credit = figure.querySelector("[data-osm-credit]");
  if (!credit) {
    credit = document.createElement("p");
    credit.setAttribute("data-osm-credit", "true");
    credit.className = "px-3 py-2 text-[12px]";
    (credit as HTMLElement).style.color = "#5A4A3C";
    figure.appendChild(credit);
  }
  credit.textContent = copy.attribution;
}
