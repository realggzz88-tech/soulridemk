import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import App from "@/App";

const englishLeftovers = [
  "nav.community",
  "nav.about",
  "nav.signIn",
  "Current conditions at",
  "Perfect riding weather",
  "Start Driving Now",
  "Uses your GPS",
  "The moment the horizon opens",
  "Welcome back",
  "Views",
  "Western Macedonia",
];

async function preload(path: string) {
  if (path === "/") {
    await import("@/features/home/HomeSections");
    return import("@/pages/HomePage");
  }
  if (path.startsWith("/routes/")) return import("@/pages/RouteDetailPage");
  if (path === "/spots") return import("@/pages/SpotsPage");
  if (path.startsWith("/spots/")) return import("@/pages/SpotDetailPage");
  if (path === "/login") return import("@/pages/AuthPage");
  if (path === "/admin") return import("@/pages/AdminQueuePage");
  if (path.startsWith("/routes/")) return import("@/pages/RouteDetailPage");
  return import("@/pages/NotFound");
}

async function renderLang(path: string, lang: "mk" | "en") {
  localStorage.setItem("soulride.lang", lang);
  await preload(path);
  window.history.pushState({}, "", path);
  render(<App />);
  const pressed = lang === "en" ? "EN" : "MK";
  await screen.findAllByRole("button", { name: pressed, pressed: true });
}

function text() {
  return document.body.textContent ?? "";
}

describe("rendered interface languages", () => {
  beforeEach(() => {
    cleanup();
    localStorage.clear();
    window.history.pushState({}, "", "/");
  });

  it("uses real nav labels on the desktop header in both languages", async () => {
    await renderLang("/", "mk");
    expect(screen.getAllByRole("link", { name: "Заедница" }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: "Нашата приказна" }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: "Најава" }).length).toBeGreaterThan(0);
    expect(text()).not.toContain("nav.community");
    cleanup();

    await renderLang("/", "en");
    expect(screen.getAllByRole("link", { name: "Community" }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: "Our story" }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: "Sign in" }).length).toBeGreaterThan(0);
    expect(text()).not.toMatch(/[А-Яа-яЃ-џ]{4,}/);
  });

  it("keeps /spots tags and regions in the selected language", async () => {
    await renderLang("/spots", "mk");
    expect(await screen.findByRole("heading", { name: "Истражи ги местата" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Западна Македонија" })).toBeInTheDocument();
    expect(screen.getAllByText("Погледи").length).toBeGreaterThan(0);
    for (const leftover of ["Views", "Roads", "Nature", "Cultural", "Western Macedonia"]) {
      expect(text()).not.toContain(leftover);
    }
    cleanup();

    await renderLang("/spots", "en");
    expect(await screen.findByRole("heading", { name: "Explore spots" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Western Macedonia" })).toBeInTheDocument();
    expect(screen.getAllByText("Views").length).toBeGreaterThan(0);
    expect(text()).not.toMatch(/Запад|Исток|Централна/);
  });

  it("keeps a spot page in Macedonian, including the unavailable weather", async () => {
    await renderLang("/spots/galicica-pass", "mk");
    expect(await screen.findByRole("heading", { name: "Превој Галичица" })).toBeInTheDocument();
    expect(screen.getByText("Времето не е достапно")).toBeInTheDocument();
    expect(screen.getByText("Временската прогноза наскоро ќе биде достапна")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Оди на слика 1" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Go to image/ })).toBeNull();
    expect(screen.getByRole("region", { name: "Известувања (F8)" })).toBeInTheDocument();
    for (const image of screen.getAllByRole("img")) {
      const label = image.getAttribute("alt") || image.getAttribute("aria-label") || "";
      if (!label) continue;
      expect(label, label).not.toMatch(/Lake Ohrid seen from/);
    }
    expect(screen.getByText(/Моментот кога се отвора хоризонтот/)).toBeInTheDocument();
    expect(screen.getByText("Вози сега")).toBeInTheDocument();
    for (const leftover of englishLeftovers) {
      expect(text()).not.toContain(leftover);
    }
  });

  it("uses English photo alts and the English toast region", async () => {
    await renderLang("/spots/galicica-pass", "en");
    expect(await screen.findByRole("heading", { name: "Galicica Pass" })).toBeInTheDocument();
    expect(screen.getByText("Live weather is coming soon")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Go to image 1" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Notifications (F8)" })).toBeInTheDocument();
    const alts = screen.getAllByRole("img").map((image) => image.getAttribute("alt") || image.getAttribute("aria-label") || "");
    expect(alts.some((label) => label.includes("Lake Ohrid seen from the ridges"))).toBe(true);
    for (const label of alts) {
      expect(label).not.toMatch(/Охридското Езеро/);
    }
  });

  it("keeps login in English when English is selected", async () => {
    await renderLang("/login", "en");
    expect(await screen.findByRole("heading", { name: "Welcome back" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Sign in/ })).toBeInTheDocument();
    expect(text()).not.toMatch(/Добредојде|Најави се|Лозинка|Е-пошта/);
  });

  it("renders the vintage banner in Macedonian and English", async () => {
    await renderLang("/", "mk");
    expect(await screen.findByRole("heading", { level: 1, name: "Возење што се памети" })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Истражи рути" })[0]).toHaveAttribute("href", "/routes");
    expect(screen.getByRole("heading", { level: 2, name: "Твојот винтиџ пасош" })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Отвори го пасошот" })[0]).toHaveAttribute("href", "/profile#passport");
    expect(document.body.textContent).not.toContain("RIDER PASSPORT");
    expect(document.documentElement.lang).toBe("mk");
    cleanup();

    await renderLang("/", "en");
    expect(await screen.findByRole("heading", { level: 1, name: "Rides you remember" })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Explore routes" })[0]).toHaveAttribute("href", "/routes");
    expect(screen.getByRole("heading", { level: 2, name: "Your vintage rider passport" })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Open your passport" })[0]).toHaveAttribute("href", "/profile#passport");
    expect(document.documentElement.lang).toBe("en");
    await waitFor(() => expect(document.title).toContain("Rides you remember"));
  });

  it("renders the route dashboard in both languages from real fields", async () => {
    await renderLang("/routes/eastern-waterfalls-loop", "mk");
    expect(await screen.findByRole("heading", { name: "Табла на рутата" })).toBeInTheDocument();
    expect(screen.getByRole("meter", { name: "Тежина" })).toHaveAttribute("aria-valuetext", "Умерена, 2 од 3");
    expect(screen.getByText("Висинска разлика 800 м")).toBeInTheDocument();
    expect(screen.getByText("Наполни гориво во Струмица пред тргнување")).toBeInTheDocument();
    expect(document.querySelector("[data-en-badge]")).toBeNull();
    expect(document.body.textContent).not.toMatch(/curves|hairpin|ascent|climb/i);
    expect(document.body.textContent).not.toContain("Beauty along the way");
    expect(document.body.textContent).toContain("Колешински водопад");
    await waitFor(() => expect(document.title).toContain("· Рута"));
    cleanup();

    await renderLang("/routes/eastern-waterfalls-loop", "en");
    expect(await screen.findByRole("heading", { name: "Route dashboard" })).toBeInTheDocument();
    expect(screen.getByRole("meter", { name: "Difficulty" })).toHaveAttribute("aria-valuetext", "Moderate, 2 of 3");
    expect(screen.getByText("Elevation range 800 m")).toBeInTheDocument();
    expect(screen.getByText("Fill up in Strumica before departure")).toBeInTheDocument();
    await waitFor(() => expect(document.title).toContain("· Route"));
    expect(document.title).not.toContain("Рута");
  });

  it("keeps a route page in Macedonian", async () => {
    await renderLang("/routes/eastern-waterfalls-loop", "mk");
    expect(await screen.findByRole("heading", { name: "Источни водопади" })).toBeInTheDocument();
    for (const leftover of ["Location unavailable", "Route starts from Skopje", "Start 3-Stop", "4-5 hours", "April to October", "Share", "Moderate"]) {
      expect(text()).not.toContain(leftover);
    }
    expect(screen.getAllByRole("link", { name: /Отвори го местото/ }).length).toBeGreaterThan(0);
  });

  it("keeps the admin queue in Macedonian by default", async () => {
    await renderLang("/admin", "mk");
    expect(await screen.findByRole("heading", { name: "Ред за преглед" })).toBeInTheDocument();
    expect(text()).not.toContain("nav.signIn");
    expect(text()).toContain("Најава");
  });
});
