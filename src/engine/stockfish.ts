export interface BotLevel {
  level: number
  label: string
  approxElo: string
  note: string
  skillLevel: number
  uciElo?: number
  depth?: number
  movetime: number
}

export const BOT_LEVELS: BotLevel[] = [
  {
    level: 1,
    label: 'Level 1',
    approxElo: '~800',
    note: 'Relaxed, gives you tactical chances',
    skillLevel: 0,
    depth: 1,
    movetime: 160,
  },
  {
    level: 2,
    label: 'Level 2',
    approxElo: '~950',
    note: 'Sees simple captures, misses plans',
    skillLevel: 2,
    depth: 3,
    movetime: 220,
  },
  {
    level: 3,
    label: 'Level 3',
    approxElo: '~1100',
    note: 'Great stretch opponent for 800–1000',
    skillLevel: 5,
    depth: 5,
    movetime: 300,
  },
  {
    level: 4,
    label: 'Level 4',
    approxElo: '~1350',
    note: 'Punishes hanging pieces reliably',
    skillLevel: 10,
    uciElo: 1350,
    movetime: 420,
  },
  {
    level: 5,
    label: 'Level 5',
    approxElo: '~1600',
    note: 'Solid positional play, few gifts',
    skillLevel: 15,
    uciElo: 1600,
    movetime: 600,
  },
  {
    level: 6,
    label: 'Level 6',
    approxElo: 'Max Lite',
    note: 'Full Stockfish 19 Lite strength',
    skillLevel: 20,
    movetime: 950,
  },
]

export interface EngineEval {
  bestMove: string | null
  /** Centipawns from side-to-move's perspective. */
  scoreCp: number
  /** Mate distance from side-to-move's perspective (positive = side to move mates). */
  mateIn: number | null
  /** Principal variation moves in UCI. */
  pv: string[]
}

const MATE_CP = 10000

class StockfishClient {
  private worker: Worker | null = null
  private readyPromise: Promise<void> | null = null
  private queue: Promise<void> = Promise.resolve()

  private ensureWorker(): Promise<void> {
    if (this.readyPromise) return this.readyPromise

    this.readyPromise = new Promise<void>((resolve, reject) => {
      try {
        const w = new Worker('./stockfish/stockfish-19-lite-single.js')
        this.worker = w

        const onInit = (e: MessageEvent<string>) => {
          const line = String(e.data ?? '')
          if (line === 'readyok') {
            w.removeEventListener('message', onInit)
            resolve()
          }
        }
        w.addEventListener('message', onInit)
        w.addEventListener('error', (err) => {
          this.worker = null
          this.readyPromise = null
          reject(err)
        })

        w.postMessage('uci')
        w.postMessage('setoption name Hash value 16')
        w.postMessage('isready')
      } catch (err) {
        this.readyPromise = null
        reject(err)
      }
    })

    return this.readyPromise
  }

  private runCommand<T>(task: (w: Worker) => Promise<T>): Promise<T> {
    const result = this.queue.then(async () => {
      await this.ensureWorker()
      if (!this.worker) throw new Error('Stockfish worker unavailable')
      return task(this.worker)
    })
    this.queue = result.then(
      () => undefined,
      () => undefined,
    )
    return result
  }

  analyze(
    fen: string,
    opts: { depth?: number; movetime?: number; skillLevel?: number; uciElo?: number } = {},
  ): Promise<EngineEval> {
    return this.runCommand(
      (w) =>
        new Promise<EngineEval>((resolve) => {
          let latestCp = 0
          let latestMate: number | null = null
          let latestPv: string[] = []
          let done = false

          const finish = (bestMove: string | null) => {
            if (done) return
            done = true
            w.removeEventListener('message', onMessage)
            resolve({
              bestMove: bestMove && bestMove !== '(none)' ? bestMove : null,
              scoreCp: latestMate !== null ? (latestMate > 0 ? MATE_CP - Math.abs(latestMate) : -MATE_CP + Math.abs(latestMate)) : latestCp,
              mateIn: latestMate,
              pv: latestPv,
            })
          }

          const onMessage = (e: MessageEvent<string>) => {
            const line = String(e.data ?? '')
            if (line.startsWith('info ') && line.includes(' score ')) {
              const cpMatch = line.match(/\bscore cp (-?\d+)/)
              const mateMatch = line.match(/\bscore mate (-?\d+)/)
              if (mateMatch) {
                latestMate = Number(mateMatch[1])
              } else if (cpMatch) {
                latestMate = null
                latestCp = Number(cpMatch[1])
              }
              const pvMatch = line.match(/\bpv (.+)$/)
              if (pvMatch) {
                latestPv = pvMatch[1].trim().split(/\s+/)
              }
            } else if (line.startsWith('bestmove ')) {
              const parts = line.split(/\s+/)
              finish(parts[1] ?? null)
            }
          }

          w.addEventListener('message', onMessage)

          if (typeof opts.uciElo === 'number') {
            w.postMessage('setoption name UCI_LimitStrength value true')
            w.postMessage(`setoption name UCI_Elo value ${opts.uciElo}`)
          } else {
            w.postMessage('setoption name UCI_LimitStrength value false')
            w.postMessage(`setoption name Skill Level value ${opts.skillLevel ?? 20}`)
          }

          w.postMessage(`position fen ${fen}`)
          const goParts = ['go']
          if (opts.depth) goParts.push('depth', String(opts.depth))
          if (opts.movetime) goParts.push('movetime', String(opts.movetime))
          if (!opts.depth && !opts.movetime) goParts.push('movetime', '350')
          w.postMessage(goParts.join(' '))
        }),
    )
  }

  newGame(): Promise<void> {
    return this.runCommand(async (w) => {
      w.postMessage('ucinewgame')
      w.postMessage('isready')
      await new Promise<void>((resolve) => {
        const onMsg = (e: MessageEvent<string>) => {
          if (String(e.data ?? '') === 'readyok') {
            w.removeEventListener('message', onMsg)
            resolve()
          }
        }
        w.addEventListener('message', onMsg)
      })
    })
  }
}

export const stockfish = new StockfishClient()

export function toWhitePerspective(evalRes: EngineEval, fen: string): number {
  const turn = fen.split(' ')[1]
  return turn === 'w' ? evalRes.scoreCp : -evalRes.scoreCp
}
