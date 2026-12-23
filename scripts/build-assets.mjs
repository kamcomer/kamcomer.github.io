// Regenerates public/resume.pdf and public/og-image.png with a local copy of Chrome.
// Set CHROME_PATH if Chrome isn't found.
import { execFile } from "node:child_process"
import { existsSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { promisify } from "node:util"
import { build, preview } from "astro"

const root = fileURLToPath(new URL("..", import.meta.url))
const chrome = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((path) => path && existsSync(path))
if (!chrome) throw new Error("Chrome not found. Set CHROME_PATH to its location.")

// Async, because the preview server below runs in this same process
const run = (...args) =>
  promisify(execFile)(chrome, ["--headless", "--disable-gpu", ...args], { timeout: 60_000 })

await run(
  "--hide-scrollbars",
  "--window-size=1200,630",
  `--screenshot=${root}public/og-image.png`,
  new URL("./og-image.html", import.meta.url).href,
)

await build({ root })
const server = await preview({ root })
try {
  await run("--no-pdf-header-footer", `--print-to-pdf=${root}public/resume.pdf`, `http://localhost:${server.port}/resume/`)
} finally {
  await server.stop()
}
