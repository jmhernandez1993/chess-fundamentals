export interface LessonStep {
  fen: string
  orientation?: 'w' | 'b'
  title: string
  explanation: string
  /** Optional move the user should play on the board to advance (SAN notation). */
  promptMove?: string
  /** Optional squares to subtly highlight as teaching cues. */
  highlightSquares?: string[]
  hint?: string
}

export interface Lesson {
  id: string
  chapter: number
  part: 'Part I · First Principles' | 'Part II · Illustrative Games'
  title: string
  subtitle: string
  status: 'ready' | 'planned'
  steps: LessonStep[]
}

export const LESSONS: Lesson[] = [
  {
    id: 'ch1-kr-mate',
    chapter: 1,
    part: 'Part I · First Principles',
    title: 'King & Rook Checkmate',
    subtitle: 'Shrink the box step by step instead of chasing with checks.',
    status: 'ready',
    steps: [
      {
        fen: '8/8/8/3k4/8/8/8/R3K3 w - - 0 1',
        title: 'Start with a clear plan',
        explanation:
          'Capablanca starts here because it teaches discipline: you do not need wild checks to checkmate. Cut off the Black king with your rook, shrink its space rank by rank, and use your own king to trap it on the edge.',
        highlightSquares: ['d5', 'a1', 'e1'],
      },
      {
        fen: '8/8/8/3k4/8/8/8/R3K3 w - - 0 1',
        title: 'Cut the board in half',
        explanation:
          'Play Ra4 to build an invisible fence along the 4th rank. Now the Black king can never step south toward your pieces.',
        promptMove: 'Ra4',
        highlightSquares: ['a4', 'b4', 'c4', 'd4', 'e4', 'f4', 'g4', 'h4'],
        hint: 'Slide the rook from a1 up to the 4th rank so it stops the Black king from moving down.',
      },
      {
        fen: '8/8/8/3k4/R7/8/8/4K3 b - - 1 1',
        title: 'Bring your king into the fight',
        explanation:
          'Black stays active with 1... Ke5. Remember: a rook alone can almost never force checkmate. Both your rook and your king must work together.',
        highlightSquares: ['e5', 'e1'],
      },
      {
        fen: '8/8/8/4k3/R7/8/8/4K3 w - - 2 2',
        title: 'Centralize your king',
        explanation:
          'March your king forward toward the enemy king with Ke2. At 800–1000, the #1 endgame habit to build is activating your king early.',
        promptMove: 'Ke2',
        highlightSquares: ['e2'],
        hint: 'Move the White king one square closer to the center.',
      },
      {
        fen: '4k3/R7/4K3/8/8/8/8/8 w - - 0 1',
        title: 'The opposition delivers mate',
        explanation:
          'Fast forward to the edge of the board. The kings stare directly at each other (the opposition), so Black has no escape down to the 7th rank. Deliver checkmate with the rook!',
        promptMove: 'Ra8#',
        highlightSquares: ['e6', 'e8', 'a8'],
        hint: 'The Black king cannot escape to the 7th rank because your king guards d7, e7, and f7. Check along the 8th rank!',
      },
      {
        fen: 'R3k3/8/4K3/8/8/8/8/8 b - - 1 1',
        title: 'Checkmate!',
        explanation:
          'Your king covers d7, e7, and f7 while the rook sweeps the entire 8th rank. In the full chapter lesson, we will also practice keeping your rook safe when the enemy king attacks it.',
        highlightSquares: ['a8', 'e8', 'd7', 'e7', 'f7'],
      },
    ],
  },
  {
    id: 'ch1-simple-mates',
    chapter: 1,
    part: 'Part I · First Principles',
    title: 'Two Rooks, Queen & Bishop/Knight Basics',
    subtitle: 'Simple checkmates and avoiding stalemate.',
    status: 'planned',
    steps: [],
  },
  {
    id: 'ch1-pawn-promotion',
    chapter: 1,
    part: 'Part I · First Principles',
    title: 'Pawn Promotion & Opposition',
    subtitle: 'Turning one extra pawn into a queen.',
    status: 'planned',
    steps: [],
  },
  {
    id: 'ch1-opening-principles',
    chapter: 1,
    part: 'Part I · First Principles',
    title: 'General Principles of the Opening',
    subtitle: 'Center control, quick development, and king safety.',
    status: 'planned',
    steps: [],
  },
  {
    id: 'ch2-winning-positions',
    chapter: 2,
    part: 'Part I · First Principles',
    title: 'Further Principles in Endgame Strategy',
    subtitle: 'Cardinals rules for rook endings and passed pawns.',
    status: 'planned',
    steps: [],
  },
  {
    id: 'ch3-planning-attack',
    chapter: 3,
    part: 'Part I · First Principles',
    title: 'Planning an Attack & Relative Piece Value',
    subtitle: 'Coordinating pieces without losing material.',
    status: 'planned',
    steps: [],
  },
  {
    id: 'ch4-general-theory',
    chapter: 4,
    part: 'Part I · First Principles',
    title: 'General Theory & Strategic Plans',
    subtitle: 'Coordinating center, weaknesses, and imbalances.',
    status: 'planned',
    steps: [],
  },
  {
    id: 'ch5-endgame-strategy',
    chapter: 5,
    part: 'Part I · First Principles',
    title: 'Endgame Strategy',
    subtitle: 'Converting small advantages into clean wins.',
    status: 'planned',
    steps: [],
  },
  {
    id: 'ch6-openings-middlegame',
    chapter: 6,
    part: 'Part I · First Principles',
    title: 'Openings & Middlegame Transitions',
    subtitle: 'Choosing plans that fit your opening structure.',
    status: 'planned',
    steps: [],
  },
  {
    id: 'part2-games',
    chapter: 7,
    part: 'Part II · Illustrative Games',
    title: 'Annotated Classic Games',
    subtitle: 'Interactive walkthroughs of Capablanca’s illustrative games.',
    status: 'planned',
    steps: [],
  },
]
