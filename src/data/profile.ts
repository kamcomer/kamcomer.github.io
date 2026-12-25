export { projects, sideProjects } from "./projects"
export type { Project, SideProject } from "./projects"
import type { Metric } from "./projects"
import type { Section } from "./work"

export interface Profile {
  name: string
  role: string
  location: string
  /** Flip to false when not looking; drives the status badge in the hero */
  openToWork: boolean
  /** Shown in the badge and on the resume while openToWork is true */
  availability: string
  headline: string
  tagline: string
  /** Opening line of the resume */
  resumeSummary: string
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
  /** Gives the job its own page at /employment/[slug] */
  slug?: string
  /** Small note next to the company, e.g. a former name */
  note?: string
  where?: string
  start: string
  end: string
  /** Expected graduation year for a degree in progress */
  expected?: string
  summary: string
  /** Detailed bullets for the resume page, shown in place of the summary */
  highlights?: string[]
  /** Headline number shown on the job card and its page */
  result?: Metric
  /** Body of the job page; needed when slug is set */
  page?: Section[]
  tech: string[]
  /** Courses to list for a degree, shown in place of tech and on the resume */
  courses?: string[]
  kind: "work" | "education"
}

export const profile: Profile = {
  name: "Kameron Comer",
  role: "Software Engineer",
  location: "Remote, US",
  openToWork: true,
  availability: "Open to internships or full-time work while I study",
  headline: "Hi, I'm Kam, an engineer who works from the chip up to the platform.",
  tagline:
    "I started in embedded automotive systems, moved into software infrastructure, and am now " +
    "studying computer engineering at Purdue.",
  resumeSummary:
    "Software engineer with a background in embedded systems and software infrastructure. " +
    "Currently completing a master's in electrical and computer engineering.",
  bio: [
    "I got into engineering through microcontrollers and the question of what was really going on " +
      "behind the blinking LEDs. That led to an electrical engineering degree and a job working on " +
      "embedded automotive systems.",
    "From there I moved up the stack into software infrastructure. The further up I went, the more " +
      "curious I got about what the abstractions were hiding, so I went back to school to study the " +
      "hardware underneath.",
    "These days I'm most interested in computer architecture, embedded systems, and getting machine " +
      "learning to run well on small, power-limited hardware.",
  ],
  focus: ["Computer architecture", "Embedded systems", "Software infrastructure"],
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
    name: "Languages",
    code: "LANG",
    skills: ["Python", "C", "C++", "JavaScript", "TypeScript", "SQL", "PHP"],
    proof: ["kvstore", "http-server", "kshell"],
  },
  {
    name: "Software",
    code: "SOFT",
    skills: ["FastAPI", "REST APIs", "async I/O", "Vue.js", "pandas", "NumPy", "React (projects)"],
    proof: ["Synfinii", "fastapi-mongo-movies"],
  },
  {
    name: "Infrastructure",
    code: "INFR",
    skills: ["Docker", "Jenkins", "CI/CD", "Linux", "Git", "MS SQL", "MongoDB (projects)", "Kubernetes (projects)"],
    proof: ["Synfinii", "kvstore"],
  },
  {
    name: "Embedded and hardware",
    code: "EMBD",
    skills: [
      "CAN",
      "LIN",
      "UDS",
      "SPI",
      "I2C",
      "UART",
      "hardware-in-the-loop simulation",
      "FPGA design",
      "PCB design",
      "CMOS circuit design",
      "gem5",
    ],
    proof: ["Gentex", "Magna"],
  },
]

export const roles: Role[] = [
  {
    title: "M.S. Electrical and Computer Engineering",
    company: "Purdue University",
    start: "2026",
    end: "Present",
    expected: "2028",
    summary: "Online master's program, started in August 2026.",
    tech: [],
    courses: ["Computer Architecture (ECE 565)", "MOS VLSI Design (ECE 559)"],
    kind: "education",
  },
  {
    title: "Software Engineer (Automation)",
    company: "Synfinii",
    slug: "synfinii",
    note: "Formerly SalesPage",
    where: "Remote",
    start: "2023",
    end: "2025",
    summary: "Built an internal developer platform from scratch at a fintech company.",
    highlights: [
      "Designed and built an internal developer platform with a Python execution engine and a Vue.js and TypeScript frontend, packaged with Docker Compose.",
      "Owned the Jenkins CI/CD pipelines and pull request preview environments, and cut release regression cycles by 60%.",
      "Built data pipelines with Python async I/O, pandas, and NumPy, with structured logging and tracing for debugging in production.",
      "Coordinated release checks across services and separate client environments.",
      "Wrote shared Python libraries and documentation that other teams adopted.",
    ],
    result: { value: "60%", label: "shorter release regression cycles" },
    page: [
      {
        heading: "The problem",
        text:
          "Changes had to be checked across several services and client-specific staging " +
          "environments. Teams needed one repeatable way to do that before each release.",
      },
      {
        heading: "What I built",
        list: [
          "An internal platform with a Python execution engine, a Vue.js frontend, and Selenium integration, packaged with Docker Compose",
          "CI/CD pipelines in Jenkins, plus preview environments for checking a pull request before merging",
          "Workflows that coordinated checks across services and per-client environments",
          "Data pipelines built on Python async I/O",
          "Shared Python libraries and documentation, so other teams could use the platform without knowing its internals",
        ],
      },
      {
        heading: "How it turned out",
        list: ["Release regression cycles got 60% shorter", "Other teams adopted the shared libraries"],
      },
    ],
    tech: ["Python", "FastAPI", "Vue.js", "TypeScript", "Docker Compose", "MS SQL", "Jenkins", "Selenium"],
    kind: "work",
  },
  {
    title: "Embedded Test Engineer",
    company: "Gentex",
    slug: "gentex",
    where: "Zeeland, Michigan",
    start: "2020",
    end: "2024",
    summary: "Built simulation tools and debugged embedded hardware for automotive vision systems.",
    highlights: [
      "Built hardware-in-the-loop simulation systems in C, including synthetic camera input for validating embedded vision systems.",
      "Debugged embedded components over CAN, LIN, SPI, I2C, and UART.",
      "Introduced fuzz testing for Bluetooth and Wi-Fi hardware.",
      "Maintained and extended an internal PHP web service.",
    ],
    result: { value: "5", label: "hardware protocols debugged: CAN, LIN, SPI, I2C, UART" },
    page: [
      {
        heading: "The problem",
        text:
          "A camera system in a car has to react to scenes that are hard to recreate on demand. " +
          "Validating one means feeding it the same scene again and again and getting a " +
          "trustworthy answer each time.",
      },
      {
        heading: "What I worked on",
        list: [
          "Simulation tools that generated synthetic camera input, so vision systems could be validated repeatably",
          "Hardware-in-the-loop systems in C that modeled how real devices behave",
          "Fuzz testing for Bluetooth and Wi-Fi hardware",
          "Signal and protocol debugging across CAN, LIN, SPI, I2C, and UART",
          "Features and deployments for an internal PHP web service",
        ],
      },
      {
        heading: "A note on detail",
        text: "This was work on automotive products, so this page sticks to an overview.",
      },
    ],
    tech: ["C", "PHP", "LabVIEW", "CAN", "LIN", "SPI", "I2C", "UART"],
    kind: "work",
  },
  {
    title: "Electrical Engineering Co-op",
    company: "Magna International",
    start: "2017",
    end: "2020",
    summary:
      "Checked how automotive hardware held up under environmental and electrical stress, and " +
      "built circuit boards for the test fixtures.",
    tech: ["PCB design", "Circuit design"],
    kind: "work",
  },
  {
    title: "Controls Engineer Intern",
    company: "Dematic",
    start: "2017",
    end: "2017",
    summary: "Tested and calibrated conveyor control modules on site.",
    tech: ["PLC", "Controls"],
    kind: "work",
  },
  {
    title: "B.S. Electrical Engineering, Minor in Mathematics",
    company: "Grand Valley State University",
    start: "2015",
    end: "2020",
    summary: "Embedded systems, controls, and signal processing.",
    tech: ["Embedded", "DSP", "Controls"],
    kind: "education",
  },
]

/** Jobs with a page of their own, newest first */
export const jobs = roles.filter((r) => r.slug)

/** "2023 to 2025", or one year when a role started and ended in it */
export const span = (r: Role) => (r.start === r.end ? r.start : `${r.start} to ${r.end}`)

/** Fixed to the Gentex and Synfinii dates above, so it can't drift; update it with the next role */
export const experience = { years: 5, span: "2020–2025" }
