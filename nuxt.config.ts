// oxlint-disable typescript/prefer-ts-expect-error
// oxlint-disable typescript/ban-ts-comment
import tailwindcss from "@tailwindcss/vite"

export default defineNuxtConfig({
  compatibilityDate: "2026-02-24",
  devtools: { enabled: true },

  modules: [
    "@nuxt/fonts",
    "@nuxt/icon",
    "@nuxt/image",
    "@nuxt/ui",
    "nuxt-auth-utils",
    "@vueuse/nuxt",
    "@nuxtjs/sitemap",
    "@nuxtjs/robots",
    "@nuxtjs/i18n",
    "@pinia/nuxt",
    "@formkit/auto-animate/nuxt",
  ],

  runtimeConfig: {
    deepseekApiKey: "",
    simulateGeneration: "0",
    session: {
      password: "",
      cookie: {
        secure: false,
      },
    },
  },

  app: {
    head: {
      htmlAttrs: {
        lang: "en",
      },
      link: [
        {
          rel: "icon",
          type: "image/png",
          href: "/logo.png",
        },
      ],
    },
  },

  i18n: {
    defaultLocale: "en",
    locales: [
      {
        code: "en",
        name: "English",
        file: "en.json",
      },
      {
        code: "id",
        name: "Bahasa Indonesia",
        file: "id.json",
      },
    ],
  },

  vite: {
    // @ts-ignore
    plugins: [tailwindcss()],
    optimizeDeps: {
      include: ["animejs", "valibot"],
    },
  },

  nitro: {
    preset: "cloudflare-module",
    imports: {
      dirs: ["~/utils/*/index.ts"],
    },
    storage: {
      cache: { driver: "cloudflare-kv-binding", binding: "KV_CACHE" },
    },
    cloudflare: {
      deployConfig: false,
      nodeCompat: true,
    },
  },

  experimental: {
    typedPages: true,
  },

  css: ["~/assets/main.css"],
  colorMode: {
    preference: "dark",
  },

  typescript: {
    strict: true,
  },

  devServer: {
    port: 3100,
  },

  components: {
    dirs: [
      {
        path: "~/components/sections",
        prefix: "S",
      },
      "~/components",
    ],
  },

  site: {
    indexable: true,
    url: "https://seamt.fomnn.org",
    name: "AI-Powered Course Generator - Create AI Courses Instantly",
  },
  robots: {
    blockNonSeoBots: true,
  },
})
