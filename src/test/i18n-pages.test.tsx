import { cleanup, render, screen } from "@testing-library/react";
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
    await import("@/components/HomeBelowFold");
    return import("@/pages/HomePage");
  }
  if (path === "/spots") return import("@/pages/SpotsPage");
  if (path.startsWith("/spots/")) return import("@/pages/SpotDetailPage");
  if (path === "/login") return import("@/pages/AuthPage");
  if (path === "/admin") return import("@/pages/AdminQueuePage");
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
    expect(screen.getAllByRole("link", { name: "За нас" }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: "Најава" }).length).toBeGreaterThan(0);
    expect(text()).not.toContain("nav.community");
    cleanup();

    await renderLang("/", "en");
    expect(screen.getAllByRole("link", { name: "Community" }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: "About" }).length).toBeGreaterThan(0);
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
    expect(screen.getByText(/Моментот кога се отвора хоризонтот/)).toBeInTheDocument();
    expect(screen.getByText("Вози сега")).toBeInTheDocument();
    for (const leftover of englishLeftovers) {
      expect(text()).not.toContain(leftover);
    }
  });

  it("keeps login in English when English is selected", async () => {
    await renderLang("/login", "en");
    expect(await screen.findByRole("heading", { name: "Welcome back" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Sign in/ })).toBeInTheDocument();
    expect(text()).not.toMatch(/Добредојде|Најави се|Лозинка|Е-пошта/);
  });

  it("keeps the admin queue in Macedonian by default", async () => {
    await renderLang("/admin", "mk");
    expect(await screen.findByRole("heading", { name: "Ред за преглед" })).toBeInTheDocument();
    expect(text()).not.toContain("nav.signIn");
    expect(text()).toContain("Најава");
  });
});
