// Almirah runs as a pure client-side app: there is no server, no backend,
// no telemetry. Everything lives in the browser and on the user's device.
export default defineNuxtConfig({
  compatibilityDate: "2025-01-01",
  // No SSR: this is a local-first SPA. Nothing to render on a server that
  // does not exist, and the whole point is data never leaves the device.
  ssr: false,
  devtools: { enabled: true },

  modules: ["@pinia/nuxt", "@vite-pwa/nuxt", "@nuxtjs/i18n"],

  i18n: {
    strategy: "no_prefix",
    defaultLocale: "en",
    vueI18n: "./i18n.config.ts",
    detectBrowserLanguage: { useCookie: true, cookieKey: "almirah_lang", redirectOn: "no prefix" },
    locales: [
      { code: "en", name: "English" },
      { code: "ml", name: "മലയാളം" },
      { code: "hi", name: "हिंदी" },
    ],
  },

  // Privacy-first, cookieless analytics on the LANDING PAGE ONLY, and only when
  // a domain is configured. The app itself is never tracked. Off by default.
  runtimeConfig: {
    public: {
      plausibleDomain: process.env.NUXT_PUBLIC_PLAUSIBLE_DOMAIN || "",
      plausibleSrc: process.env.NUXT_PUBLIC_PLAUSIBLE_SRC || "https://plausible.io/js/script.js",
    },
  },

  css: [
    // Self-hosted fonts (offline-first, no CDN). Latin + Malayalam.
    "@fontsource-variable/manrope",
    "@fontsource-variable/fraunces",
    "@fontsource/manjari/malayalam-400.css",
    "@fontsource/manjari/malayalam-700.css",
    "~/assets/css/main.css",
  ],

  app: {
    // Snappy opacity fade — quick enough to feel instant, no fly-in.
    pageTransition: { name: "page", mode: "out-in" },
    head: {
      title: "Almirah",
      meta: [
        { charset: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        {
          name: "description",
          content:
            "Your family's smart almirah — private, local-first document lifecycle manager.",
        },
      ],
      htmlAttrs: { lang: "en" },
      link: [{ rel: "icon", type: "image/svg+xml", href: "/favicon.svg" }],
    },
  },

  pwa: {
    registerType: "autoUpdate",
    manifest: {
      name: "Almirah",
      short_name: "Almirah",
      description:
        "Private, local-first manager for your family's important documents.",
      theme_color: "#1b3a5b",
      background_color: "#f7f5f0",
      display: "standalone",
      lang: "en",
    },
    workbox: {
      // App shell is fully precached so it opens offline.
      globPatterns: ["**/*.{js,css,html,svg,png,woff2}"],
    },
    devOptions: { enabled: false },
  },
});
