import { routes } from "@/data/routes";
import { spots } from "@/data/spots";
import { MAP_ART_TRANSFORM, MAP_HEIGHT, MAP_WIDTH, mapPoint } from "@/features/map/macedonia-paths";
import { applyMapLabels, measureMapLabels, placeLabels } from "@/features/map/placeLabels";
import { spreadPins } from "@/features/map/spreadPins";
import { sagPath } from "@/features/map/twine";
import { lakeMarks, rangeMarks } from "@/features/map/treasureArt";
import { spotText } from "@/lib/place-copy";

const COMPASS_SVG = `<svg aria-hidden="true" width="168" height="168" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="30" stroke="#3B2A1C" stroke-width="1.2"/><circle cx="32" cy="32" r="24" stroke="#6B4A2A" stroke-width="0.6"/><path d="M32 4 L36 28 L32 32 L28 28 Z" fill="#5A2418"/><path d="M32 60 L36 36 L32 32 L28 36 Z" fill="#8C6A3A"/><path d="M4 32 L28 28 L32 32 L28 36 Z" fill="#8C6A3A"/><path d="M60 32 L36 28 L32 32 L36 36 Z" fill="#5A2418"/><path d="M14 14 L30 30 L34 30 L18 12 Z" fill="#8C6A3A"/><path d="M50 14 L34 30 L30 30 L46 12 Z" fill="#5A2418"/><path d="M14 50 L30 34 L34 34 L18 52 Z" fill="#5A2418"/><path d="M50 50 L34 34 L30 34 L46 52 Z" fill="#8C6A3A"/><path d="M32 2 L36 12 L32 9 L28 12 Z" fill="#8E1E16"/><circle cx="32" cy="32" r="3" fill="#3B2A1C"/></svg>`;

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
  let lead = node.querySelector(".vintage-boot-lead");
  if (!lead) {
    lead = document.createElement("p");
    lead.className = "vintage-boot-lead";
    title?.after(lead);
  }
  lead.textContent = lang === "en" ? "Map of the roads" : "Карта на патиштата";
  const actions = node.querySelector(".vintage-boot-actions");
  if (title && lead && !node.querySelector(".vintage-boot-copy")) {
    const copyWrap = document.createElement("div");
    copyWrap.className = "vintage-boot-copy";
    node.insertBefore(copyWrap, title);
    copyWrap.append(title, lead);
  }
  if (actions) node.appendChild(actions);
  const links = [...node.querySelectorAll("a")].filter((link) => !(link as HTMLAnchorElement).dataset.pin);
  if (links[0]) links[0].textContent = copy.cta;
  if (links[1]) links[1].textContent = copy.passport;

  const map = node.querySelector("svg.vintage-boot-map");
  if (!map) return;
  if (!map.querySelector(".map-cartouche-sub")) {
    const ns = "http://www.w3.org/2000/svg";
    const cartouche = map.querySelector(".map-cartouche");
    if (cartouche) {
      const sub = document.createElementNS(ns, "text");
      sub.setAttribute("class", "map-cartouche-sub");
      sub.setAttribute("x", "120");
      sub.setAttribute("y", "74");
      sub.setAttribute("text-anchor", "middle");
      sub.setAttribute("fill", "#5A2418");
      sub.setAttribute("font-family", "Caveat, cursive");
      sub.setAttribute("font-size", "13");
      sub.textContent = lang === "en" ? "Map of the roads" : "Карта на патиштата";
      cartouche.appendChild(sub);
    }
    for (const range of rangeMarks(lang)) {
      const group = document.createElementNS(ns, "g");
      group.setAttribute("transform", `translate(${range.x} ${range.y})`);
      const peak = document.createElementNS(ns, "path");
      peak.setAttribute("d", "M-16 8 L-6 -10 L0 -2 L8 -14 L18 8 Z");
      peak.setAttribute("fill", "none");
      peak.setAttribute("stroke", "#3B2416");
      peak.setAttribute("stroke-width", "1.4");
      const label = document.createElementNS(ns, "text");
      label.setAttribute("y", "22");
      label.setAttribute("text-anchor", "middle");
      label.setAttribute("fill", "#3B2416");
      label.setAttribute("font-family", "Caveat, cursive");
      label.setAttribute("font-size", "16");
      label.textContent = range.label;
      group.setAttribute("data-range-label", range.id);
      group.append(peak, label);
      map.appendChild(group);
    }
    for (const lake of lakeMarks(lang)) {
      const label = document.createElementNS(ns, "text");
      label.setAttribute("x", String(lake.x));
      label.setAttribute("y", String(lake.y + 18));
      label.setAttribute("text-anchor", "middle");
      label.setAttribute("fill", "#3B2416");
      label.setAttribute("font-family", "Caveat, cursive");
      label.setAttribute("font-size", "18");
      label.setAttribute("data-lake-label", lake.id);
      label.textContent = lake.label;
      map.appendChild(label);
    }
  } else {
    const sub = map.querySelector(".map-cartouche-sub");
    if (sub) sub.textContent = lang === "en" ? "Map of the roads" : "Карта на патиштата";
    for (const range of rangeMarks(lang)) {
      const label = map.querySelector(`[data-range-label="${range.id}"] text`);
      if (label) label.textContent = range.label;
    }
    for (const lake of lakeMarks(lang)) {
      const label = map.querySelector(`[data-lake-label="${lake.id}"]`);
      if (label) label.textContent = lake.label;
    }
  }

  map.querySelector(".boot-x-marks")?.remove();
  map.querySelectorAll(".twine, .twine-dash").forEach((node) => node.remove());
  if (!map.querySelector("[data-map-art]")) {
    const ns = "http://www.w3.org/2000/svg";
    const group = document.createElementNS(ns, "g");
    group.setAttribute("data-map-art", "true");
    group.setAttribute("transform", MAP_ART_TRANSFORM);
    [...map.querySelectorAll(":scope > path")].forEach((path) => group.appendChild(path));
    map.appendChild(group);
  }

  if (!map.querySelector(".ink-trail")) {
    const ns = "http://www.w3.org/2000/svg";
    for (const route of routes) {
      const projected = route.spotIds.flatMap((id) => {
        const spot = spots.find((item) => item.id === id);
        return spot ? [mapPoint(spot.coordinates.lat, spot.coordinates.lng)] : [];
      });
      if (projected.length < 2) continue;
      const d = sagPath(projected);
      if (!d) continue;
      const path = document.createElementNS(ns, "path");
      path.setAttribute("class", "ink-trail");
      path.setAttribute("d", d);
      path.setAttribute("fill", "none");
      map.appendChild(path);
    }
  }

  let figure = node.querySelector("figure.physical-map");
  if (!figure) {
    figure = document.createElement("figure");
    figure.className = "physical-map paper grain";
    figure.setAttribute("role", "group");
    const frame = document.createElement("div");
    frame.className = "map-table";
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
  }

  figure.setAttribute("aria-label", copy.mapLabel);

  const canvas = figure.querySelector<HTMLElement>(".physical-map__canvas");
  if (canvas && !canvas.querySelector(".map-compass")) {
    const compass = document.createElement("div");
    compass.className = "map-compass";
    compass.setAttribute("aria-hidden", "true");
    compass.innerHTML = COMPASS_SVG.replace('width="56"', 'width="168"').replace('height="56"', 'height="168"');
    canvas.appendChild(compass);
  }
  if (canvas && !canvas.querySelector("[data-pin]")) {
    const ids = routes.flatMap((route) => {
      const id = route.spotIds[route.spotIds.length - 1];
      return id ? [id] : [];
    });
    const placed = spreadPins(
      ids.flatMap((id) => {
        const spot = spots.find((item) => item.id === id);
        if (!spot) return [];
        return [{ id, spot, ...mapPoint(spot.coordinates.lat, spot.coordinates.lng) }];
      }),
      MAP_WIDTH,
      MAP_HEIGHT,
    );
    const labels = placeLabels(
      placed.map((item) => {
        const title = spotText(item.spot.id, lang, item.spot).title;
        return { x: item.x, y: item.y, label: title, width: Math.max(72, title.length * 8), height: 24 };
      }),
      MAP_WIDTH,
      MAP_HEIGHT,
    );
    placed.forEach((item, index) => {
      const pin = document.createElement("a");
      const title = spotText(item.spot.id, lang, item.spot).title;
      pin.href = `${import.meta.env.BASE_URL}spots/${item.spot.id}`.replace(/\/{2,}/g, "/");
      pin.className = `pushpin treasure-x treasure-x--${labels[index].side}`;
      pin.dataset.pin = item.id;
      pin.setAttribute("aria-label", title);
      pin.style.left = `${(item.x / MAP_WIDTH) * 100}%`;
      pin.style.top = `${(item.y / MAP_HEIGHT) * 100}%`;
      pin.innerHTML = '<span class="treasure-x__mark" aria-hidden="true">X</span><span class="pushpin__label"></span>';
      const label = pin.querySelector<HTMLElement>(".pushpin__label");
      if (label) {
        label.textContent = title;
        label.style.left = `${labels[index].dx + 14}px`;
        label.style.top = `${labels[index].dy + 14}px`;
      }
      canvas.appendChild(pin);
    });
    applyMapLabels(canvas, measureMapLabels(canvas));
    applyMapLabels(canvas, measureMapLabels(canvas));
    void document.fonts?.ready.then(() => {
      if (!canvas.isConnected) return;
      applyMapLabels(canvas, measureMapLabels(canvas));
    });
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
    applyMapLabels(canvas, measureMapLabels(canvas));
    applyMapLabels(canvas, measureMapLabels(canvas));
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

  let credit = figure.querySelector<HTMLElement>("[data-osm-credit]")
    ?? node.querySelector<HTMLElement>(".physical-map__credit");
  if (!credit) {
    credit = document.createElement("p");
    credit.className = "physical-map__credit";
  }
  credit.setAttribute("data-osm-credit", "true");
  credit.className = "physical-map__credit";
  canvas?.appendChild(credit);
  credit.textContent = copy.attribution;
}
