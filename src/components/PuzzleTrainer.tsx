import { Chess, type PieceSymbol, type Square } from 'chess.js'
import { useEffect, useMemo, useRef, useState } from 'react'
import { getPrimaryTheme, isStrategicPuzzle, PRACTICE_THEME_FILTERS } from '../themes.ts'
import { todayKey, type DailySet, type PuzzleTuple } from '../store.ts'
import { ChessBoard } from './ChessBoard.tsx'

const DAILY_COUNT = 5

function seededRandom(seedStr: string): () => number {
  let h = 2166136261
  for (const ch of seedStr) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  return () => {
    h ^= h << 13
    h ^= h >>> 17
    h ^= h << 5
    return (h >>> 0) / 4294967296
  }
}

function selectDailyPuzzles(
  pool: PuzzleTuple[],
  rating: number,
  seenIds: string[],
  dateKey: string,
): string[] {
  const rnd = seededRandom(`daily:${dateKey}:${rating}`)
  const seen = new Set(seenIds)
  let candidates = pool.filter((p) => !seen.has(p[0]) && Math.abs(p[3] - rating) <= 180)
  if (candidates.length < DAILY_COUNT) candidates = pool.filter((p) => !seen.has(p[0]))
  if (candidates.length < DAILY_COUNT) candidates = pool

  const strategic = candidates.filter((p) => isStrategicPuzzle(p[4]))
  const tactical = candidates.filter((p) => !isStrategicPuzzle(p[4]))
  const picked: PuzzleTuple[] = []

  const pickFrom = (arr: PuzzleTuple[]) => {
    const avail = arr.filter((p) => !picked.includes(p))
    if (avail.length === 0) return
    picked.push(avail[Math.floor(rnd() * avail.length)])
  }

  // 3 of the 5 daily puzzles focus on strategy & endgames; 2 sharpen tactics.
  for (let i = 0; i < DAILY_COUNT; i++) {
    const wantStrategic = i < 3
    if (wantStrategic && strategic.length > 0) pickFrom(strategic)
    else if (!wantStrategic && tactical.length > 0) pickFrom(tactical)
    else pickFrom(candidates)
  }

  return picked.sort((a, b) => a[3] - b[3]).map((p) => p[0])
}

interface PuzzleTrainerProps {
  puzzles: PuzzleTuple[]
  puzzleRating: number
  seenPuzzleIds: string[]
  dailySet: DailySet | undefined
  onEnsureDailySet: (dateKey: string, ids: string[]) => void
  onRecordDailyResult: (dateKey: string, puzzleId: string, clean: boolean, puzzleRating: number) => void
  onRecordPracticeResult: (puzzleId: string, clean: boolean, puzzleRating: number) => void
  onOpenLesson: (lessonId: string) => void
}

export function PuzzleTrainer({
  puzzles,
  puzzleRating,
  seenPuzzleIds,
  dailySet,
  onEnsureDailySet,
  onRecordDailyResult,
  onRecordPracticeResult,
  onOpenLesson,
}: PuzzleTrainerProps) {
  const dateKey = todayKey()
  const [mode, setMode] = useState<'daily' | 'practice'>('daily')
  const [themeFilter, setThemeFilter] = useState('all')
  const [practiceIdx, setPracticeIdx] = useState(0)

  const byId = useMemo(() => new Map(puzzles.map((p) => [p[0], p])), [puzzles])

  useEffect(() => {
    if (puzzles.length > 0 && !dailySet) {
      const ids = selectDailyPuzzles(puzzles, puzzleRating, seenPuzzleIds, dateKey)
      onEnsureDailySet(dateKey, ids)
    }
  }, [puzzles, dailySet, puzzleRating, seenPuzzleIds, dateKey, onEnsureDailySet])

  const practicePool = useMemo(() => {
    if (themeFilter === 'all') return puzzles.filter((p) => Math.abs(p[3] - puzzleRating) <= 220)
    if (themeFilter === 'strategy') return puzzles.filter((p) => isStrategicPuzzle(p[4]))
    return puzzles.filter((p) => p[4].split(' ').includes(themeFilter))
  }, [puzzles, themeFilter, puzzleRating])

  const activeDailyIndex = dailySet ? Math.min(dailySet.results.length, dailySet.ids.length - 1) : 0
  const dailyComplete = Boolean(dailySet && dailySet.results.length >= dailySet.ids.length)

  const activePuzzle: PuzzleTuple | null = useMemo(() => {
    if (mode === 'daily') {
      if (!dailySet) return null
      return byId.get(dailySet.ids[activeDailyIndex]) ?? null
    }
    if (practicePool.length === 0) return puzzles[0] ?? null
    return practicePool[practiceIdx % practicePool.length] ?? null
  }, [mode, dailySet, byId, activeDailyIndex, practicePool, practiceIdx, puzzles])

  if (puzzles.length === 0) {
    return (
      <section className="card">
        <h2>Loading puzzles…</h2>
        <p className="muted">Fetching your 1,600 verified Lichess strategy and endgame puzzles.</p>
      </section>
    )
  }

  return (
    <div className="card-stack">
      <div className="seg">
        <button type="button" aria-pressed={mode === 'daily'} onClick={() => setMode('daily')}>
          Daily 5 {dailySet ? `(${dailySet.results.length}/${dailySet.ids.length})` : ''}
        </button>
        <button type="button" aria-pressed={mode === 'practice'} onClick={() => setMode('practice')}>
          Unlimited Practice
        </button>
      </div>

      {mode === 'practice' && (
        <div className="pill-row">
          {PRACTICE_THEME_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`pill${themeFilter === f.id ? ' pill-active' : ''}`}
              onClick={() => {
                setThemeFilter(f.id)
                setPracticeIdx(0)
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}

      {mode === 'daily' && dailySet && (
        <div className="progress-dots" aria-label="Daily puzzle progress">
          {dailySet.ids.map((id, idx) => {
            const res = dailySet.results[idx]
            const status = res === 1 ? 'dot-good' : res === 0 ? 'dot-miss' : idx === activeDailyIndex ? 'dot-now' : ''
            return <span key={id} className={`prog-dot ${status}`} />
          })}
          <span className="muted" style={{ marginLeft: 'auto', fontSize: '0.8rem' }}>
            Rating {Math.round(puzzleRating)}
          </span>
        </div>
      )}

      {mode === 'daily' && dailyComplete ? (
        <section className="card">
          <span className="eyebrow">Daily Set Complete</span>
          <h2>
            {dailySet!.results.filter((r) => r === 1).length} / {dailySet!.ids.length} solved cleanly
          </h2>
          <p className="muted">
            Your adaptive puzzle rating is now <strong>{Math.round(puzzleRating)}</strong>. Keep rolling with Unlimited Practice or play a game against Stockfish!
          </p>
          <div className="btn-row" style={{ marginTop: 14 }}>
            <button type="button" className="btn btn-primary" onClick={() => setMode('practice')}>
              Keep practicing
            </button>
          </div>
        </section>
      ) : activePuzzle ? (
        <PuzzleSolver
          key={`${mode}:${activePuzzle[0]}`}
          puzzle={activePuzzle}
          isDaily={mode === 'daily'}
          onOpenLesson={onOpenLesson}
          onFinish={(clean) => {
            if (mode === 'daily') {
              onRecordDailyResult(dateKey, activePuzzle[0], clean, activePuzzle[3])
            } else {
              onRecordPracticeResult(activePuzzle[0], clean, activePuzzle[3])
              setPracticeIdx((i) => i + 1)
            }
          }}
        />
      ) : null}
    </div>
  )
}

function PuzzleSolver({
  puzzle,
  isDaily,
  onOpenLesson,
  onFinish,
}: {
  puzzle: PuzzleTuple
  isDaily: boolean
  onOpenLesson: (lessonId: string) => void
  onFinish: (clean: boolean) => void
}) {
  const [, startFen, movesStr, rating, themesStr] = puzzle
  const moves = useMemo(() => movesStr.split(' '), [movesStr])

  // Build position list: pos[0] is before opponent's setup blunder, pos[1] is player's first turn.
  const positions = useMemo(() => {
    const g = new Chess(startFen)
    const out: { fen: string; last: { from: string; to: string } | null }[] = [
      { fen: g.fen(), last: null },
    ]
    for (const uci of moves) {
      const m = g.move({
        from: uci.slice(0, 2) as Square,
        to: uci.slice(2, 4) as Square,
        promotion: (uci[4] as PieceSymbol) || undefined,
      })
      out.push({ fen: g.fen(), last: { from: m.from, to: m.to } })
    }
    return out
  }, [startFen, moves])

  const playerSide: 'w' | 'b' = startFen.split(' ')[1] === 'w' ? 'b' : 'w'
  const theme = useMemo(() => getPrimaryTheme(themesStr), [themesStr])

  const [ply, setPly] = useState(0)
  const [missed, setMissed] = useState(false)
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0)
  const [showingSolution, setShowingSolution] = useState(false)
  const [wrongSquare, setWrongSquare] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [solved, setSolved] = useState(false)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  const isPlayerTurn = ply % 2 === 1 && !solved && !showingSolution

  // Automatically play the opponent's setup move (ply 0) and subsequent replies (even plies).
  useEffect(() => {
    if (solved || (ply % 2 === 1 && !showingSolution) || ply >= moves.length) return
    const delay = ply === 0 ? 520 : 480
    timerRef.current = window.setTimeout(() => {
      setPly((p) => {
        const next = p + 1
        if (next >= moves.length) setSolved(true)
        return next
      })
    }, delay)
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [ply, solved, showingSolution, moves.length])

  const current = positions[Math.min(ply, positions.length - 1)]
  const expectedUci = moves[ply] ?? ''
  const hintSquares = hintLevel >= 1 && isPlayerTurn ? [expectedUci.slice(0, 2)] : []
  const hintArrow = hintLevel >= 2 && isPlayerTurn ? expectedUci : null

  function handleMove(move: { from: Square; to: Square; promotion?: PieceSymbol }) {
    if (!isPlayerTurn) return
    const uci = `${move.from}${move.to}${move.promotion ?? ''}`
    const g = new Chess(current.fen)
    const played = g.move(move)
    if (!played) return

    if (uci === expectedUci || g.isCheckmate()) {
      setHintLevel(0)
      setWrongSquare(null)
      if (g.isCheckmate() || ply + 1 >= moves.length) {
        setMessage(`Solved! ${played.san} finishes it.`)
        setPly(moves.length)
        setSolved(true)
      } else {
        setMessage(`Nice — ${played.san}! Keep going.`)
        setPly(ply + 1)
      }
    } else {
      setMissed(true)
      setWrongSquare(move.to)
      setMessage(`Not ${played.san}. Try another move or tap Hint.`)
      window.setTimeout(() => setWrongSquare(null), 420)
    }
  }

  return (
    <div className="card-stack">
      <ChessBoard
        fen={current.fen}
        orientation={playerSide}
        interactive={isPlayerTurn}
        lastMove={current.last}
        highlightSquares={hintSquares}
        arrow={hintArrow}
        wrongSquare={wrongSquare}
        onMove={handleMove}
      />

      <section className="card">
        <span className="eyebrow">
          {isDaily ? 'Daily' : 'Practice'} · {theme.label} · {rating}
        </span>
        <h2>
          {solved
            ? missed
              ? 'Worked through'
              : 'Solved cleanly!'
            : `${playerSide === 'w' ? 'White' : 'Black'} to move`}
        </h2>

        {solved ? (
          <p className="muted">
            <strong>{theme.label}:</strong> {theme.tip}
          </p>
        ) : (
          <p className="muted">
            {message ?? 'Watch the opponent’s last move and find the best continuation.'}
          </p>
        )}

        {hintLevel >= 1 && !solved && (
          <div className="status-banner" style={{ marginTop: 10 }}>
            <strong>{hintLevel === 1 ? 'Piece hint:' : 'Theme idea:'}</strong>{' '}
            {hintLevel === 1
              ? 'The highlighted piece has the winning move.'
              : `${theme.label} — ${theme.tip}`}
          </div>
        )}

        <div className="btn-row" style={{ marginTop: 14 }}>
          {!solved ? (
            <>
              <button
                type="button"
                className="btn"
                disabled={!isPlayerTurn}
                onClick={() => {
                  setMissed(true)
                  setHintLevel((h) => (h === 0 ? 1 : 2))
                }}
              >
                {hintLevel === 0 ? 'Hint' : hintLevel === 1 ? 'Show arrow' : 'Hint shown'}
              </button>
              <button
                type="button"
                className="btn"
                disabled={!isPlayerTurn}
                onClick={() => {
                  setMissed(true)
                  setShowingSolution(true)
                  setMessage('Playing the solution…')
                }}
              >
                Solution
              </button>
            </>
          ) : (
            <>
              {theme.lessonId && (
                <button type="button" className="btn" onClick={() => onOpenLesson(theme.lessonId!)}>
                  Open lesson
                </button>
              )}
              <button type="button" className="btn btn-primary" onClick={() => onFinish(!missed)}>
                Next puzzle
              </button>
            </>
          )}
        </div>
      </section>
    </div>
  )
}
