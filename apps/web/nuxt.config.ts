// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-12-11',
  devtools: { enabled: true },

  modules: ['@nuxt/eslint', '@nuxt/ui', '@nuxtjs/i18n', '@pinia/nuxt'],

  css: ['~/assets/css/main.css'],

  app: {
    head: {
      // Android: the on-screen keyboard shrinks the page instead of covering its
      // bottom, so the editor and the line being typed stay visible.
      viewport: 'width=device-width, initial-scale=1, interactive-widget=resizes-content',
    },
  },

  // Phase 1 is a static site (`nuxt generate`). Server rendering is chosen per
  // page: off for the editor and presentation builder, on for reader pages later.
  routeRules: {
    '/': { ssr: false },
    '/dev/**': { ssr: false },
  },

  nitro: {
    // Pages not linked from `/` must be listed so the static build includes them.
    prerender: { routes: ['/dev/typing-test', '/dev/ppt-test'] },
  },

  i18n: {
    strategy: 'no_prefix',
    defaultLocale: 'en',
    locales: [{ code: 'en', language: 'en', name: 'English', file: 'en.json' }],
    // The static site has no server to answer message requests, so write them as files.
    experimental: { prerenderMessages: true },
  },

  typescript: {
    strict: true,
  },
})
