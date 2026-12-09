// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from "@tailwindcss/vite";
import { wgslVitePlugin } from "vgpu/client";
import pkg from "./package.json" with { type: "json" };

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
          innerHTML: `(function(){try{var d=document.documentElement;var t=localStorage.getItem('portfolio-theme');var dark=t==='dark'||((!t||t==='system')&&window.matchMedia('(prefers-color-scheme: dark)').matches);d.classList.toggle('dark',dark);var q=new URLSearchParams(window.location.search).get('mirror');var path=window.location.pathname;var p=q==='audrye'||q==='anson'?q:(path==='/audrye'||path.endsWith('/audrye')?'audrye':localStorage.getItem('portfolio-persona'));if(p==='audrye'){d.setAttribute('data-persona','audrye');}else{d.setAttribute('data-persona','anson');}}catch(e){}})();`,
          tagPosition: "head",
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
  },
  schemaOrg: {
    identity: {
      type: "Person",
      name: "Anson Ng",
      logo: "/favicon-96x96.png",
      url: "https://www.an5on.com",
      image: "/anson/portrait.jpg",
      sameAs: ["https://www.linkedin.com/in/an5on/"],
      jobTitle: "Undergraduate Student studying Computer Science",
    },
  },
  runtimeConfig: {
    public: {
      __APP_VERSION__: pkg.version,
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
    provider: "ipx",
    screens: {
      xs: 375,
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280,
      "2xl": 1536,
    },
  },
});
