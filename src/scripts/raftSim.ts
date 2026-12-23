/**
 * Raft leader election for a small cluster, slowed down enough to watch. Covers terms, one vote
 * per term, majorities, heartbeats, crashes and restarts. Log replication is left out.
 * No DOM access: RaftDemo.astro calls tick() and draws the result.
 */

export type Role = "leader" | "candidate" | "follower" | "down"
export type MessageKind = "heartbeat" | "ack" | "vote-request" | "vote-yes" | "vote-no"

export interface Message {
  id: number
  kind: MessageKind
  from: number
  to: number
  term: number
  sentAt: number
}

export interface RaftNode {
  name: string
  role: Role
  /** Term and vote survive a crash, as Raft requires */
  term: number
  votedFor: number | null
  votes: Set<number>
  /** When the election timer was last reset, and how long it runs */
  timerStart: number
  timeout: number
  nextHeartbeat: number
}

/** Milliseconds. Real clusters run these many times faster */
export const LATENCY = 700
const HEARTBEAT_EVERY = 1600
const TIMEOUT_MIN = 2800
// Random timeouts land on steps wider than LATENCY, so a split vote needs two nodes on the same step
const TIMEOUT_STEP = 800
const TIMEOUT_STEPS = 5

export class RaftSim {
  now = 0
  nodes: RaftNode[]
  messages: Message[] = []
  private nextId = 0
  private splitTerm = 0
  private stuckReported = false
  private onEvent: (text: string) => void
  private random: () => number

  constructor(names: string[], onEvent: (text: string) => void, random: () => number = Math.random) {
    this.onEvent = onEvent
    this.random = random
    // Start from a settled cluster: the first node won term 1
    this.nodes = names.map((name, i) => ({
      name,
      role: i === 0 ? "leader" : "follower",
      term: 1,
      votedFor: 0,
      votes: new Set<number>(),
      timerStart: 0,
      timeout: this.pickTimeout(),
      nextHeartbeat: 0,
    }))
  }

  get majority() {
    return Math.floor(this.nodes.length / 2) + 1
  }

  /** Share of the election timer left, from 1 to 0 */
  timerLeft(i: number) {
    const n = this.nodes[i]
    return Math.max(0, Math.min(1, 1 - (this.now - n.timerStart) / n.timeout))
  }

  tick(ms: number) {
    this.now += ms

    const due = this.messages.filter((m) => this.now - m.sentAt >= LATENCY)
    this.messages = this.messages.filter((m) => this.now - m.sentAt < LATENCY)
    for (const m of due) this.receive(m)

    this.nodes.forEach((n, i) => {
      if (n.role === "leader") {
        if (this.now >= n.nextHeartbeat) {
          n.nextHeartbeat = this.now + HEARTBEAT_EVERY
          this.broadcast(i, "heartbeat")
        }
      } else if (n.role !== "down" && this.now - n.timerStart >= n.timeout) {
        this.startElection(i)
      }
    })
  }

  /** Crash a running node, or restart a crashed one */
  toggle(i: number) {
    if (this.nodes[i].role === "down") this.restart(i)
    else this.crash(i)
  }

  private crash(i: number) {
    const n = this.nodes[i]
    const wasLeader = n.role === "leader"
    n.role = "down"
    n.votes.clear()

    const up = this.nodes.filter((x) => x.role !== "down")
    const leader = up.find((x) => x.role === "leader")
    if (up.length === 0) {
      this.onEvent(`${n.name} went down. The whole cluster is off until you bring nodes back.`)
    } else if (up.length < this.majority) {
      this.onEvent(
        leader
          ? `${n.name} went down. ${leader.name} still leads, but alone it can't save new writes: that takes ${this.majority} of ${this.nodes.length} nodes.`
          : `${n.name} went down. ${up[0].name} is alone, and winning an election takes ${this.majority} of ${this.nodes.length} votes.`,
      )
    } else if (wasLeader) {
      this.onEvent(`${n.name}, the leader, went down. With no heartbeats to refill them, the other timers start running out.`)
    } else if (leader) {
      this.onEvent(`${n.name} went down. ${leader.name} can still reach a majority, so it stays leader.`)
    } else {
      this.onEvent(`${n.name} went down before a leader was chosen.`)
    }
  }

  private restart(i: number) {
    const n = this.nodes[i]
    n.role = "follower"
    this.resetTimer(n)
    this.stuckReported = false

    const up = this.nodes.filter((x) => x.role !== "down")
    const leader = up.find((x) => x.role === "leader")
    if (leader) {
      this.onEvent(`${n.name} is back. It rejoins as a follower and waits to hear from ${leader.name}.`)
    } else if (up.length >= this.majority) {
      this.onEvent(`${n.name} is back as a follower. There are enough nodes to elect a leader again.`)
    } else {
      this.onEvent(`${n.name} is back, but one node alone can't win an election.`)
    }
  }

  private startElection(i: number) {
    const n = this.nodes[i]
    n.role = "candidate"
    n.term += 1
    n.votedFor = i
    n.votes = new Set([i])
    this.resetTimer(n)
    this.broadcast(i, "vote-request")

    const up = this.nodes.filter((x) => x.role !== "down").length
    if (up >= this.majority) {
      this.onEvent(`${n.name}'s timer ran out. It votes for itself and asks the others to back it for term ${n.term}.`)
    } else if (!this.stuckReported) {
      // A lone node retries forever, so say it once
      this.stuckReported = true
      this.onEvent(`${n.name} keeps asking for votes, but nobody is there to answer.`)
    }
  }

  private receive(m: Message) {
    const n = this.nodes[m.to]
    if (n.role === "down") return

    if (m.term > n.term) {
      if (n.role === "leader") {
        this.onEvent(`${n.name} sees a newer term from ${this.nodes[m.from].name} and steps down.`)
      }
      if (n.role !== "follower") this.resetTimer(n)
      n.role = "follower"
      n.term = m.term
      n.votedFor = null
      n.votes.clear()
    }

    switch (m.kind) {
      case "heartbeat":
        if (m.term === n.term) {
          n.role = "follower"
          this.resetTimer(n)
        }
        this.send(m.to, m.from, "ack")
        break
      case "vote-request": {
        const grant = m.term === n.term && (n.votedFor === null || n.votedFor === m.from)
        if (grant) {
          n.votedFor = m.from
          this.resetTimer(n)
        } else if (m.term === n.term && n.role === "candidate" && this.splitTerm !== m.term) {
          this.splitTerm = m.term
          this.onEvent(
            `Split vote: ${this.nodes[m.from].name} and ${n.name} each voted for themselves. The next timer to run out tries again.`,
          )
        }
        this.send(m.to, m.from, grant ? "vote-yes" : "vote-no")
        break
      }
      case "vote-yes":
        if (n.role !== "candidate" || m.term !== n.term) break
        n.votes.add(m.from)
        if (n.votes.size >= this.majority) {
          n.role = "leader"
          n.nextHeartbeat = this.now
          this.onEvent(
            `${n.name} has ${n.votes.size} of ${this.nodes.length} votes, a majority. It is the leader for term ${n.term}.`,
          )
        }
        break
    }
  }

  private broadcast(from: number, kind: MessageKind) {
    this.nodes.forEach((_, to) => {
      if (to !== from) this.send(from, to, kind)
    })
  }

  private send(from: number, to: number, kind: MessageKind) {
    this.messages.push({ id: this.nextId++, kind, from, to, term: this.nodes[from].term, sentAt: this.now })
  }

  private resetTimer(n: RaftNode) {
    n.timerStart = this.now
    n.timeout = this.pickTimeout()
  }

  private pickTimeout() {
    return TIMEOUT_MIN + Math.floor(this.random() * TIMEOUT_STEPS) * TIMEOUT_STEP
  }
}
