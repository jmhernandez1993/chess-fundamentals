import { Chess, type PieceSymbol, type Square } from 'chess.js'
import { stockfish, toWhitePerspective } from '../engine/stockfish.ts'

export type MoveVerdict = 'best' | 'great' | 'good' | 'inaccuracy' | 'mistake' | 'blunder' | 'missed'

export const VERDICT_META: Record<MoveVerdict, { label: string; sign: string; tone: 'good' | 'neutral' | 'warn' | 'bad' }> = {
  best: { label: 'Best', sign: '', tone: 'good' },
  great: { label: 'Great', sign: '!', tone: 'good' },
  good: { label: 'Good', sign: '', tone: 'neutral' },
  inaccuracy: { label: 'Inaccuracy', sign: '?!', tone: 'warn' },
  mistake: { label: 'Mistake', sign: '?', tone: 'warn' },
  blunder: { label: 'Blunder', sign: '??', tone: 'bad' },
  missed: { label: 'Missed win', sign: '?', tone: 'bad' },
}

export interface ReviewPly {
  ply: number
  moveNumber: number
  side: 'w' | 'b'
  san: string
  uci: string
  beforeFen: string
  afterFen: string
  /** Best engine move from beforeFen (UCI + SAN). */
  bestUci: string | null
  bestSan: string | null
  /** Evaluation after this move from White's perspective (centipawns). */
  evalAfterWhite: number
  /** Win probability loss for the side that moved (0..100). */
  winLoss: number
  accuracy: number
  verdict: MoveVerdict
  explanation: string
}

export interface LessonSuggestion {
  lessonId: string
  title: string
  reason: string
}

export interface GameReview {
  /** Evaluation curve starting at index 0 (initial position), White's perspective. */
  evalsWhite: number[]
  plies: ReviewPly[]
  accuracyWhite: number
  accuracyBlack: number
  countsWhite: Record<MoveVerdict, number>
  countsBlack: Record<MoveVerdict, number>
  suggestions: LessonSuggestion[]
}

const PIECE_VALUES: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }
const PIECE_NAMES: Record<PieceSymbol, string> = {
  p: 'pawn',
  n: 'knight',
  b: 'bishop',
  r: 'rook',
  q: 'queen',
  k: 'king',
}

/** Lichess win-probability percentage curve (0–100) from centipawns. */
export function winPercent(cp: number): number {
  const clamped = Math.max(-2000, Math.min(2000, cp))
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * clamped)) - 1)
}

function moveAccuracy(winBefore: number, winAfter: number): number {
  const drop = Math.max(0, winBefore - winAfter)
  return Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * drop) - 3.1669))
}

function emptyCounts(): Record<MoveVerdict, number> {
  return { best: 0, great: 0, good: 0, inaccuracy: 0, mistake: 0, blunder: 0, missed: 0 }
}

function uciToMove(uci: string): { from: Square; to: Square; promotion?: PieceSymbol } {
  return {
    from: uci.slice(0, 2) as Square,
    to: uci.slice(2, 4) as Square,
    promotion: (uci[4] as PieceSymbol) || undefined,
  }
}

function explainMove(
  beforeFen: string,
  afterFen: string,
  uci: string,
  bestSan: string | null,
  verdict: MoveVerdict,
  side: 'w' | 'b',
  moveNumber: number,
  winLoss: number,
): string {
  const afterGame = new Chess(afterFen)
  const beforeGame = new Chess(beforeFen)
  const played = beforeGame.move(uciToMove(uci))
  if (!played) return ''

  if (afterGame.isCheckmate()) {
    return 'Checkmate! Clean finish.'
  }

  if (verdict === 'best' || verdict === 'great') {
    if (played.san.startsWith('O-O')) return 'Castles to keep the king safe and activate a rook.'
    if (played.captured) {
      return `Sharp capture—winning a ${PIECE_NAMES[played.captured]} or keeping the initiative.`
    }
    if (afterGame.inCheck()) return 'Strong forcing check that keeps your opponent reacting.'
    if (moveNumber <= 8 && (played.piece === 'n' || played.piece === 'b')) {
      return 'Healthy developing move fighting for the center.'
    }
    return verdict === 'great' ? 'Found a strong move that shifted the game!' : 'Top engine choice.'
  }

  if (verdict === 'good') {
    return bestSan && bestSan !== played.san
      ? `Solid move. ${bestSan} was slightly sharper.`
      : 'Keeps your position steady.'
  }

  // Inaccuracy / mistake / blunder / missed win.
  const opp = side === 'w' ? 'b' : 'w'
  const destAttackers = afterGame.attackers(played.to as Square, opp)
  const destDefenders = afterGame.attackers(played.to as Square, side)
  const hungPiece =
    played.piece !== 'p' &&
    played.piece !== 'k' &&
    destAttackers.length > 0 &&
    destDefenders.length === 0

  if (hungPiece) {
    return `Leaves your ${PIECE_NAMES[played.piece]} on ${played.to} undefended. ${bestSan ? `${bestSan} was safer.` : ''}`.trim()
  }

  if (verdict === 'missed') {
    return `Missed a decisive chance here.${bestSan ? ` ${bestSan} kept a winning edge.` : ''}`
  }

  const materialBefore = countMaterial(new Chess(beforeFen), side)
  const materialAfter = countMaterial(afterGame, side)
  if (moveNumber <= 10 && played.piece === 'q' && winLoss >= 8) {
    return `Moving the queen early can lose tempo.${bestSan ? ` Develop smoothly with ${bestSan}.` : ''}`
  }

  if (materialAfter > materialBefore && winLoss >= 10) {
    return `Grabbing material opens counterplay.${bestSan ? ` ${bestSan} kept things tighter.` : ''}`
  }

  return bestSan
    ? `Lets your advantage slip. Consider ${bestSan} instead.`
    : 'Allows counterplay—scan for checks, captures, and threats first.'
}

function countMaterial(game: Chess, side: 'w' | 'b'): number {
  let total = 0
  for (const row of game.board()) {
    for (const sq of row) {
      if (sq && sq.color === side) total += PIECE_VALUES[sq.type]
    }
  }
  return total
}

function buildSuggestions(plies: ReviewPly[], playerSide: 'w' | 'b'): LessonSuggestion[] {
  const mine = plies.filter((p) => p.side === playerSide)
  const out: LessonSuggestion[] = []

  const openingMistakes = mine.filter((p) => p.moveNumber <= 10 && (p.verdict === 'mistake' || p.verdict === 'blunder'))
  if (openingMistakes.length > 0) {
    out.push({
      lessonId: 'ch1-opening-strategy',
      title: 'General Opening Strategy',
      reason: `You had ${openingMistakes.length} early slip${openingMistakes.length > 1 ? 's' : ''} in the first 10 moves.`,
    })
  }

  const endgameMistakes = mine.filter((p) => p.moveNumber >= 25 && (p.verdict === 'inaccuracy' || p.verdict === 'mistake' || p.verdict === 'blunder'))
  if (endgameMistakes.length > 0) {
    out.push({
      lessonId: 'ch5-seventh-rank',
      title: 'The Power of the 7th Rank',
      reason: 'A few points slipped late in the game—review active rook & king play.',
    })
  }

  const blunders = mine.filter((p) => p.verdict === 'blunder' || p.verdict === 'missed')
  if (blunders.length > 0) {
    out.push({
      lessonId: 'ch4-initiative',
      title: 'Keeping the Initiative',
      reason: 'Pause on every move to check loose pieces and your opponent’s best reply.',
    })
  }

  if (out.length === 0) {
    out.push({
      lessonId: 'ch2-cardinal-rook',
      title: 'Cardinal Principle of Rook Endings',
      reason: 'Clean game! Keep sharpening endgame technique.',
    })
  }

  return out.slice(0, 3)
}

export async function runGameReview(
  startFen: string,
  movesUci: string[],
  playerSide: 'w' | 'b',
  onProgress?: (done: number, total: number) => void,
  signal?: AbortSignal,
): Promise<GameReview> {
  const fens: string[] = [startFen]
  const replay = new Chess(startFen)
  const sans: string[] = []

  for (const uci of movesUci) {
    const m = replay.move(uciToMove(uci))
    if (!m) break
    sans.push(m.san)
    fens.push(replay.fen())
  }

  const totalPositions = fens.length
  const evalsWhite: number[] = []
  const bestMoves: (string | null)[] = []

  for (let i = 0; i < totalPositions; i++) {
    if (signal?.aborted) throw new Error('Review cancelled')
    const fen = fens[i]
    const g = new Chess(fen)
    if (g.isCheckmate()) {
      evalsWhite.push(g.turn() === 'w' ? -10000 : 10000)
      bestMoves.push(null)
    } else if (g.isDraw()) {
      evalsWhite.push(0)
      bestMoves.push(null)
    } else {
      const res = await stockfish.analyze(fen, { depth: 8, movetime: 200 })
      evalsWhite.push(toWhitePerspective(res, fen))
      bestMoves.push(res.bestMove)
    }
    onProgress?.(i + 1, totalPositions)
  }

  const plies: ReviewPly[] = []
  const countsWhite = emptyCounts()
  const countsBlack = emptyCounts()
  const accW: number[] = []
  const accB: number[] = []

  for (let i = 0; i < sans.length; i++) {
    const beforeFen = fens[i]
    const afterFen = fens[i + 1]
    const side = beforeFen.split(' ')[1] as 'w' | 'b'
    const moveNumber = Number(beforeFen.split(' ')[5])
    const bestUci = bestMoves[i]

    let bestSan: string | null = null
    if (bestUci) {
      try {
        const bg = new Chess(beforeFen)
        bestSan = bg.move(uciToMove(bestUci))?.san ?? null
      } catch {
        bestSan = null
      }
    }

    const beforeForSide = side === 'w' ? evalsWhite[i] : -evalsWhite[i]
    const afterForSide = side === 'w' ? evalsWhite[i + 1] : -evalsWhite[i + 1]
    const wBefore = winPercent(beforeForSide)
    const wAfter = winPercent(afterForSide)
    const winLoss = Math.max(0, wBefore - wAfter)
    const acc = moveAccuracy(wBefore, wAfter)

    let verdict: MoveVerdict
    const matchedBest = bestUci === movesUci[i]
    if (matchedBest || winLoss <= 1.2) {
      verdict = matchedBest && beforeForSide > -100 && afterForSide > 120 && winLoss <= 0.5 ? 'great' : 'best'
    } else if (winLoss <= 5) {
      verdict = 'good'
    } else if (winLoss <= 10) {
      verdict = 'inaccuracy'
    } else if (wBefore >= 82 && wAfter <= 55) {
      verdict = 'missed'
    } else if (winLoss <= 20) {
      verdict = 'mistake'
    } else {
      verdict = 'blunder'
    }

    if (side === 'w') {
      countsWhite[verdict]++
      accW.push(acc)
    } else {
      countsBlack[verdict]++
      accB.push(acc)
    }

    plies.push({
      ply: i,
      moveNumber,
      side,
      san: sans[i],
      uci: movesUci[i],
      beforeFen,
      afterFen,
      bestUci,
      bestSan,
      evalAfterWhite: evalsWhite[i + 1],
      winLoss,
      accuracy: Math.round(acc),
      verdict,
      explanation: explainMove(beforeFen, afterFen, movesUci[i], bestSan, verdict, side, moveNumber, winLoss),
    })
  }

  const avg = (arr: number[]) => (arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 100)

  return {
    evalsWhite,
    plies,
    accuracyWhite: avg(accW),
    accuracyBlack: avg(accB),
    countsWhite,
    countsBlack,
    suggestions: buildSuggestions(plies, playerSide),
  }
}
