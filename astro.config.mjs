import { defineConfig } from "astro/config"
import sitemap from "@astrojs/sitemap"
import tailwindcss from "@tailwindcss/vite"
import { research } from "./src/data/research.ts"

// Pages marked noindex stay out of the sitemap too
const unlisted = ["/industrial", ...research.filter((r) => r.draft).map((r) => `/research/${r.slug}/`)]

export default defineConfig({
  site: "https://kamcomer.github.io",
  base: "/",
  integrations: [sitemap({ filter: (page) => !unlisted.some((path) => page.includes(path)) })],
  vite: {
    plugins: [tailwindcss()],
  },
})
