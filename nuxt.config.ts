// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  devServer: {
    host: '0.0.0.0',
    port: 3000,
  },
  css: ['~/assets/css/main.css'],
  vite: {
    plugins: [tailwindcss()],
  },
  runtimeConfig: {
    public: {
      apiBase: '/api/v1',
    },
  },
  nitro: {
    routeRules: {
      '/api/**': {
        // Адрес backend берётся из .env (API_PROXY_TARGET)
        proxy: `${process.env.API_PROXY_TARGET || 'http://api.olushkiny-igrushki.loc/api'}/**`,
      },
    },
    devProxy: {
      '/api/**': {
        target: `${process.env.API_PROXY_TARGET || 'http://api.olushkiny-igrushki.loc/api'}`,
        changeOrigin: true,
      },
    },
  },
  app: {
    head: {
      title: 'Олюшкины игрушки',
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
      ],
    },
  },
})
