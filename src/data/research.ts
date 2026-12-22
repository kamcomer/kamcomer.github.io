import type { Metric } from "./projects"

/**
 * Research and hardware design entries for the home page and /research/[slug].
 *
 * Every write-up field is optional: the page shows a labelled placeholder for each one that is
 * missing. While `draft` is true the entry is marked "Write-up in progress" and kept out of
 * search results and the sitemap.
 */
export interface ResearchEntry {
  slug: string
  title: string
  kicker: string
  /** What the topic is, in a sentence or two */
  summary: string
  tags: string[]
  draft: boolean
  /** When the work was done, e.g. "Fall 2026" */
  date?: string
  /** Co-authors to credit */
  collaborators?: string[]
  /** What the project set out to answer or build */
  question?: string
  /** Setup, tools, and design steps */
  approach?: string[]
  /** Headline numbers, taken from the report */
  metrics?: Metric[]
  /** What the numbers mean */
  findings?: { title: string; body: string }[]
  /** Path to the report in public/, e.g. "/reports/victim-cache.pdf" */
  report?: string
}

export const research: ResearchEntry[] = [
  {
    slug: "victim-cache",
    title: "Victim Cache",
    kicker: "Computer architecture",
    summary:
      "A victim cache is a small buffer that holds lines recently evicted from a larger cache, " +
      "so a conflict miss can be served without a trip to the next level of memory.",
    tags: ["Caches"],
    draft: true,
  },
  {
    slug: "waiting-instruction-buffer",
    title: "Waiting Instruction Buffer",
    kicker: "Computer architecture",
    summary:
      "A waiting instruction buffer (WIB) moves instructions that depend on a long cache miss " +
      "out of the issue queue, freeing the processor to keep finding work it can do.",
    tags: ["Out-of-order execution"],
    draft: true,
  },
  {
    slug: "carry-select-adder",
    title: "Carry Select Adder",
    kicker: "Digital design",
    summary:
      "A carry select adder computes each block's sum for both possible carry-ins at once, then " +
      "picks the right one when the carry arrives, trading extra area for speed.",
    tags: ["Arithmetic circuits"],
    draft: true,
  },
]
