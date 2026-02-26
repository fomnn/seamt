// oxlint-disable typescript/prefer-ts-expect-error
// oxlint-disable typescript/ban-ts-comment
import tailwindcss from "@tailwindcss/vite"

export default defineNuxtConfig({
  compatibilityDate: "2025-10-20",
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
  ],

  runtimeConfig: {
    databaseUrl: "",
    deepseekApiKey: "",
    redisHost: "127.0.0.1",
    redisPort: 6380,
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
        lang: "id",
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

  vite: {
    // @ts-ignore
    plugins: [tailwindcss()],
  },

  nitro: {
    experimental: {
      websocket: true,
    },
    preset: "node_server",
    imports: {
      dirs: ["~/utils/*/index.ts"],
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
