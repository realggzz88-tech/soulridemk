import type { Route } from "@/data/routes";
import type { Spot } from "@/data/spots";

const regionMk: Record<Spot["region"] | Route["region"], string> = {
  West: "Западна Македонија",
  Central: "Централна Македонија",
  East: "Источна Македонија",
  "Multi-Region": "повеќе краишта на Македонија",
};

const difficultyMk: Record<Route["difficulty"], string> = {
  Easy: "лесна",
  Moderate: "средна",
  Challenging: "тешка",
};

export const homeSeo = {
  title: "SoulRide · Заборавените патишта на Македонија",
  description:
    "Мото и планинарење низ Северна Македонија: скриени места, планински превои, езера и рути. SoulRide ги собира патиштата што картите ги забораваат.",
  path: "/",
};

export const spotsSeo = {
  title: "Места за возење и планинарење",
  description:
    "Сите места за мото и пешачење во Западна, Централна и Источна Македонија. Филтрирај по регион и пронајди го следниот видиковец со SoulRide.",
  path: "/spots",
};

export const routesSeo = {
  title: "Рути низ Северна Македонија",
  description:
    "Рути за мото и планинарење низ Северна Македонија, со растојание, тежина и постојки. Избери јамка и тргни со SoulRide.",
  path: "/routes",
};

type Localized = { mk: string; en: string };

export function seoLine(lang: "mk" | "en", value: Localized): string {
  return value[lang];
}

export const aboutSeo = {
  title: { mk: "За SoulRide", en: "About SoulRide" },
  description: {
    mk: "SoulRide е водич за мото-патувања и планинарење низ Македонија. Заедно ги бараме заборавените патишта, видиковци и локални приказни.",
    en: "SoulRide is a guide to motorcycle trips and hiking across Macedonia. Together we look for the forgotten roads, viewpoints and local stories.",
  },
  path: "/about",
};

export const loginSeo = {
  title: { mk: "Најава", en: "Sign in" },
  description: {
    mk: "Најави се на SoulRide за да ги зачуваш местата, рутите и разговорот со другите возачи.",
    en: "Sign in to SoulRide to keep your places, routes and conversation with other riders.",
  },
  path: "/login",
};

export const signupSeo = {
  title: { mk: "Регистрација", en: "Sign up" },
  description: {
    mk: "Отвори профил на SoulRide и приклучи се кон возачите што ја истражуваат Македонија.",
    en: "Open a SoulRide profile and join the riders exploring Macedonia.",
  },
  path: "/signup",
};

export const chatSeo = {
  title: { mk: "Заедница", en: "Community" },
  description: {
    mk: "Разговор на заедницата SoulRide за возачи и планинари во Македонија.",
    en: "The SoulRide community conversation for riders and hikers in Macedonia.",
  },
  path: "/chat",
};

export const favoritesSeo = {
  title: { mk: "Омилени места", en: "Favourite places" },
  description: {
    mk: "Зачувани места на овој уред. Најави се за да ги водиш со себе на SoulRide.",
    en: "Places saved on this device. Sign in to take them with you on SoulRide.",
  },
  path: "/favorites",
};

export const suggestSeo = {
  title: { mk: "Предложи скриено место", en: "Suggest a hidden place" },
  description: {
    mk: "Испрати место што го знаеш. Предлогот останува на преглед и не се објавува само од себе.",
    en: "Send a place you know. The suggestion stays in review and is not published on its own.",
  },
  path: "/suggest",
};

export const creditsSeo = {
  title: "Фотографии и лиценци",
  description:
    "Автор и лиценца за секоја фотографија на SoulRide. Сликите се од Wikimedia Commons и се чуваат на нашиот домен.",
  path: "/credits",
};

export const profileSeo = {
  title: { mk: "Профил", en: "Profile" },
  description: {
    mk: "Твојот SoulRide профил: биографија, мотор и зачувани рути.",
    en: "Your SoulRide profile: biography, motorcycle and saved routes.",
  },
  path: "/profile",
};

export const notFoundSeo = {
  title: { mk: "Страницата не е пронајдена", en: "Page not found" },
  description: {
    mk: "Оваа адреса не постои на SoulRide. Врати се на почетната или избери место за возење низ Македонија.",
    en: "This address does not exist on SoulRide. Go back home or choose a place to ride in Macedonia.",
  },
};

export function spotSeo(spot: Spot, lang: "mk" | "en" = "mk", title = spot.title) {
  if (lang === "en") {
    return {
      title: `${title} · Riding spot`,
      description: spot.description,
      path: `/spots/${spot.id}`,
    };
  }
  return {
    title: `${title} · Место за возење`,
    description: `${title} е место за мото и планинарење во ${regionMk[spot.region]}. Видиковци, совети за возачи и карта на SoulRide.`,
    path: `/spots/${spot.id}`,
  };
}

export function routeSeo(route: Route, lang: "mk" | "en" = "mk", title = route.title) {
  if (lang === "en") {
    return {
      title: `${title} · Route`,
      description: route.description,
      path: `/routes/${route.id}`,
    };
  }
  return {
    title: `${title} · Рута`,
    description: `${title} е рута низ ${regionMk[route.region]}. Растојание ${route.distance}, тежина ${difficultyMk[route.difficulty]}. SoulRide водич за мото и планинарење.`,
    path: `/routes/${route.id}`,
  };
}
