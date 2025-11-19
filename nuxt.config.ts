import tailwindcss from '@tailwindcss/vite'
import eslint from 'vite-plugin-eslint2'

export default defineNuxtConfig({
  compatibilityDate: '2025-10-20',
  devtools: { enabled: true },

  modules: [
    '@nuxt/eslint',
    '@nuxt/fonts',
    '@nuxt/icon',
    '@nuxt/image',
    '@nuxt/ui',
    'nuxt-auth-utils',
    '@vueuse/nuxt',
  ],

  vite: {
    plugins: [
      tailwindcss(),
      eslint({
        fix: true,
      }),
    ],
  },

  devServer: {
    port: 3000,
  },

  nitro: {
    experimental: {
      websocket: true,
    },
    preset: 'cloudflare_module',
    cloudflare: {
      deployConfig: true,
      nodeCompat: true,
    },
    typescript: {
      tsConfig: {
        include: [
          '../env.d.ts',
          '../worker-configuration.d.ts',
        ],
      },
    },
  },

  runtimeConfig: {
    deepseekApiKey: '',
    redis: {
      host: 'localhost',
      port: 6379,
    },
    dbFileName: '',
  },

  experimental: {
    typedPages: true,
    asyncContext: true,
    typescriptPlugin: true,
  },

  colorMode: {
    preference: 'dark',
  },

  css: ['~/assets/main.css'],

  typescript: {
    strict: true,
    typeCheck: true,
  },

  eslint: {
    checker: true,
    config: {
      standalone: false,
    },
  },

  imports: {
    imports: [
      {
        from: 'destr',
        name: 'destr',
      },
    ],
    dirs: [
      '~~/shared/validations',
    ],
  },
})
