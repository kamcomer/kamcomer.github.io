import type { Metric } from "./projects"

/**
 * Research and hardware design entries for the home page and /research/[slug].
 *
 * Every write-up field is optional: the page shows a labelled placeholder for each one that is
 * missing. While `draft` is true the entry is marked "Write-up in progress" and kept out of
 * search results and the sitemap.
 */
export interface ResearchTable {
  caption: string
  /** The first column holds the row labels */
  columns: string[]
  rows: string[][]
}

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
  /** ASCII sketch shown under the question */
  diagram?: string
  /** Setup, tools, and design steps */
  approach?: string[]
  /** Headline numbers, taken from the report */
  metrics?: Metric[]
  /** Detailed results, shown below the headline numbers */
  tables?: ResearchTable[]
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
    tags: ["VLSI", "45 nm CMOS", "Physical layout", "Circuit simulation"],
    draft: false,
    date: "Fall 2026",
    question:
      "How fast can a 16-bit adder be when it is built from individual transistors, and how much " +
      "of that speed survives once the wires are real? This was my design project for Purdue's " +
      "MOS VLSI course. The targets were a worst-case delay under 2 ns and under 850 fJ per " +
      "operation, in as little area as possible.",
    diagram: `           carry in
              │
              ▼
bits 0–3   [ ripple adder ] ───────▶ S0–S3
              │ C4
              ▼
bits 4–7   [ sum if 0 | sum if 1 ] ▶ S4–S7
              │ C8
              ▼
bits 8–11  [ sum if 0 | sum if 1 ] ▶ S8–S11
              │ C12
              ▼
bits 12–15 [ sum if 0 | sum if 1 ] ▶ S12–S15
              │
              ▼
           carry out`,
    approach: [
      "Split the adder into four 4-bit blocks. The first ripples normally; the other three compute both possible answers in advance and let the incoming carry pick one.",
      "Simulated two full adder circuits and chose the 28-transistor mirror adder. The 24-transistor transmission gate version had fewer devices, but was slower and used more energy.",
      "Used static CMOS multiplexers because each selected carry has to drive five multiplexers in the next block.",
      "Sized the transistors with logical effort, doubling the output inverters so that both stages of the carry path do similar work.",
      "Drew the full layout from mirrored blocks that share supply rails. It passes the design rule and layout-versus-schematic checks.",
      "Checked 26 test vectors before and after layout, covering block boundaries, overflow, and full-length carries. All gave the expected result.",
    ],
    metrics: [
      { value: "783 ps", label: "worst-case delay after layout, against a 2 ns limit" },
      { value: "231 fJ", label: "per operation after layout, against an 850 fJ limit" },
      { value: "249 µm²", label: "total layout area, 84% of it adder and multiplexer cells" },
      { value: "46%", label: "less energy at 0.749 V, while still meeting the delay limit" },
    ],
    tables: [
      {
        caption: "Before and after layout, at 1.0 V",
        columns: ["", "Schematic", "After layout", "Limit"],
        rows: [
          ["Delay", "403 ps", "783 ps", "2,000 ps"],
          ["Energy", "120.8 fJ", "230.7 fJ", "850 fJ"],
          ["Energy × delay", "48.7 yJ·s", "180.6 yJ·s", "1,700 yJ·s"],
        ],
      },
      {
        caption: "Lowering the supply voltage, after layout",
        columns: ["Supply", "Delay", "Energy", "Meets 2 ns"],
        rows: [
          ["1.0 V", "783 ps", "230.7 fJ", "Yes"],
          ["0.9 V", "1,018 ps", "185.9 fJ", "Yes"],
          ["0.8 V", "1,495 ps", "144.1 fJ", "Yes"],
          ["0.749 V", "1,967 ps", "124.4 fJ", "Yes"],
          ["0.7 V", "2,735 ps", "107.2 fJ", "No"],
        ],
      },
    ],
    findings: [
      {
        title: "Layout nearly doubles the delay",
        body:
          "The delay went from 403 ps to 783 ps. Timing each carry showed where it went: about 166 ps " +
          "came from inside the cells, and about 205 ps from carrying the signal between blocks " +
          "and driving the next set of multiplexers.",
      },
      {
        title: "A simple model goes a long way",
        body:
          "One 4-bit ripple plus three multiplexer delays predicted the schematic delay within " +
          "2.3%. After layout the same model came in 26% low, because it leaves out the wiring " +
          "between blocks.",
      },
      {
        title: "Uneven blocks are faster",
        body:
          "I also designed a version with 2-2-3-4-5 bit blocks. In schematic simulation it was " +
          "14.7% faster for 5.7% more energy. I didn't lay it out, and I estimate the gain would " +
          "shrink to about 7% once wiring is included.",
      },
      {
        title: "What I'd change",
        body:
          "The multiplexers could be placed more tightly to shrink the layout. With this much " +
          "margin on delay, smaller transistors off the critical path would also save area and energy.",
      },
    ],
  },
]
