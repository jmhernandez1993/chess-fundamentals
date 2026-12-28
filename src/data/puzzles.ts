export interface Puzzle {
  id: string
  title: string
  theme: string
  rating: string
  fen: string
  orientation: 'w' | 'b'
  /** Solution line in SAN, alternating player move, opponent reply, player move... */
  solution: string[]
  hint: string
  takeaway: string
}

export const PUZZLES: Puzzle[] = [
  {
    id: 'puz-back-rank-1',
    title: 'Mind the Back Rank',
    theme: 'Back-Rank Mate',
    rating: '800–900',
    fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1',
    orientation: 'w',
    solution: ['Ra8#'],
    hint: 'The Black king is boxed in by its own pawns on f7, g7, and h7.',
    takeaway: 'Always check whether an enemy king has luft (an escape square) before trading rooks.',
  },
  {
    id: 'puz-fork-knight-1',
    title: 'Royal Family Fork',
    theme: 'Knight Fork',
    rating: '850–950',
    fen: 'r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1',
    orientation: 'w',
    solution: ['Nc7+'],
    hint: 'Look for a square where your knight checks the king and attacks the rook at the same time.',
    takeaway: 'Knights shine when enemy pieces stand on the same color squares.',
  },
  {
    id: 'puz-skewer-rook-1',
    title: 'Rook Skewer',
    theme: 'Skewer',
    rating: '850–950',
    fen: 'r3k3/8/8/8/8/8/8/6KR w - - 0 1',
    orientation: 'w',
    solution: ['Rh8+', 'Kd7', 'Rxa8'],
    hint: 'Check the Black king along the 8th rank so it has to step off the line.',
    takeaway: 'When the enemy king stands on the same rank as an undefended rook, a single check wins it.',
  },
]

/** Pick the daily puzzle deterministically from the local calendar date. */
export function getDailyPuzzle(date = new Date()): Puzzle {
  const start = new Date(date.getFullYear(), 0, 0)
  const diff = date.getTime() - start.getTime()
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24))
  return PUZZLES[dayOfYear % PUZZLES.length]
}
