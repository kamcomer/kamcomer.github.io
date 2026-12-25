/** Every project card, in the order they appear on /projects. The first three are on the home page. */
import type { ArtName } from "../components/site/Art.astro"

export interface Section {
  heading: string
  text?: string
  list?: string[]
}

export interface Work {
  href: string
  title: string
  when: string
  line: string
  art: ArtName
  /** Shown beside the write-up */
  facts: Record<string, string>
  /** Full write-up, for projects without an entry in projects.ts or research.ts */
  sections?: Section[]
}

export const work: Work[] = [
  {
    href: "/research/carry-select-adder/",
    title: "16-bit carry select adder",
    when: "Fall 2026",
    line: "A fully static CMOS adder that works out both answers early, then picks the right one.",
    art: "adder",
    facts: {
      Type: "Purdue, MOS VLSI Design",
      When: "Fall 2026",
      Focus: "CMOS circuit design and layout, 45 nm",
    },
  },
  {
    href: "/projects/kvstore/",
    title: "Distributed key-value store",
    when: "Personal project",
    line: "Raft consensus written from scratch, so the data survives when a server goes down.",
    art: "kvstore",
    facts: {
      Type: "Personal project",
      Tools: "Python, asyncio, FastAPI, Docker, Kubernetes, pytest",
      Focus: "Distributed systems",
    },
  },
  {
    href: "/projects/spectrometer/",
    title: "Fluorescence spectroscopy instrument",
    when: "Senior design, 2020",
    line: "A working instrument for the chemistry department. I led the team and designed the analog board.",
    art: "spectrometer",
    facts: {
      Type: "Senior design, Grand Valley State University",
      Role: "Team lead, analog circuitry and PCB",
      When: "2020",
    },
    sections: [
      {
        heading: "The idea",
        text:
          "Shine light of one color on a sample and measure the different color it gives off. That " +
          "signal is faint, so the analog electronics matter a lot.",
      },
      {
        heading: "My part",
        list: [
          "Led the team and coordinated the work",
          "Designed the analog circuitry",
          "Designed the printed circuit board",
        ],
      },
      {
        heading: "How it turned out",
        text:
          "COVID-19 cut off most lab access partway through the project. We reorganized the work, " +
          "kept going remotely, and finished with a functional prototype.",
      },
    ],
  },
  {
    href: "/research/victim-cache/",
    title: "Victim cache in gem5",
    when: "Fall 2026",
    line: "A tiny buffer that rescues data a processor's cache just threw out.",
    art: "victim",
    facts: { Type: "Purdue, Computer Architecture", When: "Fall 2026", Tools: "gem5, C++, SPEC CPU" },
  },
  {
    href: "/research/waiting-instruction-buffer/",
    title: "Waiting Instruction Buffer in gem5",
    when: "Fall 2026",
    line: "A published processor idea, built in a simulator, that keeps work moving through cache misses.",
    art: "wib",
    facts: {
      Type: "Purdue, Computer Architecture",
      When: "Fall 2026",
      Tools: "gem5, C++, SPEC CPU",
    },
  },
  {
    href: "/projects/http-server/",
    title: "HTTP server in C",
    when: "Personal project",
    line: "HTTP/1.1 straight on top of Linux sockets.",
    art: "http",
    facts: { Type: "Personal project", Tools: "C, POSIX sockets, CMake, Docker", Focus: "Systems programming" },
  },
  {
    href: "/projects/fastapi-mongo-movies/",
    title: "Movie app",
    when: "Personal project",
    line: "A movie browser with a React frontend and a FastAPI and MongoDB backend. You can try it live.",
    art: "movies",
    facts: {
      Type: "Personal project",
      Tools: "Python, FastAPI, MongoDB, React, TypeScript, Docker",
      Focus: "Full-stack web",
    },
  },
  {
    href: "/projects/tank-game/",
    title: "FPGA tank game",
    when: "Undergraduate coursework",
    line: "A two-player game built from digital logic, with no processor running it.",
    art: "tank",
    facts: {
      Type: "Grand Valley State University coursework",
      Focus: "FPGA and digital logic",
      Players: "2",
    },
    sections: [
      {
        heading: "The idea",
        text:
          "Build a video game out of hardware. Everything on screen comes from logic running in " +
          "parallel, in step with the display.",
      },
      {
        heading: "What I built",
        list: [
          "A VGA timing controller that drives the display",
          "Independent movement for two players",
          "Collision detection and hit detection",
        ],
      },
      {
        heading: "What stuck with me",
        text:
          "The timing controller became a module I could reuse in a bigger system. It was a clear " +
          "look at how something normally written as step-by-step software can be built as parallel " +
          "hardware instead.",
      },
    ],
  },
]

/** The card for a page, and the one its "Next" link goes to */
export function findWork(href: string) {
  const i = work.findIndex((w) => w.href === href)
  if (i < 0) throw new Error(`No entry for ${href} in src/data/work.ts`)
  return { item: work[i], next: work[(i + 1) % work.length] }
}
