import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "@/App";

vi.mock("@/integrations/supabase/client", () => ({
  supabaseConfigured: true,
  supabase: {
    auth: {
      onAuthStateChange: (callback: (event: string, session: null) => void) => {
        callback("INITIAL_SESSION", null);
        return { data: { subscription: { unsubscribe: () => undefined } } };
      },
      getSession: async () => ({ data: { session: null } }),
      signInWithPassword: async () => ({ data: { session: null, user: null }, error: null }),
      signUp: async () => ({ data: { user: null, session: null }, error: null }),
      signOut: async () => ({ error: null }),
    },
  },
}));

/**
 * Pages are React.lazy. findByRole only waits 1s, and the first import of
 * HomePage (framer-motion plus the catalog) can take longer than that on a
 * busy CI runner. Load the module first so the assertion waits on render,
 * not on the bundler.
 */
async function preload(path: string) {
  if (path === "/") {
    await import("@/components/HomeBelowFold");
    return import("@/pages/HomePage");
  }
  if (path === "/routes") return import("@/pages/RoutesPage");
  if (path.startsWith("/routes/")) return import("@/pages/RouteDetailPage");
  if (path === "/spots") return import("@/pages/SpotsPage");
  if (path.startsWith("/spots/")) return import("@/pages/SpotDetailPage");
  if (path === "/favorites") return import("@/pages/FavoritesPage");
  if (path === "/suggest") return import("@/pages/AddGemPage");
  if (path === "/about") return import("@/pages/AboutPage");
  if (path === "/login" || path === "/signup") return import("@/pages/AuthPage");
  if (path === "/chat") {
    await import("@/pages/ChatPage");
    return import("@/pages/AuthPage");
  }
  return import("@/pages/NotFound");
}

async function renderAt(path: string) {
  await preload(path);
  window.history.pushState({}, "", path);
  render(<App />);
}

describe("routes", () => {
  beforeEach(() => {
    window.history.pushState({}, "", "/");
  });

  it("renders the home page", async () => {
    await renderAt("/");
    expect(await screen.findByRole("heading", { name: /Заборавените/i })).toBeInTheDocument();
    expect(await screen.findByRole("link", { name: "Истражи ги сите рути" })).toHaveAttribute("href", "/routes");
    await waitFor(() => expect(document.title).toContain("Заборавените патишта"));
  });

  it("renders the route catalog", async () => {
    await renderAt("/routes");
    expect(await screen.findByRole("heading", { level: 1, name: "Сите рути" })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Рути" })[0]).toHaveAttribute("href", "/routes");
    expect(screen.getAllByRole("link", { name: "Места" }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: "Омилени" })[0]).toHaveAttribute("href", "/favorites");
    expect(await screen.findByRole("link", { name: /Источни водопади/ })).toHaveAttribute(
      "href",
      "/routes/eastern-waterfalls-loop",
    );
  });

  it("renders the spots list without mounting the map", async () => {
    await renderAt("/spots");
    expect(await screen.findByRole("heading", { name: "Истражи ги местата" })).toBeInTheDocument();
    expect(await screen.findByRole("button", { name: "Прикажи ја картата" })).toBeInTheDocument();
    expect(document.querySelector(".leaflet-container")).toBeNull();
    await waitFor(() => expect(document.title).toContain("Места за возење"));
  });

  it("renders a known spot", async () => {
    await renderAt("/spots/galicica-pass");
    expect(await screen.findByRole("heading", { name: "Превој Галичица" })).toBeInTheDocument();
  });

  it("renders a missing spot as not found", async () => {
    await renderAt("/spots/not-a-real-spot");
    expect(await screen.findByRole("heading", { name: "Местото не е пронајдено" })).toBeInTheDocument();
  });

  it("renders a known route", async () => {
    await renderAt("/routes/eastern-waterfalls-loop");
    expect(
      await screen.findByRole("heading", { level: 1, name: "Источни водопади" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Манастир Водоча" })).toBeInTheDocument();
  });

  it("renders the about page", async () => {
    await renderAt("/about");
    expect(await screen.findByRole("heading", { name: "За SoulRide" })).toBeInTheDocument();
  });

  it("renders login", async () => {
    await renderAt("/login");
    expect(await screen.findByRole("heading", { name: "Добредојде назад" })).toBeInTheDocument();
  });

  it("renders signup", async () => {
    await renderAt("/signup");
    expect(await screen.findByRole("heading", { name: "Приклучи се на возењето" })).toBeInTheDocument();
  });

  it("sends guests from the community page to login", async () => {
    await renderAt("/chat");
    expect(await screen.findByRole("heading", { name: "Добредојде назад" })).toBeInTheDocument();
  });

  it("renders an unknown path as the lost-road page", async () => {
    await renderAt("/nowhere");
    expect(await screen.findByRole("heading", { name: "404" })).toBeInTheDocument();
    expect(screen.getByText(/Изгубен на: \/nowhere/)).toBeInTheDocument();
    expect(document.querySelectorAll('link[rel="canonical"]').length).toBeLessThanOrEqual(1);
    await waitFor(() => {
      expect(document.querySelector('meta[name="robots"]')?.getAttribute("content")).toContain("noindex");
    });
  });

  it("gives public pages distinct titles", async () => {
    const expected: Record<string, string> = {
      "/": "Заборавените патишта",
      "/spots": "Места за возење",
      "/spots/galicica-pass": "Превој Галичица",
      "/routes": "Рути за мотор низ Македонија",
      "/routes/eastern-waterfalls-loop": "Источни водопади",
      "/about": "За SoulRide",
      "/login": "Најава",
    };
    const titles: string[] = [];
    for (const [path, fragment] of Object.entries(expected)) {
      window.history.pushState({}, "", path);
      render(<App />);
      await screen.findByRole("heading", { level: 1 });
      await waitFor(() => expect(document.title).toContain(fragment));
      titles.push(document.title);
      cleanup();
    }
    expect(new Set(titles).size).toBe(titles.length);
    await renderAt("/login");
    await waitFor(() => {
      expect(document.querySelector('meta[name="robots"]')?.getAttribute("content")).toContain("noindex");
    });
  });
});
