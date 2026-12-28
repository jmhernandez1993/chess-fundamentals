export interface ThemeInfo {
  key: string
  label: string
  strategic: boolean
  tip: string
  lessonId?: string
}

/** Ordered most-strategic first: first matching theme becomes the puzzle's headline lesson. */
export const THEME_CATALOG: ThemeInfo[] = [
  {
    key: 'zugzwang',
    label: 'Zugzwang',
    strategic: true,
    tip: 'Every legal reply hurts your opponent. Take away their waiting moves and force them to concede space.',
    lessonId: 'ch1-opposition',
  },
  {
    key: 'quietMove',
    label: 'Quiet Move',
    strategic: true,
    tip: 'No check and no capture. When forcing moves run dry, look for the calm move creating an unstoppable threat.',
    lessonId: 'ch4-initiative',
  },
  {
    key: 'defensiveMove',
    label: 'Defensive Move',
    strategic: true,
    tip: 'Always ask what your opponent threatens before attacking. Neutralizing their plan often wins the game.',
    lessonId: 'ch4-initiative',
  },
  {
    key: 'trappedPiece',
    label: 'Trapped Piece',
    strategic: true,
    tip: 'A piece with zero safe escape squares is as good as gone. Count escape squares before chasing.',
    lessonId: 'ch4-cutoff',
  },
  {
    key: 'pawnEndgame',
    label: 'Pawn Endgame',
    strategic: true,
    tip: 'In pawn endings the king is a fighter. Check opposition, pawn races, and the rule of the square.',
    lessonId: 'ch1-opposition',
  },
  {
    key: 'rookEndgame',
    label: 'Rook Endgame',
    strategic: true,
    tip: 'Activity beats a passive pawn. Put rooks behind passed pawns or cut off the enemy king.',
    lessonId: 'ch2-cardinal-rook',
  },
  {
    key: 'bishopEndgame',
    label: 'Bishop Endgame',
    strategic: true,
    tip: 'Fix enemy pawns on your bishop’s color and keep your own pawns free to push.',
    lessonId: 'ch6-outpost-hole',
  },
  {
    key: 'knightEndgame',
    label: 'Knight Endgame',
    strategic: true,
    tip: 'Knights love central outposts and struggle against distant passed pawns on both wings.',
    lessonId: 'ch6-outpost-hole',
  },
  {
    key: 'queenEndgame',
    label: 'Queen Endgame',
    strategic: true,
    tip: 'Prioritize king safety and central checks that push your passed pawn forward.',
    lessonId: 'ch1-pawn-square',
  },
  {
    key: 'advancedPawn',
    label: 'Passed Pawn',
    strategic: true,
    tip: 'A pawn near promotion ties down entire enemy pieces. Calculate what happens if you simply push it.',
    lessonId: 'ch2-breakthrough',
  },
  {
    key: 'capturingDefender',
    label: 'Remove the Defender',
    strategic: false,
    tip: 'Spot which piece is holding the enemy position together, then capture or chase it away.',
    lessonId: 'ch3-attack-plan',
  },
  {
    key: 'deflection',
    label: 'Deflection',
    strategic: false,
    tip: 'Overload or pull a key defender off its job so the target behind it collapses.',
    lessonId: 'ch3-attack-plan',
  },
  {
    key: 'attraction',
    label: 'Attraction',
    strategic: false,
    tip: 'Lure a king or queen onto a bad square where a fork, pin, or mate awaits.',
    lessonId: 'ch3-attack-plan',
  },
  {
    key: 'intermezzo',
    label: 'In-Between Move',
    strategic: false,
    tip: 'You do not have to recapture immediately. Scan for a stronger check or threat first.',
    lessonId: 'ch4-initiative',
  },
  {
    key: 'clearance',
    label: 'Clearance',
    strategic: false,
    tip: 'Sometimes your own piece blocks the winning lane. Move it aside with tempo.',
    lessonId: 'ch3-attack-plan',
  },
  {
    key: 'xRayAttack',
    label: 'X-Ray',
    strategic: false,
    tip: 'Sliding pieces exert pressure through other pieces standing on the same line.',
  },
  {
    key: 'skewer',
    label: 'Skewer',
    strategic: false,
    tip: 'Attack the more valuable piece first along a rank, file, or diagonal to win the piece behind it.',
  },
  {
    key: 'pin',
    label: 'Pin',
    strategic: false,
    tip: 'A pinned piece cannot defend properly. Attack it again—often with a pawn—before taking.',
  },
  {
    key: 'discoveredAttack',
    label: 'Discovered Attack',
    strategic: false,
    tip: 'Move the front piece with a threat while revealing a hidden attack from the piece behind.',
  },
  {
    key: 'fork',
    label: 'Fork',
    strategic: false,
    tip: 'One piece attacking two targets at once. Checks that also hit a loose piece are deadly.',
  },
  {
    key: 'backRankMate',
    label: 'Back-Rank Mate',
    strategic: false,
    tip: 'A king trapped behind its own pawns is always vulnerable. Scan the back rank every move.',
    lessonId: 'ch1-kr-mate',
  },
  {
    key: 'hangingPiece',
    label: 'Loose Piece',
    strategic: false,
    tip: 'Before calculating deep plans, scan for undefended pieces on both sides.',
  },
  {
    key: 'kingsideAttack',
    label: 'Kingside Attack',
    strategic: false,
    tip: 'Bring more attackers than defenders—and don’t attack without central control.',
    lessonId: 'ch3-attack-plan',
  },
  {
    key: 'exposedKing',
    label: 'Exposed King',
    strategic: false,
    tip: 'When a king is stuck in the open, check every forcing check and capture first.',
    lessonId: 'ch1-opening-strategy',
  },
  {
    key: 'mateIn2',
    label: 'Mate in 2',
    strategic: false,
    tip: 'List every check first—even surprising ones—and check the opponent’s few legal replies.',
    lessonId: 'ch1-kr-mate',
  },
  {
    key: 'mate',
    label: 'Checkmate',
    strategic: false,
    tip: 'Cut off escape squares systematically before delivering the final check.',
    lessonId: 'ch1-kr-mate',
  },
  {
    key: 'endgame',
    label: 'Endgame Plan',
    strategic: true,
    tip: 'Activate your king, create a passed pawn, and keep your remaining pieces active.',
    lessonId: 'ch5-seventh-rank',
  },
  {
    key: 'advantage',
    label: 'Positional Edge',
    strategic: true,
    tip: 'You don’t need a forced mate—win a lasting advantage and convert it calmly.',
    lessonId: 'ch4-initiative',
  },
  {
    key: 'crushing',
    label: 'Winning Material',
    strategic: false,
    tip: 'Checks, captures, threats—scan them in that order every turn.',
  },
]

const STRATEGIC_KEYS = new Set(THEME_CATALOG.filter((t) => t.strategic).map((t) => t.key))

export function isStrategicPuzzle(themesStr: string): boolean {
  return themesStr.split(' ').some((t) => STRATEGIC_KEYS.has(t))
}

export function getPrimaryTheme(themesStr: string): ThemeInfo {
  const words = themesStr.split(' ')
  return THEME_CATALOG.find((t) => words.includes(t.key)) ?? THEME_CATALOG[THEME_CATALOG.length - 1]
}

export const PRACTICE_THEME_FILTERS: { id: string; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'strategy', label: 'Strategy' },
  { id: 'endgame', label: 'Endgames' },
  { id: 'pawnEndgame', label: 'Pawns' },
  { id: 'rookEndgame', label: 'Rooks' },
  { id: 'fork', label: 'Forks' },
  { id: 'pin', label: 'Pins' },
  { id: 'backRankMate', label: 'Back Rank' },
  { id: 'mateIn2', label: 'Mate in 2' },
]
