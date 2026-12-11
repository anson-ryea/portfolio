// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from "@tailwindcss/vite";
import { wgslVitePlugin } from "vgpu/client";

const htmlCacheHeaders = {
  "Cache-Control": "public, max-age=0, must-revalidate",
  "Vercel-CDN-Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
  Vary: "Host",
};

function getBuildNumber(date = new Date()): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Hong_Kong",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(date)
      .map((part) => [part.type, part.value]),
  );
  return `${parts.year}${parts.month}${parts.day}.${parts.hour}${parts.minute}`;
}

export default defineNuxtConfig({
  devServer: { host: "localhost" },
  modules: [
    "@nuxt/icon",
    "@nuxt/image",
    "@nuxt/fonts",
    "@nuxtjs/seo",
    "@nuxt/content",
    "@nuxtjs/i18n",
    "motion-v/nuxt",
    "@pinia/nuxt",
    "@vercel/analytics",
    "@vercel/speed-insights",
    "oxc-nuxt",
  ],
  css: ["~/assets/css/main.css"],
  devtools: { enabled: true },
  app: {
    head: {
      title: "Anson Ng",
      link: [
        {
          rel: "icon",
          type: "image/png",
          href: "/favicon-96x96.png",
          sizes: "96x96",
        },
        { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
        { rel: "shortcut icon", href: "/favicon.ico" },
        {
          rel: "apple-touch-icon",
          sizes: "180x180",
          href: "/apple-touch-icon.png",
        },
        { rel: "manifest", href: "/site.webmanifest" },
        {
          rel: "preload",
          as: "font",
          type: "font/woff2",
          crossorigin: "anonymous",
          href: "/fonts/dm-sans.woff2",
        },
      ],
      meta: [
        {
          name: "theme-color",
          media: "(prefers-color-scheme: light)",
          content: "#f2f1ec",
        },
        {
          name: "theme-color",
          media: "(prefers-color-scheme: dark)",
          content: "#191e1f",
        },
        {
          "http-equiv": "origin-trial",
          content:
            "AiN4XsVqeaWOe9Hud1K93J6VX6Zp/QPho3eC+R5NyALOULW914qRnYlOI+KBzpan9cLxxWqDfd+kO393gqN5NwEAAABmeyJvcmlnaW4iOiJodHRwczovL3d3dy5hbjVvbi5jb206NDQzIiwiZmVhdHVyZSI6IkhUTUxJbkNhbnZhcyIsImV4cGlyeSI6MTc5MjQ1NDQwMCwiaXNTdWJkb21haW4iOnRydWV9",
        },
      ],
      script: [
        {
          innerHTML: `(function(){try{var d=document.documentElement;var t=localStorage.getItem('portfolio-theme');var dark=t==='dark'||((!t||t==='system')&&window.matchMedia('(prefers-color-scheme: dark)').matches);d.classList.toggle('dark',dark);var h=window.location.hostname.toLowerCase();d.setAttribute('data-persona',h.indexOf('audrye.')===0?'audrye':'anson');}catch(e){}})();`,
          tagPosition: "head",
        },
      ],
      noscript: [
        {
          innerHTML: "<style>.page-loader-overlay{display:none!important}</style>",
        },
      ],
    },
    pageTransition: { name: "page", mode: "out-in" },
  },
  site: {
    url: "https://www.an5on.com",
    name: "Anson Ng",
    indexable: true,
    trailingSlash: false,
  },
  sitemap: {
    zeroRuntime: true,
    xsl: false,
  },
  schemaOrg: {
    identity: {
      type: "Person",
      name: "Anson Ng",
      logo: "/favicon-96x96.png",
      url: "https://www.an5on.com",
      image: "/anson/hero.webp",
      sameAs: ["https://www.linkedin.com/in/an5on/"],
      jobTitle: "Undergraduate Student studying Computer Science",
    },
  },
  runtimeConfig: {
    public: {
      buildNumber: getBuildNumber(),
    },
  },
  future: {
    compatibilityVersion: 4,
  },
  compatibilityDate: "2026-07-01",
  nitro: {
    vercel: {
      functions: {
        runtime: "nodejs24.x",
      },
    },
  },
  vite: {
    plugins: [tailwindcss(), wgslVitePlugin()],
  },
  routeRules: {
    "/": { headers: htmlCacheHeaders },
    "/about": { headers: htmlCacheHeaders },
    "/sv": { headers: htmlCacheHeaders },
    "/sv/about": { headers: htmlCacheHeaders },
  },
  fonts: {
    families: [
      {
        name: "DM Sans",
        provider: "local",
        global: true,
      },
      {
        name: "Fraunces",
        provider: "local",
      },
      {
        name: "Geist Mono",
        provider: "fontsource",
      },
      {
        name: "Reenie Beanie",
        provider: "fontsource",
      },
      {
        name: "Array",
        provider: "local",
      },
    ],
  },
  i18n: {
    defaultLocale: "en",
    detectBrowserLanguage: false,
    locales: [
      { code: "en", name: "english", file: "en.json" },
      { code: "sv", name: "svenska", file: "sv.json" },
    ],
  },
  icon: {
    mode: "css",
    cssLayer: "base",
  },
  image: {
    format: ["avif", "webp"],
    vercel: {
      minimumCacheTTL: 60 * 60 * 24 * 30,
      formats: ["image/avif", "image/webp"],
    },
    screens: {
      xs: 375,
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280,
      "2xl": 1536,
    },
    presets: {
      hero: {
        modifiers: {
          quality: 85,
        },
      },
      board: {
        modifiers: {
          quality: 80,
        },
      },
      logo: {
        modifiers: {
          format: "webp",
          quality: 85,
        },
      },
    },
  },
});
