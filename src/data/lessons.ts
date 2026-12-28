export interface SideLine {
  label: string
  /** Starting FEN for the side-line demonstration. */
  fen: string
  /** Moves played in order (SAN notation) to show what happens. */
  moves: string[]
  note: string
}

export interface LessonStep {
  fen: string
  orientation?: 'w' | 'b'
  title: string
  explanation: string
  /** Move the user plays on the board to advance (SAN notation). */
  promptMove?: string
  /** Highlighted squares as teaching cues. */
  highlightSquares?: string[]
  /** Optional arrow cue in UCI (e.g. "a1a4"). */
  arrow?: string
  hint?: string
  /** Optional tappable "What if?" side-line preview. */
  sideLine?: SideLine
}

export interface Lesson {
  id: string
  chapter: number
  part: 'Part I · First Principles' | 'Part II · Illustrative Games'
  title: string
  subtitle: string
  /** Modern plain-English summary tailored to 800–1000 players. */
  coachingTakeaway: string
  /** Key habit to apply in your own games. */
  habit: string
  /** Position you can immediately drill live against Stockfish. */
  drillFen: string
  drillSide: 'w' | 'b'
  steps: LessonStep[]
}

export const LESSONS: Lesson[] = [
  {
    id: 'ch1-kr-mate',
    chapter: 1,
    part: 'Part I · First Principles',
    title: 'King & Rook Checkmate',
    subtitle: 'Cut off the king and shrink the box—no wild checks.',
    coachingTakeaway:
      'At 800–1000, most missed rook mates happen because players keep giving useless checks. Cut off a rank first, march your king over, and only check to push the king back a row.',
    habit: 'Build a fence with the rook, then walk the king in.',
    drillFen: '8/8/8/3k4/8/8/8/R3K3 w - - 0 1',
    drillSide: 'w',
    steps: [
      {
        fen: '8/8/8/3k4/8/8/8/R3K3 w - - 0 1',
        title: 'Build a fence on the 4th rank',
        explanation:
          'Play Ra4. Your rook instantly slices the board in half so Black’s king can never wander south toward your half.',
        promptMove: 'Ra4',
        highlightSquares: ['a4', 'b4', 'c4', 'd4', 'e4', 'f4', 'g4', 'h4'],
        hint: 'Slide the rook from a1 up to a4.',
      },
      {
        fen: '8/8/8/3k4/R7/8/8/4K3 b - - 1 1',
        title: 'Black tries to stay centralized',
        explanation:
          'Black steps to e5. Notice how the rook alone cannot force checkmate—now it’s time to activate your king.',
        highlightSquares: ['e5', 'e1'],
      },
      {
        fen: '8/8/8/4k3/R7/8/8/4K3 w - - 2 2',
        title: 'Activate your king',
        explanation:
          'Play Ke2 to march toward the Black king. In endgames, an idle king wastes the whole advantage.',
        promptMove: 'Ke2',
        highlightSquares: ['e2'],
        hint: 'Bring the White king one square toward the center.',
      },
      {
        fen: '4k3/R7/4K3/8/8/8/8/8 w - - 0 1',
        title: 'Direct opposition delivers mate',
        explanation:
          'Fast forward to the edge. With the kings staring straight at each other, Black has zero squares on the 7th rank. Deliver checkmate!',
        promptMove: 'Ra8#',
        highlightSquares: ['e6', 'e8', 'a8'],
        hint: 'Sweep the rook up to the 8th rank.',
        sideLine: {
          label: 'Avoid this stalemate blunder',
          fen: 'k7/R7/2K5/8/8/8/8/8 w - - 0 1',
          moves: ['Kb6'],
          note: 'Always check that the enemy king still has a legal square when you aren’t giving check.',
        },
      },
      {
        fen: 'R3k3/8/4K3/8/8/8/8/8 b - - 1 1',
        title: 'Checkmate!',
        explanation:
          'Clean and effortless. Use “Play vs Stockfish” below to finish this mate from scratch without help.',
        highlightSquares: ['a8', 'e8', 'd7', 'e7', 'f7'],
      },
    ],
  },
  {
    id: 'ch1-queen-mate',
    chapter: 1,
    part: 'Part I · First Principles',
    title: 'King & Queen Checkmate',
    subtitle: 'Box the king with knight-distance, watch for stalemate.',
    coachingTakeaway:
      'Capablanca’s shortcut: follow the enemy king a knight’s jump away until it hits the edge, STOP moving the queen, bring your king up, and mate. That rule eliminates 99% of stalemate disasters.',
    habit: 'Once the enemy king touches the edge, freeze the queen and bring your king.',
    drillFen: '8/8/8/4k3/8/8/8/3QK3 w - - 0 1',
    drillSide: 'w',
    steps: [
      {
        fen: '8/8/8/4k3/8/8/8/3QK3 w - - 0 1',
        title: 'Keep a knight’s jump away',
        explanation:
          'Play Qd3 or Qf3 to take away space without checking. Here Qd3 traps the king in the top-right box while leaving plenty of legal moves.',
        promptMove: 'Qd3',
        highlightSquares: ['d3', 'e5'],
        hint: 'Move the queen up to d3, guarding the c- and 3rd-rank escape squares.',
      },
      {
        fen: 'k7/8/1Q6/8/8/8/8/4K3 w - - 0 1',
        title: 'King trapped on the edge',
        explanation:
          'Now Black’s king is pinned to a8 and b8 (no stalemate because it has b8/a8!). Do NOT move the queen closer—march your king!',
        promptMove: 'Ke2',
        highlightSquares: ['a8', 'b8', 'b6'],
        hint: 'Leave the queen on b6 and activate your king toward c6.',
        sideLine: {
          label: 'Why Qc7 would stalemate',
          fen: 'k7/8/1Q6/8/8/8/8/4K3 w - - 0 1',
          moves: ['Qc7'],
          note: 'Qc7 takes away b8 and b7 while leaving no check—instant stalemate draw!',
        },
      },
      {
        fen: 'k7/8/1QK5/8/8/8/8/8 w - - 0 1',
        title: 'Finish with a protected mate',
        explanation:
          'Your king on c6 guards b7 directly. Slide the queen to b7 for a clean, safe checkmate.',
        promptMove: 'Qb7#',
        highlightSquares: ['b7', 'c6', 'a8'],
        hint: 'Put the queen on b7, right in front of the trapped king.',
      },
    ],
  },
  {
    id: 'ch1-two-rooks',
    chapter: 1,
    part: 'Part I · First Principles',
    title: 'Two Rooks (Ladder Mate)',
    subtitle: 'Roll alternate checks up the board without losing a rook.',
    coachingTakeaway:
      'Think of two rooks like lawnmowers taking turns mowing one rank at a time. Whenever the enemy king gets close to a rook, simply swing that rook all the way to the opposite edge.',
    habit: 'Swing away to the far side before giving the next rank check.',
    drillFen: '8/8/3k4/8/8/8/R7/1R4K1 w - - 0 1',
    drillSide: 'w',
    steps: [
      {
        fen: '8/8/3k4/8/8/8/R7/1R4K1 w - - 0 1',
        title: 'Cut off the 5th rank',
        explanation:
          'Play Ra5 to lock the king onto ranks 6–8. Now your b1 rook is ready to deliver the ladder check.',
        promptMove: 'Ra5',
        highlightSquares: ['a5', 'd6'],
        hint: 'Move the a2 rook to the 5th rank.',
      },
      {
        fen: '8/8/3k4/R7/8/8/8/1R4K1 b - - 1 1',
        title: 'Black rushes the rook',
        explanation:
          'Black plays Kc6, stepping closer to your rooks. Keep your head—no rush.',
        highlightSquares: ['c6'],
      },
      {
        fen: '8/8/2k5/R7/8/8/8/1R4K1 w - - 2 2',
        title: 'Swing away to safety',
        explanation:
          'Your a5 rook is about to get attacked. Instead of leaving it hanging, slide it all the way to the opposite edge with Rh5 so the Black king can never touch it.',
        promptMove: 'Rh5',
        highlightSquares: ['h5'],
        hint: 'Swing the a5 rook far away to the h-file so the king cannot capture it.',
      },
      {
        fen: '3k4/R7/8/8/8/8/8/1R4K1 w - - 0 1',
        title: 'Final rung of the ladder',
        explanation:
          'Fast forward to the 7th and 8th ranks. Your a7 rook cuts off the entire 7th rank—deliver mate on b8!',
        promptMove: 'Rb8#',
        highlightSquares: ['b8', 'a7', 'd8'],
        hint: 'Slide the b1 rook to b8.',
      },
    ],
  },
  {
    id: 'ch1-pawn-square',
    chapter: 1,
    part: 'Part I · First Principles',
    title: 'Pawn Promotion & Rule of the Square',
    subtitle: 'Instantly know if a king can catch a runaway pawn.',
    coachingTakeaway:
      'Draw a square from the pawn to the promotion rank. If it’s the defending king’s turn and it can step inside that square, it catches the pawn. Otherwise, push straight to a queen without blinking!',
    habit: 'Count the pawn’s square before wasting a tempo defending.',
    drillFen: '8/8/8/P7/8/5k2/8/4K3 w - - 0 1',
    drillSide: 'w',
    steps: [
      {
        fen: '8/8/8/P7/8/5k2/8/4K3 w - - 0 1',
        title: 'Outrun the Black king',
        explanation:
          'White to move. If you play a6, the pawn’s square covers a6–a8–c8–c6. Can Black’s king on f3 step inside that square on the next turn? No—too far!',
        promptMove: 'a6',
        highlightSquares: ['a6', 'a7', 'a8', 'c8', 'c6'],
        hint: 'Push the passed pawn immediately!',
        sideLine: {
          label: 'Why wasting a tempo is slower',
          fen: '8/8/8/P7/8/5k2/8/4K3 w - - 0 1',
          moves: ['Kd2', 'Ke4', 'a6', 'Kd5', 'a7', 'Kc6'],
          note: 'Always check the pawn’s square first—if the king cannot step inside, push right away.',
        },
      },
      {
        fen: '8/8/P7/8/4k3/8/8/4K3 w - - 1 2',
        title: 'Straight to promotion',
        explanation:
          'Black’s king tries Ke4, still outside the square (a7–a8–b8–b7). Push a7 and nothing can stop a8=Q.',
        promptMove: 'a7',
        highlightSquares: ['a7', 'a8'],
        hint: 'Push the pawn to the 7th rank.',
      },
    ],
  },
  {
    id: 'ch1-opposition',
    chapter: 1,
    part: 'Part I · First Principles',
    title: 'The Opposition (King + Pawn)',
    subtitle: 'Win drawn-looking pawn endings with one simple rule.',
    coachingTakeaway:
      'In a king-and-pawn vs. king ending, ALWAYS put your king IN FRONT of the pawn. Stepping directly across from the enemy king (the opposition) forces them sideways so you march in.',
    habit: 'King in front of the pawn beats pushing the pawn too early.',
    drillFen: '8/4k3/8/8/4K3/4P3/8/8 w - - 0 1',
    drillSide: 'w',
    steps: [
      {
        fen: '8/4k3/8/8/4K3/4P3/8/8 w - - 0 1',
        title: 'Take the direct opposition',
        explanation:
          'Always walk your king in front of the pawn. Play Ke5 to step directly opposite Black’s king on the e-file and force them to give ground.',
        promptMove: 'Ke5',
        highlightSquares: ['e5', 'e7'],
        hint: 'March the king straight forward to e5.',
        sideLine: {
          label: 'Why passive king moves lose tempo',
          fen: '8/4k3/8/8/4K3/4P3/8/8 w - - 0 1',
          moves: ['Kd4', 'Ke6'],
          note: 'Stepping sideways lets Black take the opposition first and slow your march.',
        },
      },
      {
        fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1',
        title: 'Hold the 6th rank',
        explanation:
          'Your king reaches the 6th rank directly opposite Black’s king. Step sideways to Kd6 (or Kf6) to threaten e6–e7 and invade.',
        promptMove: 'Kd6',
        highlightSquares: ['d6', 'e7', 'f7'],
        hint: 'Step to d6 to clamp down on the e7 square.',
      },
      {
        fen: '4k3/8/3KP3/8/8/8/8/8 w - - 0 1',
        title: 'Escort the pawn home',
        explanation:
          'After 1. Kd6 Kd8 2. e6 Ke8, Black has run out of room. Push 3. e7—if Black plays Kf7, you reply 4. Kd7 and promote on the next move.',
        promptMove: 'e7',
        highlightSquares: ['e7', 'd7', 'e8'],
        hint: 'Advance the pawn to the 7th rank.',
      },
    ],
  },
  {
    id: 'ch1-opening-strategy',
    chapter: 1,
    part: 'Part I · First Principles',
    title: 'General Opening Strategy',
    subtitle: 'Center, development, castling—Capablanca’s 3-step checklist.',
    coachingTakeaway:
      'You do not need to memorize 15 moves of opening traps to break 1200. Control the center, bring knights out before bishops, castle early, and don’t move the same piece twice without a concrete threat.',
    habit: 'Before move 10, ask: Is my center fought for, my knights/bishops out, and my king castled?',
    drillFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    drillSide: 'w',
    steps: [
      {
        fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
        title: 'Claim the center immediately',
        explanation:
          'Start with 1. e4. It plants a pawn in the center and opens diagonals for both your light-squared bishop and queen.',
        promptMove: 'e4',
        highlightSquares: ['e4', 'd5', 'f5'],
        hint: 'Advance the king’s pawn two squares.',
      },
      {
        fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
        title: 'Knights before bishops',
        explanation:
          'Develop Nf3 to attack Black’s e5 pawn while preparing kingside castling. Knights only have one best square early; bishops can wait to see where they belong.',
        promptMove: 'Nf3',
        highlightSquares: ['f3', 'e5'],
        hint: 'Bring the kingside knight to its most natural central square.',
      },
      {
        fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKBNR w KQkq - 1 3',
        title: 'Put pressure on the center',
        explanation:
          'Capablanca highlights the classic bishop move Bc4 (eyeing f7) or Bb5 (Spanish, pressuring the defender of e5). Play Bb5 to pressure Nc6!',
        promptMove: 'Bb5',
        highlightSquares: ['b5', 'c6', 'e5'],
        hint: 'Develop the light-squared bishop to b5.',
      },
      {
        fen: 'r1bqk1nr/pppp1ppp/2n5/1Bb1p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 3 4',
        title: 'Get your king safe',
        explanation:
          'Both sides developed cleanly—now castle early (O-O)! Castling does two jobs in one turn: hides the king and connects your rook toward the center.',
        promptMove: 'O-O',
        highlightSquares: ['g1', 'f1'],
        hint: 'Castle kingside.',
      },
    ],
  },
  {
    id: 'ch2-cardinal-rook',
    chapter: 2,
    part: 'Part I · First Principles',
    title: 'Cardinal Principle of Rook Endings',
    subtitle: 'Put your rook BEHIND passed pawns—yours or theirs.',
    coachingTakeaway:
      'Tarrasch and Capablanca both stressed this: a rook behind a passed pawn gains power as the pawn marches forward. A rook stuck in front of a passed pawn shrinks into a passive babysitter.',
    habit: 'Rook behind the passed pawn, never trapped in front of it.',
    drillFen: 'r7/P7/6k1/8/8/8/5K2/5R2 w - - 0 1',
    drillSide: 'w',
    steps: [
      {
        fen: '8/8/3k4/8/2p5/8/5K2/R7 w - - 0 1',
        title: 'Cut off the enemy king first',
        explanation:
          'Black’s pawn is dangerous, so swing your rook behind the action or activate along the d-file? Here Black’s king sits on d6 supporting c4. Play Rd1+ to shove the king back!',
        promptMove: 'Rd1+',
        highlightSquares: ['d1', 'd6'],
        hint: 'Check along the d-file to drive Black’s king off balance.',
      },
      {
        fen: '7r/P7/2k5/8/8/8/5K2/R7 w - - 0 1',
        title: 'Never get stuck in front',
        explanation:
          'Notice Black’s rook is behind your pawn? Don’t worry—put your rook behind the pawn too or swing to the side with activity. Here if you stay passive on a8, Black waits forever.',
        highlightSquares: ['a7', 'h8'],
      },
    ],
  },
  {
    id: 'ch2-breakthrough',
    chapter: 2,
    part: 'Part I · First Principles',
    title: 'The 3 vs. 3 Pawn Breakthrough',
    subtitle: 'Sacrifice two pawns to create an unstoppable queen.',
    coachingTakeaway:
      'Capablanca’s famous Chapter II trick happens in real 800–1000 games all the time! When three pawns face three pawns with both kings far away, pushing the middle pawn breaks open a promotion highway.',
    habit: 'When kings are far away, look for pawn sacrifices that force a passed pawn.',
    drillFen: '6k1/ppp5/8/PPP5/8/8/8/6K1 w - - 0 1',
    drillSide: 'w',
    steps: [
      {
        fen: '6k1/ppp5/8/PPP5/8/8/8/6K1 w - - 0 1',
        title: 'Break the chain in the middle',
        explanation:
          'White’s three pawns sit on a5, b5, c5 facing a7, b7, c7 with the Black king far on g8. Start with b6! It attacks both a7 and c7 at once.',
        promptMove: 'b6',
        highlightSquares: ['b6', 'a7', 'c7'],
        hint: 'Push the middle pawn straight ahead to b6.',
      },
      {
        fen: '6k1/p1p5/1p6/P1P5/8/8/8/6K1 w - - 0 2',
        title: 'Push the opposite wing!',
        explanation:
          'Black captured 1... axb6. Push c6 immediately! If Black takes bxc6, then a6 walks right through to promotion.',
        promptMove: 'c6',
        highlightSquares: ['c6', 'b7'],
        hint: 'Push c5 to c6 to break through past the b-pawn.',
        sideLine: {
          label: 'If Black takes 1... cxb6 instead',
          fen: '6k1/pp6/1p6/P1P5/8/8/8/6K1 w - - 0 2',
          moves: ['a6', 'bxa6', 'c6'],
          note: 'Symmetrical mirror trick: push the far wing pawn (a6) to clear the way for c6–c7–c8=Q!',
        },
      },
      {
        fen: '6k1/2p5/1pP5/P7/8/8/8/6K1 b - - 0 2',
        title: 'Unstoppable queen',
        explanation:
          'Now if Black takes 2... bxc6, then 3. a6 promotes in two moves! If Black ignores it, 3. cxb7 promotes anyway.',
        highlightSquares: ['c6', 'a5', 'b7'],
      },
    ],
  },
  {
    id: 'ch3-attack-plan',
    chapter: 3,
    part: 'Part I · First Principles',
    title: 'Planning an Attack (Coordinate First)',
    subtitle: 'Bring one more attacker than there are defenders.',
    coachingTakeaway:
      'Solo queen attacks get swatted away. Real attacks work when every piece points at the same weak square (usually f7/f2 or h7/h2) before you sacrifice or break through.',
    habit: 'Count attackers vs. defenders on the target square before launching.',
    drillFen: 'r1bq1rk1/ppp2ppp/2n2n2/2bpp3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1 w - - 0 7',
    drillSide: 'w',
    steps: [
      {
        fen: 'r1bq1rk1/ppp2ppp/2n2n2/2bpp3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1 w - - 0 7',
        title: 'Improve your worst piece first',
        explanation:
          'Both sides have developed smoothly. Notice White’s dark-squared bishop is still on c1. Activate it with Bg5, pinning the f6 knight and adding a new piece to the pressure!',
        promptMove: 'Bg5',
        highlightSquares: ['g5', 'f6', 'd8'],
        hint: 'Develop the c1 bishop to pin Black’s knight on f6.',
      },
      {
        fen: 'r2q1rk1/ppp2ppp/2n1bn2/2bpp1B1/2B1P3/2NP1N2/PPP2PPP/R2Q1RK1 w - - 2 8',
        title: 'Use the pin to win the center',
        explanation:
          'Because the f6 knight is pinned to Black’s queen, grab the d5 square cleanly with exd5. Now the center opens in your favor.',
        promptMove: 'exd5',
        highlightSquares: ['d5', 'f6'],
        hint: 'Capture the bishop on d5 with your e4 pawn.',
      },
    ],
  },
  {
    id: 'ch4-initiative',
    chapter: 4,
    part: 'Part I · First Principles',
    title: 'Keeping the Initiative',
    subtitle: 'Make improving moves that force your opponent to react.',
    coachingTakeaway:
      'At 800–1000, games swing toward whoever keeps asking questions. Whenever a quiet defensive move and an active developing threat both work, pick the active threat.',
    habit: 'Check if you can defend AND threaten something in the same move.',
    drillFen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 1 5',
    drillSide: 'w',
    steps: [
      {
        fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 1 5',
        title: 'Castle while preparing central play',
        explanation:
          'Instead of passive pawn moves on the edge, O-O secures the king and gets the f1 rook ready to leap onto the e-file after Re1 or c3–d4.',
        promptMove: 'O-O',
        highlightSquares: ['g1', 'f1'],
        hint: 'Castle kingside.',
      },
    ],
  },
  {
    id: 'ch4-cutoff',
    chapter: 4,
    part: 'Part I · First Principles',
    title: 'Cutting Off Defenders',
    subtitle: 'Win by shutting one enemy piece out of the fight.',
    coachingTakeaway:
      'You don’t need to capture a piece to beat it. If you trap an enemy rook or bishop behind your pawns or cut off the enemy king, you are effectively playing up a whole piece.',
    habit: 'Notice which opponent piece is doing nothing—and keep it locked out.',
    drillFen: '4k3/8/8/8/R7/4K3/8/8 w - - 0 1',
    drillSide: 'w',
    steps: [
      {
        fen: '3k4/8/8/8/8/4K3/8/R7 w - - 0 1',
        title: 'Cut off the king sideways',
        explanation:
          'The rook cuts off horizontally (ranks) OR vertically (files). Play Ra7 to trap the Black king on the very last rank forever!',
        promptMove: 'Ra7',
        highlightSquares: ['a7', 'b7', 'c7', 'd7', 'e7', 'f7', 'g7', 'h7'],
        hint: 'Lift the rook straight to the 7th rank.',
      },
    ],
  },
  {
    id: 'ch5-seventh-rank',
    chapter: 5,
    part: 'Part I · First Principles',
    title: 'The Power of the 7th Rank',
    subtitle: 'Turn one rook invasion into a pawn buffet.',
    coachingTakeaway:
      'A rook on the 7th rank (2nd rank for Black) eats base pawns, traps the enemy king, and creates surprise back-rank mates. Always trade passive positions for an active 7th-rank rook.',
    habit: 'Look for open files that drop your rook straight onto the 7th rank.',
    drillFen: '3r2k1/pp3ppp/8/8/8/8/PP3PPP/3R2K1 w - - 0 1',
    drillSide: 'w',
    steps: [
      {
        fen: '6k1/pp3ppp/8/8/8/8/PP3PPP/3R2K1 w - - 0 1',
        title: 'Invade the 8th or 7th',
        explanation:
          'Black left the d-file open. With Rd8+ it’s instant checkmate because Black’s pawns box the king in!',
        promptMove: 'Rd8#',
        highlightSquares: ['d8', 'g8', 'f7', 'g7', 'h7'],
        hint: 'Race down the open d-file.',
      },
      {
        fen: '4r1k1/p4ppp/8/8/8/8/PP3PPP/3R2K1 w - - 0 1',
        title: 'Trade safely or improve',
        explanation:
          'With Black’s rook covering e8, you still control the open file! Step your king up with Kf1 or challenge immediately—never leave your back rank weak with no luft.',
        promptMove: 'Kf1',
        highlightSquares: ['f1', 'e1'],
        hint: 'Give your king an escape square and bring it toward the center.',
      },
    ],
  },
  {
    id: 'ch6-outpost-hole',
    chapter: 6,
    part: 'Part I · First Principles',
    title: 'The Power of a “Hole” (Outpost)',
    subtitle: 'Plant a knight where no enemy pawn can ever kick it.',
    coachingTakeaway:
      'When your opponent pushes pawns forward too far, they leave permanent holes behind them. Drop a knight onto that square—protected by your pawn—and it dominates like a rook.',
    habit: 'Spot squares the opponent’s pawns can never attack again, then steer a knight there.',
    drillFen: '4k3/8/8/2p2p2/3PP3/2N5/8/4K3 w - - 0 1',
    drillSide: 'w',
    steps: [
      {
        fen: '4k3/8/8/2p2p2/3PP3/2N5/8/4K3 w - - 0 1',
        title: 'Plant the knight on the hole',
        explanation:
          'Black’s pawns pushed to c5 and f5, leaving the d5 square permanently unguarded by any pawn. Anchor your knight on d5 where it controls the whole board.',
        promptMove: 'Nd5',
        highlightSquares: ['d5', 'c5', 'f5'],
        hint: 'Hop the knight from c3 into the d5 hole.',
      },
    ],
  },
  {
    id: 'part2-game-1',
    chapter: 7,
    part: 'Part II · Illustrative Games',
    title: 'Game 1: Capablanca’s Simple Opening Plan',
    subtitle: 'Marshall vs. Capablanca (1909) — Queen’s Gambit Declined.',
    coachingTakeaway:
      'Capablanca won the 1909 match against US champion Frank Marshall by playing simple, rock-solid positional chess: challenge the center, develop smoothly, and create a queenside pawn majority.',
    habit: 'Win with small structural edges—not risky hope-chess.',
    drillFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    drillSide: 'b',
    steps: [
      {
        fen: 'rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq - 0 1',
        orientation: 'b',
        title: 'Meet d4 with d5',
        explanation:
          'Marshall opens 1. d4. Capablanca meets it squarely with 1... d5 to stop White from seizing the entire center unopposed.',
        promptMove: 'd5',
        highlightSquares: ['d5', 'e4'],
        hint: 'Claim equal space in the center with the d-pawn.',
      },
      {
        fen: 'rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq - 0 2',
        orientation: 'b',
        title: 'Solidly reinforce d5',
        explanation:
          'White offers the Queen’s Gambit (2. c4). Capablanca declines calmly with 2... e6, keeping a rock-solid center pawn while opening his dark-squared bishop.',
        promptMove: 'e6',
        highlightSquares: ['e6', 'd5'],
        hint: 'Support d5 with your e-pawn.',
      },
      {
        fen: 'rnbqkbnr/ppp2ppp/4p3/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR b KQkq - 1 3',
        orientation: 'b',
        title: 'Develop with central pressure',
        explanation:
          'Follow with 3... Nf6! Protecting d5 again, contesting e4, and preparing kingside castling.',
        promptMove: 'Nf6',
        highlightSquares: ['f6', 'd5', 'e4'],
        hint: 'Bring the kingside knight to f6.',
      },
      {
        fen: 'rnbqkb1r/ppp2ppp/4pn2/3p2B1/2PP4/2N5/PP2PPPP/R2QKBNR b KQkq - 3 4',
        orientation: 'b',
        title: 'Unpin cleanly',
        explanation:
          'White pins the knight with 4. Bg5. Capablanca plays the classic 4... Be7 to break the pin and get ready to castle next move.',
        promptMove: 'Be7',
        highlightSquares: ['e7', 'f6', 'd8'],
        hint: 'Develop the dark-squared bishop to e7.',
      },
      {
        fen: 'rnbqk2r/ppp1bppp/4pn2/3p2B1/2PP4/2N2N2/PP2PPPP/R2QKB1R b KQkq - 5 5',
        orientation: 'b',
        title: 'Safe king, connected game',
        explanation:
          'After 5. Nf3, Black castles (5... O-O) — or plays 5... Nbd7. Notice how zero tricks were needed: just healthy pieces fighting for the center.',
        promptMove: 'O-O',
        highlightSquares: ['g8', 'f8'],
        hint: 'Castle kingside.',
      },
    ],
  },
]
