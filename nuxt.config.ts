import tailwindcss from "@tailwindcss/vite";
import eslint from "vite-plugin-eslint2";

export default defineNuxtConfig({
				compatibilityDate: "2025-10-20",
				devtools: { enabled: true },

				modules: [
								"@nuxt/eslint",
								"@nuxt/fonts",
								"@nuxt/icon",
								"@nuxt/image",
								"@nuxt/ui",
								"nuxt-auth-utils",
								// "nitro-cloudflare-dev",
								"@vueuse/nuxt",
								"@nuxtjs/sitemap",
								"@nuxtjs/robots",
				],

				vite: {
								plugins: [
												tailwindcss(),
												eslint({
																fix: true,
												}),
								],
				},

				app: {
								head: {
												htmlAttrs: {
																lang: "id																															",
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

				nitro: {
								experimental: {
												websocket: true,
								},
								preset: "cloudflare_module",
								typescript: {
												tsConfig: {
																include: [
																				"../env.d.ts",
																				"../worker-configuration.d.ts",
																],
												},
								},
								imports: {
												dirs: [
																"~/utils/*/index.ts",
												],
								},
				},

				experimental: {
								typedPages: true,
								asyncContext: true,
								typescriptPlugin: true,
				},

				colorMode: {
								preference: "dark",
				},

				css: ["~/assets/main.css"],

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
								dirs: [
												"~~/shared/validations",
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
});