/**
 * A tiny out-of-order processor, with or without a waiting instruction buffer (WIB), following the
 * design on the page: a load that misses gives up its issue queue spot, its dependents move to the
 * buffer, and they return in program order, ahead of new work, once the data arrives. If the queue
 * is full, only the oldest unfinished instruction may push another one out.
 * No DOM access: WibDemo.astro calls step() and draws the result.
 */

export const QUEUE_SPOTS = 4
export const BUFFER_SPOTS = 12
/** Steps a trip to memory takes */
export const MEMORY_STEPS = 8
/** How far past the oldest unfinished instruction the processor may look, with or without a buffer */
const WINDOW = 16
/** Instructions that can enter the queue, and leave it, in one step */
const WIDTH = 2

export type Kind = "get" | "use" | "other"

export interface Instruction {
  id: number
  kind: Kind
  /** Which piece of data a "get" fetches or a "use" needs, e.g. "A" */
  data?: string
  /** Id of the instruction whose result this one needs */
  needs?: number
  state: "upcoming" | "queue" | "buffer" | "fetching" | "done"
  /** Steps left at memory */
  left: number
}

/**
 * Build a program from a string: "G" gets a new piece of data from memory, "u" uses the latest
 * piece, and "." is unrelated work. Each use after the first needs the result of the one before.
 */
export function parseProgram(source: string): Instruction[] {
  let letter = -1
  let producer: number | undefined
  return [...source].map((char, id) => {
    const base = { id, state: "upcoming" as const, left: 0 }
    if (char === ".") return { ...base, kind: "other" }
    const needs = producer
    producer = id
    if (char === "G") letter++
    const data = String.fromCharCode(65 + letter)
    return char === "G" ? { ...base, kind: "get", data } : { ...base, kind: "use", data, needs }
  })
}

export class WibSim {
  readonly program: Instruction[]
  readonly hasBuffer: boolean
  /** How many trips to memory can be under way at once */
  readonly fetchLimit: number
  steps = 0
  /** Whether the latest step passed with every instruction where it was */
  stuck = false

  constructor(source: string, hasBuffer: boolean, fetchLimit: number) {
    this.program = parseProgram(source)
    this.hasBuffer = hasBuffer
    this.fetchLimit = fetchLimit
  }

  get finished() {
    return this.program.filter((i) => i.state === "done").length
  }

  get done() {
    return this.finished === this.program.length
  }

  get fetching() {
    return this.program.filter((i) => i.state === "fetching")
  }

  get buffered() {
    return this.program.filter((i) => i.state === "buffer")
  }

  /** Without a buffer, a fetch holds its queue spot until the data arrives */
  get queued() {
    return this.program.filter((i) => i.state === "queue" || (!this.hasBuffer && i.state === "fetching"))
  }

  step() {
    if (this.done) return
    this.steps++
    const before = this.program.map((i) => i.state)

    for (const i of this.fetching) if (--i.left === 0) i.state = "done"

    let entering = WIDTH
    const oldest = this.program.find((i) => i.state !== "done")
    for (const i of this.buffered) {
      if (entering === 0) break
      if (this.waitsOnMemory(i)) continue
      if (this.queued.length === QUEUE_SPOTS) {
        const youngest = i === oldest && this.queued.findLast((q) => !this.ready(q))
        if (!youngest) break
        youngest.state = "buffer"
      }
      i.state = "queue"
      entering--
    }
    for (const i of this.program) {
      if (entering === 0 || !oldest || i.id >= oldest.id + WINDOW) break
      if (i.state !== "upcoming") continue
      if (this.queued.length === QUEUE_SPOTS) break
      i.state = "queue"
      entering--
    }

    // Decide on everything before changing anything, so a result is usable from the next step
    const running = this.program.filter((i) => i.state === "queue" && this.ready(i))
    let leaving = WIDTH
    for (const i of this.program) {
      if (leaving === 0) break
      if (i.state !== "queue") continue
      if (running.includes(i)) {
        if (i.kind === "get") {
          if (this.fetching.length === this.fetchLimit) continue
          i.state = "fetching"
          i.left = MEMORY_STEPS
        } else {
          i.state = "done"
        }
      } else if (this.hasBuffer && this.waitsOnMemory(i)) {
        i.state = "buffer"
      } else {
        continue
      }
      leaving--
    }

    this.stuck = this.program.every((i, n) => i.state === before[n])
  }

  private ready(i: Instruction) {
    return i.needs === undefined || this.program[i.needs].state === "done"
  }

  /** Whether the instruction needs a fetch under way, directly or through others in the buffer */
  private waitsOnMemory(i: Instruction): boolean {
    if (i.needs === undefined) return false
    const producer = this.program[i.needs]
    return producer.state === "fetching" || (producer.state === "buffer" && this.waitsOnMemory(producer))
  }
}
