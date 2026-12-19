import { createRoot } from "react-dom/client";
import "@fontsource/manrope/latin-800.css";
import "@fontsource/manrope/cyrillic-800.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/cyrillic-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/cyrillic-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/cyrillic-600.css";
import "@fontsource/caveat/latin-500.css";
import "@fontsource/caveat/cyrillic-500.css";
import "@fontsource/jetbrains-mono/latin-500.css";
import "@fontsource/jetbrains-mono/cyrillic-500.css";
import "@fontsource/oswald/latin-500.css";
import "@fontsource/oswald/cyrillic-500.css";
import "@fontsource/oswald/cyrillic-ext-500.css";
import "@fontsource/oswald/latin-600.css";
import "@fontsource/oswald/cyrillic-600.css";
import "@fontsource/oswald/cyrillic-ext-600.css";
import "@fontsource/oswald/latin-700.css";
import "@fontsource/oswald/cyrillic-700.css";
import "@fontsource/oswald/cyrillic-ext-700.css";
import "@fontsource/bitter/latin-400.css";
import "@fontsource/bitter/cyrillic-400.css";
import "@fontsource/bitter/cyrillic-ext-400.css";
import "@fontsource/bitter/latin-700.css";
import "@fontsource/bitter/cyrillic-700.css";
import "@fontsource/bitter/cyrillic-ext-700.css";
import "@fontsource/manrope/cyrillic-ext-800.css";
import "@fontsource/inter/cyrillic-ext-400.css";
import "@fontsource/caveat/cyrillic-ext-500.css";
import "@fontsource/jetbrains-mono/cyrillic-ext-500.css";
import App from "./App.tsx";
import "./index.css";

if (import.meta.env.VITE_FONTS === "google") {
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href =
    "https://fonts.googleapis.com/css2?family=Manrope:wght@800&family=Inter:wght@400;500;600&family=Caveat:wght@500&family=JetBrains+Mono:wght@500&family=Oswald:wght@500;600;700&family=Bitter:wght@400;700&display=swap";
  document.head.appendChild(link);
}

createRoot(document.getElementById("root")!).render(<App />);

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => undefined);
  });
}
