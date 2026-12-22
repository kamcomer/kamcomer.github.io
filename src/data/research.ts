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
    tags: ["gem5", "C++", "Caches", "SPEC CPU"],
    draft: false,
    date: "Fall 2026",
    report: "/reports/victim-cache.pdf",
    question:
      "A direct-mapped cache is quick and simple, but two addresses that share a slot keep " +
      "evicting each other. Norman Jouppi's 1990 fix was a tiny buffer that catches those " +
      "evicted lines. I built one in the gem5 simulator for Purdue's computer architecture " +
      "course to see how much it still helps, and on which programs.",
    diagram: `processor
    │
    ▼
┌──────────────┐
│ L1 cache     │  16 kB, direct-mapped
└──────────────┘
  │ evicted  ▲ hit: line
  ▼ line     │ moves back
┌──────────────┐
│ victim cache │  16 or 64 lines, 1 cycle
└──────────────┘
    │ miss
    ▼
┌──────────────┐
│ next cache   │  128 kB, 20 cycles
└──────────────┘
    │
    ▼
  memory`,
    approach: [
      "Wrote a new VictimCache component in C++ on top of gem5's own cache model, between the L1 caches and the original 128 kB cache.",
      "It stores only lines evicted from L1. A hit moves the line back up, and the line it replaces takes its place in the buffer.",
      "Added counters for inserts and swaps, then checked them against gem5's own statistics. Inserts matched L1 writebacks exactly in every run.",
      "Ran five SPEC benchmarks for 100 million instructions each, after skipping the first billion: no victim cache, 16 lines, and 64 lines.",
      "Repeated every victim cache run with gem5's built-in mostly-exclusive cache policy for comparison, 25 runs in total.",
    ],
    metrics: [
      { value: "12.8%", label: "best speedup, on exchange2 with 64 lines" },
      { value: "5.8%", label: "average speedup over five benchmarks with 16 lines (geometric mean)" },
      { value: "75–87%", label: "of L1 data misses caught by 16 lines, on the three programs that benefit" },
      { value: "1 kB", label: "of storage in the 16-line version" },
    ],
    tables: [
      {
        caption: "Speed relative to no victim cache",
        columns: ["Benchmark", "16 lines", "64 lines"],
        rows: [
          ["nab", "1.113×", "1.113×"],
          ["exchange2", "1.102×", "1.128×"],
          ["bwaves", "1.093×", "1.093×"],
          ["mcf", "0.996×", "0.999×"],
          ["lbm", "0.991×", "0.991×"],
        ],
      },
      {
        caption: "L1 misses caught by the victim cache",
        columns: ["Benchmark", "16 lines", "64 lines"],
        rows: [
          ["nab", "80.0%", "80.0%"],
          ["exchange2", "75.3%", "86.0%"],
          ["bwaves", "86.8%", "86.9%"],
          ["mcf", "10.4%", "15.5%"],
          ["lbm", "2.4%", "2.4%"],
        ],
      },
    ],
    findings: [
      {
        title: "A few lines are enough",
        body:
          "Sixteen lines captured nearly all of the benefit. Only exchange2 gained noticeably from " +
          "64, which matches the original paper's finding that a few entries remove most conflict misses.",
      },
      {
        title: "It can't help every program",
        body:
          "lbm streams through memory and most of mcf's misses go all the way to memory, so there " +
          "is little to catch. Both ran up to 0.9% slower because each miss makes an extra stop.",
      },
      {
        title: "Faster, not less traffic",
        body:
          "Trips to main memory didn't change. The gain comes from finding lines in one cycle that " +
          "would otherwise take 20 cycles in the next cache.",
      },
      {
        title: "gem5 already had one",
        body:
          "My version and gem5's mostly-exclusive policy gave identical results. In this setup the " +
          "built-in policy already behaves like Jouppi's victim cache.",
      },
    ],
  },
  {
    slug: "waiting-instruction-buffer",
    title: "Waiting Instruction Buffer",
    kicker: "Computer architecture",
    summary:
      "A waiting instruction buffer (WIB) moves instructions that depend on a long cache miss " +
      "out of the issue queue, freeing the processor to keep finding work it can do.",
    tags: ["gem5", "C++", "Out-of-order execution", "SPEC CPU"],
    draft: false,
    date: "Fall 2026",
    report: "/reports/waiting-instruction-buffer.pdf",
    question:
      "When a load misses in the cache, everything that depends on it sits in the processor's small " +
      "issue queue for hundreds of cycles and blocks other work. A 2002 paper by Lebeck and " +
      "colleagues proposed moving those instructions to a larger waiting area. I built that design " +
      "in the gem5 simulator for Purdue's computer architecture course to find out when it pays off.",
    diagram: `new instructions
      │
      ▼
┌─────────────┐  ready   ┌─────────┐
│ issue queue │ ───────▶ │ execute │
│ 32 entries  │          └─────────┘
└─────────────┘
  │ depends    ▲ data has
  ▼ on a miss  │ arrived
┌─────────────┐
│ waiting     │  256 to 2,048
│ buffer      │  entries
└─────────────┘`,
    approach: [
      "Added the buffer to gem5's out-of-order processor model in C++, mostly inside the issue queue.",
      "When a load misses, its dependents move out of the issue queue, and so do the instructions that depend on them. They return in program order once the data arrives.",
      "Prevented a deadlock where the queue fills with instructions waiting on the buffer: the oldest instruction in the processor may push out the youngest one still waiting.",
      "Tested four buffer sizes on five SPEC benchmarks, with the cache allowed 4, 16, or 64 misses at once.",
      "Ran each size again with the buffer off but the same larger window, to separate the buffer's effect from the effect of a bigger processor.",
    ],
    metrics: [
      { value: "2.6×", label: "best speedup, on mcf with 64 misses allowed at once" },
      { value: "13.7%", label: "speedup on lbm with the default limit of 4 misses" },
      { value: "32", label: "issue queue entries, unchanged in every configuration" },
      { value: "10–40×", label: "fewer forced evictions after I changed the eviction rule" },
    ],
    tables: [
      {
        caption: "2,048-entry buffer, 4 misses at once",
        columns: ["Benchmark", "Misses per 1,000", "Speedup", "From buffer alone"],
        rows: [
          ["mcf", "66.1", "1.081×", "1.052×"],
          ["lbm", "21.2", "1.137×", "1.122×"],
          ["bwaves", "2.5", "1.044×", "1.044×"],
          ["nab", "0.7", "1.022×", "1.000×"],
          ["exchange2", "0.0", "1.005×", "1.000×"],
        ],
      },
      {
        caption: "mcf when the cache allows more misses at once",
        columns: ["Misses allowed", "Baseline IPC", "With buffer", "Speedup"],
        rows: [
          ["4", "0.128", "0.139", "1.08×"],
          ["16", "0.156", "0.372", "2.38×"],
          ["64", "0.156", "0.409", "2.62×"],
        ],
      },
    ],
    findings: [
      {
        title: "The bottleneck moved",
        body:
          "mcf misses the most but first gained only 8%. The cache could track just 4 misses at " +
          "once and was blocked 87% of the time. Raising that limit let the buffer do its job.",
      },
      {
        title: "Overlap, not avoidance",
        body:
          "The buffer doesn't reduce cache misses. It lets the processor work on more of them at the " +
          "same time, and the speedup grows with how many overlap.",
      },
      {
        title: "Bigger alone doesn't do it",
        body:
          "At the default limit, a 2,048-entry window without the buffer gained little. Most of the " +
          "benefit arrived by 256 to 512 entries, since the buffer held 140 instructions or fewer on average.",
      },
      {
        title: "The first version thrashed",
        body:
          "Letting every returning instruction evict another made them bounce back and forth. " +
          "Limiting that to the oldest instruction fixed it, at a cost of 3% on mcf with the highest miss limit.",
      },
      {
        title: "Limits of the model",
        body:
          "The buffer is idealized: it has no access delay and can pick any eligible instruction. " +
          "Real hardware would be somewhat slower.",
      },
    ],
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
