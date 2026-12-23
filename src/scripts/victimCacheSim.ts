/**
 * A tiny direct-mapped L1 with a victim cache under it, following the design on the page:
 * only lines evicted from L1 are inserted, a hit swaps the two lines, a miss is not stored, and
 * the oldest line is dropped when the buffer is full. The next cache is assumed to hold every
 * block, so nothing here goes to memory.
 * No DOM access: VictimCacheDemo.astro calls request() and draws the result.
 */

export const SLOTS = 4
export const VICTIM_LINES = 2
export const BLOCKS = [..."ABCDEFGH"]

/** Extra cycles after an L1 miss, using the latencies from the report */
export const VICTIM_CYCLES = 1
export const NEXT_CYCLES = 20

export interface Access {
  block: string
  slot: number
  from: "l1" | "victim" | "next"
  /** Cycles spent waiting with the victim cache */
  wait: number
  /** Where the block sat in the victim cache, on a victim hit */
  victimIndex?: number
  /** Block pushed out of L1, and the victim cache line it landed in */
  evicted?: { block: string; index: number }
  /** Block that fell out of the full victim cache */
  dropped?: string
}

export function slotOf(block: string) {
  return BLOCKS.indexOf(block) % SLOTS
}

export class VictimCacheSim {
  l1: (string | null)[] = Array(SLOTS).fill(null)
  victim: (string | null)[] = Array(VICTIM_LINES).fill(null)
  /** Total cycles waited, with the victim cache and without it */
  waitWith = 0
  waitWithout = 0
  /** Victim cache line numbers, oldest insert first */
  private order: number[] = []

  request(block: string): Access {
    const slot = slotOf(block)
    const resident = this.l1[slot]
    if (resident === block) return { block, slot, from: "l1", wait: 0 }

    // L1 ends up with the same contents either way, so without a victim cache this is also a miss
    this.waitWithout += NEXT_CYCLES

    const found = this.victim.indexOf(block)
    const access: Access =
      found >= 0
        ? { block, slot, from: "victim", wait: VICTIM_CYCLES, victimIndex: found }
        : { block, slot, from: "next", wait: VICTIM_CYCLES + NEXT_CYCLES }
    this.waitWith += access.wait

    if (found >= 0) {
      this.victim[found] = null
      this.order = this.order.filter((i) => i !== found)
    }

    this.l1[slot] = block
    if (resident) {
      let index = this.victim.indexOf(null)
      if (index < 0) {
        index = this.order.shift()!
        access.dropped = this.victim[index]!
      }
      this.victim[index] = resident
      this.order.push(index)
      access.evicted = { block: resident, index }
    }
    return access
  }
}
