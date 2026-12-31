import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "fs";
import path from "path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";

function githubPagesBase(): string {
  const raw = process.env.VITE_BASE?.trim() || "/";
  if (raw === "/") return "/";
  const withLeading = raw.startsWith("/") ? raw : `/${raw}`;
  return withLeading.endsWith("/") ? withLeading : `${withLeading}/`;
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

/**
 * GitHub Pages has no SPA rewrite. Unknown URLs get 404.html (status 404).
 * Known screens are also copied to path.html so those URLs return 200.
 */
function spaFallbackPlugin(): Plugin {
  return {
    name: "spa-fallback",
    apply: "build",
    closeBundle() {
      const dist = path.resolve(__dirname, "dist");
      const index = path.join(dist, "index.html");
      const shell = readFileSync(index, "utf8");
      const origin = readFileSync(path.resolve(__dirname, "src/lib/site.ts"), "utf8").match(
        /PRODUCTION_ORIGIN = "([^"]+)"/,
      )?.[1] ?? "https://soulride.mk";
      const withMeta = (html: string, title: string, description: string, pagePath: string, noindex = false) => {
        const url = `${origin}${pagePath === "/" ? "/" : pagePath}`;
        const robots = noindex ? "noindex, nofollow" : "index, follow";
        let next = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`);
        next = next.replace(/<link rel="canonical"[^>]*>\s*/g, "");
        if (pagePath !== "/") {
          const bootStart = next.indexOf('<div id="boot-copy"');
          const bootEnd = next.indexOf('<div id="boot-signup"', bootStart);
          if (bootStart >= 0 && bootEnd > bootStart) {
            next = `${next.slice(0, bootStart)}${next.slice(bootEnd)}`;
          }
          next = next
            .replace(/<img\s+id="boot-hero"[\s\S]*?\/>/, "")
            .replace(/<h1\s+id="boot-title"[\s\S]*?<\/h1>/, "");
        }
        if (pagePath === "/spots") {
          next = next.replace(
            '<div id="root"></div>',
            '<h1 id="boot-spots-title" style="position:absolute;z-index:2;top:7.5rem;left:1rem;right:1rem;margin:0;text-align:center;font-family:Inter,system-ui,sans-serif;font-weight:700;font-size:2.25rem;line-height:1.1;color:#fff">Истражи ги местата</h1>\n    <div id="root"></div>',
          );
        }
        const tags = [
          `<meta name="description" content="${description}" />`,
          `<meta name="robots" content="${robots}" />`,
          `<link rel="canonical" href="${url}" />`,
          `<meta property="og:url" content="${url}" />`,
          `<meta property="og:title" content="${title}" />`,
          `<meta property="og:description" content="${description}" />`,
          `<meta property="og:locale" content="mk_MK" />`,
          `<meta property="og:locale:alternate" content="en_US" />`,
          `<meta property="og:image" content="${origin}/og-image.png" />`,
          `<meta property="og:image:width" content="1200" />`,
          `<meta property="og:image:height" content="630" />`,
          `<meta name="twitter:card" content="summary_large_image" />`,
          `<meta name="twitter:title" content="${title}" />`,
          `<meta name="twitter:description" content="${description}" />`,
          `<meta name="twitter:image" content="${origin}/og-image.png" />`,
        ].join("\n    ");
        return next.replace("</head>", `    ${tags}\n  </head>`);
      };
      const home = withMeta(
        shell,
        "SoulRide · Возење што се памети",
        "Мото и планинарење низ Северна Македонија: скриени места, планински превои, езера и рути.",
        "/",
      );
        writeFileSync(index, home);
      writeFileSync(path.join(dist, "404.html"), withMeta(shell, "Страницата не е пронајдена · SoulRide", "Оваа адреса не постои на SoulRide.", "/404", true));
      const staticPages: Array<[string, string, string, boolean]> = [
        ["spots.html", "Места за возење и планинарење · SoulRide", "Сите места за мото и пешачење во Македонија.", false],
        ["routes.html", "Рути за мотор низ Македонија · SoulRide", "Рути со растојание, тежина и постојки.", false],
        ["about.html", "За SoulRide", "Водич за мото-патувања и планинарење низ Македонија.", false],
        ["credits.html", "Фотографии и лиценци · SoulRide", "Автор и лиценца за секоја фотографија.", false],
        ["login.html", "Најава · SoulRide", "Најави се на SoulRide.", true],
        ["signup.html", "Регистрација · SoulRide", "Отвори профил на SoulRide.", true],
        ["profile.html", "Профил · SoulRide", "Пасошот на возачот.", true],
        ["suggest.html", "Предложи скриено место · SoulRide", "Испрати место што го знаеш.", true],
        ["admin.html", "Модерација · SoulRide", "Ред за преглед на предложени места.", true],
        ["favorites.html", "Омилени места · SoulRide", "Зачувани места на овој уред.", true],
      ];
      const records = (file: string) => {
        const source = readFileSync(path.resolve(__dirname, file), "utf8");
        return source.split(/id:\s*"/).slice(1).map((chunk) => ({
          id: chunk.slice(0, chunk.indexOf('"')),
          title: /title:\s*"([^"]+)"/.exec(chunk)?.[1] ?? "",
          description: /description:\s*"([^"]+)"/.exec(chunk)?.[1] ?? "",
        }));
      };
      const pages = [
        ...staticPages.map(([file, title, description, noindex]) => ({ file, title, description, noindex, pagePath: `/${file.replace(/\.html$/, "")}` })),
        ...records("src/data/spots.ts").map((spot) => ({
          file: `spots/${spot.id}.html`,
          title: `${spot.title} · Место за возење · SoulRide`,
          description: spot.description,
          noindex: false,
          pagePath: `/spots/${spot.id}`,
        })),
        ...records("src/data/routes.ts").map((route) => ({
          file: `routes/${route.id}.html`,
          title: `${route.title} · Рута · SoulRide`,
          description: route.description,
          noindex: false,
          pagePath: `/routes/${route.id}`,
        })),
      ];
      const urls = [`${origin}/`];
      for (const page of pages) {
        let html = withMeta(shell, escapeHtml(page.title), escapeHtml(page.description), page.pagePath, page.noindex);
        const routeHeroes: Record<string, string> = {
          "eastern-waterfalls-loop": "img/routes/eastern-waterfalls-loop/01-480.webp",
          "western-lakes-tour": "img/routes/western-lakes-tour/01-480.webp",
          "central-canyon-ride": "img/routes/central-canyon-ride/01-480.webp",
          "northern-mountain-pass": "img/routes/northern-mountain-pass/02-480.webp",
          "southern-winery-escape": "img/routes/southern-winery-escape/01-480.webp",
          "pelister-peaks-hike": "img/routes/pelister-peaks-hike/02-480.webp",
          "prespa-hidden-shores": "img/routes/prespa-hidden-shores/02-480.webp",
        };
        const routeHero = page.pagePath.startsWith("/routes/") ? routeHeroes[page.pagePath.slice("/routes/".length)] : "";
        if (routeHero) {
          html = html.replace(
            "</head>",
            `    <link rel="preload" as="image" href="${githubPagesBase()}${routeHero}" fetchpriority="high" />\n  </head>`,
          );
          html = html.replace(
            '<script src="',
            `<img id="boot-route-hero" src="${githubPagesBase()}${routeHero}" alt="" width="480" height="360" fetchpriority="high" />\n    <script src="`,
          );
        }
        if (page.pagePath === "/signup") {
          html = html.replace('<div id="boot-signup" hidden>', '<div id="boot-signup">');
        }
        if (page.pagePath === "/profile") {
          html = html.replace(
            '<script src="',
            `<div id="boot-passport" class="passport-page vintage-page"><div class="passport-home"><div class="leather-wallet"><div class="leather-wallet__spread"><div class="leather-wallet__cover"><svg class="leather-wallet__emboss" viewBox="0 0 88 48" aria-hidden="true"><path d="M4 38 L22 14 L34 28 L48 8 L68 38" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="74" cy="30" r="10" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M74 18 L77 28 L74 26 L71 28 Z" fill="currentColor"/></svg><p class="passport-title">ПАСОШ НА ВОЗАЧ</p><p class="vintage-note">Твоето патување. Твоите печати.</p><p class="leather-wallet__owner leather-wallet__owner--blank"></p></div><div class="leather-wallet__page"><div class="leather-wallet__stamps"><div class="ink-stamp ink-stamp--circle ink-stamp--ember" aria-label="Охрид, сè уште нема печат"><svg viewBox="0 0 48 44" aria-hidden="true"><path d="M4 28 L12 16 L18 24 L26 12 L34 22 L44 14 M8 32 C14 28, 18 34, 24 30 C30 26, 34 33, 42 29 M6 37 C13 33, 18 39, 25 35 C32 31, 36 38, 43 34" fill="none" stroke="currentColor" stroke-width="1.8"/></svg><span>ОХРИД</span></div><div class="ink-stamp ink-stamp--hex ink-stamp--teal" aria-label="Маврово, сè уште нема печат"><svg viewBox="0 0 48 44" aria-hidden="true"><path d="M16 8 L22 18 H10 Z M16 16 L24 28 H8 Z M16 28 V36 M32 6 L38 16 H26 Z M32 14 L40 28 H24 Z M32 28 V36 M6 38 H42" fill="none" stroke="currentColor" stroke-width="1.8"/></svg><span>МАВРОВО</span></div><div class="ink-stamp ink-stamp--shield ink-stamp--ember" aria-label="Матка, сè уште нема печат"><svg viewBox="0 0 48 44" aria-hidden="true"><path d="M4 38 L12 8 L18 22 L22 38 M44 38 L36 6 L30 20 L26 38 M18 34 C22 30, 26 36, 30 32" fill="none" stroke="currentColor" stroke-width="1.8"/></svg><span>МАТКА</span></div><div class="ink-stamp ink-stamp--square ink-stamp--teal" aria-label="Пелистер, сè уште нема печат"><svg viewBox="0 0 48 44" aria-hidden="true"><path d="M3 38 L14 14 L22 26 L30 8 L45 38 M14 14 L18 22 M30 8 L34 18 M8 38 H42" fill="none" stroke="currentColor" stroke-width="1.8"/></svg><span>ПЕЛИСТЕР</span></div><div class="ink-stamp ink-stamp--circle ink-stamp--ember" aria-label="Кокино, сè уште нема печат"><svg viewBox="0 0 48 44" aria-hidden="true"><circle cx="24" cy="14" r="6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 38 V28 H16 V38 M20 38 V24 H27 V38 M31 38 V30 H38 V38 M6 38 H42" fill="none" stroke="currentColor" stroke-width="1.8"/></svg><span>КОКИНО</span></div></div><p class="leather-wallet__count">0 од 5 печати</p></div></div></div><div class="passport-home__copy"><p id="boot-passport-earn">Печатот се добива кога ќе се пријавиш на место.</p><a id="boot-passport-signin" class="btn-ember" href="/login">Најава</a></div></div><ol class="passport-steps"><li><svg viewBox="0 0 36 36" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 26 C10 18, 16 28, 22 20 C26 14, 30 18, 32 16"/><path d="M6 30 H30"/></svg><span id="boot-passport-ride">Вози</span></li><li><svg viewBox="0 0 36 36" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 32 C18 32, 8 22, 8 15 A10 10 0 1 1 28 15 C28 22, 18 32, 18 32 Z"/><circle cx="18" cy="15" r="3.2"/></svg><span id="boot-passport-checkin">Пријави се на место</span></li><li><svg viewBox="0 0 36 36" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="18" cy="18" r="11"/><circle cx="18" cy="18" r="7"/><path d="M13 18 H23"/></svg><span id="boot-passport-stamp">Добиј го печатот</span></li></ol></div>\n    <script src="`,
          );
        }
        if (page.pagePath === "/routes") {
          html = html.replace(
            "</head>",
            `    <link rel="preload" as="image" href="${githubPagesBase()}img/routes/eastern-waterfalls-loop-480.webp" fetchpriority="high" />\n  </head>`,
          );
          html = html.replace(
            '<script src="',
            `<div id="boot-routes"><h1>Сите рути</h1><p>Патот го памети оној што вози со срце</p></div>\n    <img id="boot-routes-image" src="${githubPagesBase()}img/routes/eastern-waterfalls-loop-480.webp" alt="" width="480" height="360" fetchpriority="high" />\n    <script src="`,
          );
        }
        const target = path.join(dist, page.file);
        mkdirSync(path.dirname(target), { recursive: true });
        writeFileSync(target, html);
        if (!page.noindex) urls.push(`${origin}${page.pagePath}`);
      }
      writeFileSync(
        path.join(dist, "sitemap.xml"),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
          .map((url) => `  <url><loc>${url}</loc></url>`)
          .join("\n")}\n</urlset>\n`,
      );
    },
  };
}

function routeChunkPreloadPlugin(): Plugin {
  return {
    name: "route-chunk-preload",
    apply: "build",
    closeBundle() {
      const dist = path.resolve(__dirname, "dist");
      const assetsDir = path.join(dist, "assets");
      let files: string[] = [];
      try {
        files = readdirSync(assetsDir);
      } catch {
        return;
      }
      const base = githubPagesBase();
      const pick = (prefix: string) => {
        const file = files.find((name) => name.startsWith(prefix) && name.endsWith(".js"));
        return file ? `${base}assets/${file}` : "";
      };
      const chunks = {
        routes: pick("RoutesPage-"),
        routeDetail: pick("RouteDetailPage-"),
        auth: pick("AuthPage-"),
      };
      writeFileSync(
        path.join(dist, "boot-chunks.js"),
        `window.__SOULRIDE_CHUNKS__=${JSON.stringify(chunks)};\n`,
      );
      const inject = (file: string) => {
        const html = readFileSync(file, "utf8");
        if (!html.includes("<!-- ROUTE_CHUNKS -->")) return;
        writeFileSync(file, html.replace("<!-- ROUTE_CHUNKS -->", ""));
      };
      const walk = (dir: string) => {
        for (const name of readdirSync(dir)) {
          const full = path.join(dir, name);
          if (statSync(full).isDirectory()) walk(full);
          else if (name.endsWith(".html")) inject(full);
        }
      };
      walk(dist);
    },
  };
}

function fontDisplayOptionalPlugin(): Plugin {
  return {
    name: "font-display-optional",
    apply: "build",
    closeBundle() {
      const dist = path.resolve(__dirname, "dist/assets");
      for (const name of readdirSync(dist)) {
        if (!name.endsWith(".css")) continue;
        const file = path.join(dist, name);
        const css = readFileSync(file, "utf8");
        if (!css.includes("font-display:swap") && !css.includes("font-display: swap")) continue;
        writeFileSync(file, css.replace(/font-display:\s*swap/g, "font-display:optional"));
      }
    },
  };
}

function fontPreloadPlugin(): Plugin {
  return {
    name: "preload-manrope-800",
    apply: "build",
    closeBundle() {
      const dist = path.resolve(__dirname, "dist");
      const assetsDir = path.join(dist, "assets");
      let files: string[] = [];
      try {
        files = readdirSync(assetsDir);
      } catch {
        return;
      }
      const latin = files.find((file) => file.includes("manrope-latin-800-normal") && file.endsWith(".woff2"));
      const cyrillic = files.find(
        (file) => file.includes("manrope-cyrillic-800-normal") && !file.includes("cyrillic-ext") && file.endsWith(".woff2"),
      );
      const oswald = files.find(
        (file) => file.includes("oswald-cyrillic-700-normal") && !file.includes("cyrillic-ext") && file.endsWith(".woff2"),
      );
      const oswaldExt = files.find(
        (file) => file.includes("oswald-cyrillic-ext-700-normal") && file.endsWith(".woff2"),
      );
      const inter = files.find(
        (file) => file.includes("inter-cyrillic-400-normal") && !file.includes("cyrillic-ext") && file.endsWith(".woff2"),
      );
      const caveat = files.find(
        (file) => file.includes("caveat-cyrillic-500-normal") && !file.includes("cyrillic-ext") && file.endsWith(".woff2"),
      );
      const caveatLatin = files.find(
        (file) => file.includes("caveat-latin-500-normal") && file.endsWith(".woff2"),
      );
      if (!latin || !cyrillic) return;
      const base = githubPagesBase();
      const tags = [latin, cyrillic, oswald, oswaldExt, inter, caveat, caveatLatin].filter(Boolean)
        .map(
          (file) =>
            `<link rel="preload" as="font" type="font/woff2" crossorigin href="${base}assets/${file}" />`,
        )
        .join("\n    ");
      const inject = (file: string) => {
        const html = readFileSync(file, "utf8");
        if (html.includes("manrope-latin-800-normal")) return;
        const next = html.includes("<!-- FONT_PRELOAD -->")
          ? html.replace("<!-- FONT_PRELOAD -->", tags)
          : html.replace("</head>", `    ${tags}\n  </head>`);
        writeFileSync(file, next);
      };
      const walk = (dir: string) => {
        for (const name of readdirSync(dir)) {
          const full = path.join(dir, name);
          if (statSync(full).isDirectory()) walk(full);
          else if (name.endsWith(".html") && !full.includes(`${path.sep}routes`) && name !== "routes.html") inject(full);
        }
      };
      walk(dist);
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(() => ({
  base: githubPagesBase(),
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), spaFallbackPlugin(), routeChunkPreloadPlugin(), fontPreloadPlugin(), fontDisplayOptionalPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    // Do not set manualChunks. Stage 1 split React into its own chunk and the
    // app crashed on load because other chunks ran before React initialized.
    // Leaflet, framer-motion, and Supabase are split with dynamic import().
  },
}));
