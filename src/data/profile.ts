export { projects, sideProjects } from "./projects"
export type { Project, SideProject } from "./projects"

export interface Profile {
  name: string
  role: string
  location: string
  /** Flip to false when not looking; drives the status badge in the hero */
  openToWork: boolean
  headline: string
  tagline: string
  bio: string[]
  focus: string[]
}

export interface Social {
  github: string
  linkedin: string
  email: string
}

export interface SkillGroup {
  name: string
  code: string
  skills: string[]
  /** Repos or roles that back these skills up */
  proof: string[]
}

export interface Role {
  title: string
  company: string
  start: string
  end: string
  summary: string
  /** Detailed bullets for the resume page, shown in place of the summary */
  highlights?: string[]
  tech: string[]
  /** Courses to list for a degree, shown in place of tech and on the resume */
  courses?: string[]
  kind: "work" | "education"
}

export interface Result {
  value: string
  label: string
  source: string
  href: string
}

export const profile: Profile = {
  name: "Kameron Comer",
  role: "Software Engineer",
  location: "Remote, US",
  openToWork: true,
  headline: "I build the systems underneath the product.",
  tagline:
    "Backend services, platform tooling, and embedded-adjacent engineering, built to stay up and easy to reason about.",
  bio: [
    "I build backend services, internal platforms, and low-level systems with a focus on " +
      "reliability, observability, and ownership across the full delivery cycle.",
    "My background blends Python platform work, embedded validation across automotive " +
      "protocols, and simulation tooling used to validate image recognition systems for " +
      "automotive safety, which gave me a deep respect for systems that have to work every time.",
    "I'm currently pursuing an M.S. in Electrical and Computer Engineering at Purdue University.",
  ],
  focus: ["Distributed systems", "Platform & test infra", "Embedded tooling"],
}

export const social: Social = {
  github: "kamcomer",
  linkedin: "kameron-comer",
  email: "kameroncomer@gmail.com",
}

export const links = {
  github: `https://github.com/${social.github}`,
  linkedin: `https://www.linkedin.com/in/${social.linkedin}`,
  email: `mailto:${social.email}`,
}

/** What public/resume.pdf is called once downloaded */
export const resumeFile = "Kameron-Comer-Resume.pdf"

export const skillGroups: SkillGroup[] = [
  {
    name: "Core Languages",
    code: "LANG",
    skills: ["Python", "C / C++", "TypeScript", "SQL", "PHP"],
    proof: ["kvstore", "http-server", "kshell"],
  },
  {
    name: "Backend & Platform",
    code: "PLAT",
    skills: ["FastAPI", "REST / RPC", "Async I/O", "Jenkins CI", "Observability"],
    proof: ["Synfinii", "fastapi-mongo-movies"],
  },
  {
    name: "Infrastructure & Data",
    code: "INFR",
    skills: ["Docker", "Kubernetes", "Linux", "MS SQL", "pandas / NumPy"],
    proof: ["kvstore", "Gentex"],
  },
  {
    name: "Embedded Systems",
    code: "EMBD",
    skills: ["CAN / LIN", "UDS", "SPI / I2C / UART", "HIL tooling", "PCB bring-up"],
    proof: ["Gentex", "Magna"],
  },
]

export const roles: Role[] = [
  {
    title: "M.S. Electrical and Computer Engineering",
    company: "Purdue University",
    start: "2026",
    end: "Present",
    summary: "Graduate study in electrical and computer engineering, started August 2026.",
    tech: [],
    courses: ["Computer Architecture (ECE 565)", "MOS VLSI Design (ECE 559)"],
    kind: "education",
  },
  {
    title: "Software Engineer, Automation & Quality",
    company: "Synfinii",
    start: "2023",
    end: "2025",
    summary:
      "Built a greenfield internal platform in Python that improved release confidence, " +
      "accelerated regression cycles, and ran large-scale automated testing across isolated " +
      "customer environments.",
    highlights: [
      "Designed and built a greenfield four-service internal platform from scratch using Docker Compose, Python, MS SQL, and Vue.js with TypeScript.",
      "Owned CI/CD infrastructure end-to-end with a local Jenkins server and PR preview environments, reducing release regression cycles by 60%.",
      "Built async processing pipelines with Python async I/O and added structured logging, distributed tracing, and observability instrumentation for production debugging.",
      "Orchestrated thousands of automated test runs across isolated customer environments and authored reusable Python libraries adopted across multiple teams.",
      "Used FastAPI for REST API design and pandas and NumPy for internal data processing workflows while leading code reviews and maintaining documentation.",
    ],
    tech: ["Python", "FastAPI", "Docker Compose", "MS SQL", "Jenkins"],
    kind: "work",
  },
  {
    title: "Embedded Test Engineer",
    company: "Gentex Corporation",
    start: "2020",
    end: "2024",
    summary:
      "Built validation and simulation tooling for automotive safety systems, including " +
      "image-recognition validation, protocol-level debugging, and firmware hardening across " +
      "safety-critical interfaces.",
    highlights: [
      "Built safety-critical embedded systems tooling in C, including hardware-in-the-loop simulation systems and GNU Make-based build tooling.",
      "Contributed to internal simulation tooling used to validate embedded image recognition systems for automotive safety applications.",
      "Performed protocol-level debugging across CAN, UDS, SPI, I2C, UART, and LIN interfaces with fuzz testing and memory analysis to harden firmware.",
      "Worked within ISO 26262-compliant automotive programs while maintaining and extending an internal PHP and Kubernetes-backed test tracking service.",
      "Supported a system hosting more than one million test case results and improved classification of safety and cybersecurity requirements for release decisions.",
    ],
    tech: ["C", "HIL", "CAN", "LIN", "SPI", "I2C", "Kubernetes"],
    kind: "work",
  },
  {
    title: "Electrical Engineering Co-op",
    company: "Magna International",
    start: "2017",
    end: "2020",
    summary:
      "Validated automotive hardware under environmental and electrical stress and built " +
      "PCB-based test fixtures for product verification.",
    tech: ["PCB Design", "Circuit Design"],
    kind: "work",
  },
  {
    title: "Controls Engineer Intern",
    company: "Dematic",
    start: "2017",
    end: "2017",
    summary:
      "Tested and calibrated conveyor control modules on site for industrial automation " +
      "deployments.",
    tech: ["PLC", "Controls"],
    kind: "work",
  },
  {
    title: "B.S. Electrical Engineering",
    company: "Grand Valley State University",
    start: "2015",
    end: "2020",
    summary:
      "Embedded systems, controls, DSP, and hardware-software integration.",
    tech: ["Embedded", "DSP", "Controls"],
    kind: "education",
  },
]

/** Fixed to the Gentex and Synfinii dates above, so it can't drift; update it with the next role */
export const experience = { years: 5, span: "2020–2025" }

/** Headline results for the strip under the hero. Each one is backed up at `href` */
export const results: Result[] = [
  {
    value: "60%",
    label: "shorter release regression cycles, from the CI/CD and PR preview setup I owned",
    source: "Synfinii",
    href: "/resume/",
  },
  {
    value: "1M+",
    label: "test case results hosted by an internal test system I supported",
    source: "Gentex",
    href: "/resume/",
  },
  {
    value: "2.6×",
    label: "best-case speedup in a simulated processor (mcf benchmark, 64 cache misses allowed at once)",
    source: "Purdue research",
    href: "/research/waiting-instruction-buffer/",
  },
]
