import { Chess, type PieceSymbol, type Square } from 'chess.js'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ChessBoard } from './components/ChessBoard.tsx'
import { TabBar, type TabId } from './components/TabBar.tsx'
import { LESSONS, type Lesson } from './data/lessons.ts'
import { getDailyPuzzle, PUZZLES, type Puzzle } from './data/puzzles.ts'
import {
  loadProgress,
  markLessonCompleted,
  markPuzzleSolved,
  saveProgress,
  todayKey,
  type ProgressState,
} from './store.ts'

function formatMoves(history: string[]): string {
  if (history.length === 0) return 'No moves yet. Tap a piece to begin.'
  const pairs: string[] = []
  for (let i = 0; i < history.length; i += 2) {
    const moveNum = Math.floor(i / 2) + 1
    const white = history[i]
    const black = history[i + 1]
    pairs.push(black ? `${moveNum}. ${white} ${black}` : `${moveNum}. ${white}`)
  }
  return pairs.join('  ')
}

function getGameStatusText(game: Chess): string {
  if (game.isCheckmate()) {
    return `Checkmate! ${game.turn() === 'w' ? 'Black' : 'White'} wins.`
  }
  if (game.isStalemate()) return 'Stalemate — draw.'
  if (game.isDraw()) return 'Draw.'
  const side = game.turn() === 'w' ? 'White' : 'Black'
  return game.inCheck() ? `${side} to move — check!` : `${side} to move`
}

export default function App() {
  const [tab, setTab] = useState<TabId>('today')
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress())
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null)

  const dailyPuzzle = useMemo(() => getDailyPuzzle(), [])
  const readyLessons = useMemo(() => LESSONS.filter((l) => l.status === 'ready'), [])
  const dailyDone = progress.lastPuzzleDate === todayKey()

  useEffect(() => {
    saveProgress(progress)
  }, [progress])

  const activeLesson = activeLessonId ? LESSONS.find((l) => l.id === activeLessonId) ?? null : null

  function openLesson(lessonId: string) {
    setActiveLessonId(lessonId)
    setTab('lessons')
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1 className="app-title">Chess Fundamentals</h1>
        <span className="app-subtitle">800–1000 · Local</span>
      </header>

      <main className="app-main">
        {tab === 'today' && (
          <TodayView
            progress={progress}
            dailyPuzzle={dailyPuzzle}
            dailyDone={dailyDone}
            readyLessonCount={readyLessons.length}
            totalLessonCount={LESSONS.length}
            onOpenPuzzles={() => setTab('puzzles')}
            onOpenLesson={() => openLesson(readyLessons[0].id)}
            onOpenPlay={() => setTab('play')}
          />
        )}

        {tab === 'lessons' &&
          (activeLesson ? (
            <LessonPlayer
              lesson={activeLesson}
              completed={progress.completedLessons.includes(activeLesson.id)}
              onBack={() => setActiveLessonId(null)}
              onComplete={() =>
                setProgress((prev) => markLessonCompleted(prev, activeLesson.id))
              }
            />
          ) : (
            <LessonsList
              completedLessons={progress.completedLessons}
              onSelect={openLesson}
            />
          ))}

        {tab === 'puzzles' && (
          <PuzzlesView
            dailyPuzzle={dailyPuzzle}
            solvedPuzzles={progress.solvedPuzzles}
            onSolved={(puzzleId, isDaily) =>
              setProgress((prev) => markPuzzleSolved(prev, puzzleId, isDaily))
            }
          />
        )}

        {tab === 'play' && (
          <PlayView
            flipped={progress.boardFlipped}
            onToggleFlip={() =>
              setProgress((prev) => ({ ...prev, boardFlipped: !prev.boardFlipped }))
            }
          />
        )}
      </main>

      <TabBar
        active={tab}
        onChange={(next) => {
          if (next !== 'lessons') setActiveLessonId(null)
          setTab(next)
        }}
      />
    </div>
  )
}

interface TodayViewProps {
  progress: ProgressState
  dailyPuzzle: Puzzle
  dailyDone: boolean
  readyLessonCount: number
  totalLessonCount: number
  onOpenPuzzles: () => void
  onOpenLesson: () => void
  onOpenPlay: () => void
}

function TodayView({
  progress,
  dailyPuzzle,
  dailyDone,
  readyLessonCount,
  totalLessonCount,
  onOpenPuzzles,
  onOpenLesson,
  onOpenPlay,
}: TodayViewProps) {
  return (
    <div className="card-stack">
      <div className="stats-row">
        <div className="stat-tile">
          <span className="stat-value">{progress.streak}</span>
          <span className="stat-label">Day streak</span>
        </div>
        <div className="stat-tile">
          <span className="stat-value">{progress.solvedPuzzles.length}</span>
          <span className="stat-label">Puzzles</span>
        </div>
        <div className="stat-tile">
          <span className="stat-value">
            {progress.completedLessons.length}/{readyLessonCount}
          </span>
          <span className="stat-label">Lessons</span>
        </div>
      </div>

      <section className="card">
        <span className="eyebrow">Daily Puzzle · {dailyPuzzle.theme}</span>
        <h2>{dailyPuzzle.title}</h2>
        <p className="muted">
          {dailyDone
            ? 'Solved for today! Open Puzzles to replay or practice more.'
            : `Target band ${dailyPuzzle.rating}. Find the best move on the board.`}
        </p>
        <div className="btn-row" style={{ marginTop: 14 }}>
          <button type="button" className="btn btn-primary" onClick={onOpenPuzzles}>
            {dailyDone ? 'Open puzzles' : 'Solve today’s puzzle'}
          </button>
        </div>
      </section>

      <section className="card">
        <span className="eyebrow">Capablanca · Chapter 1</span>
        <h2>King &amp; Rook Checkmate</h2>
        <p className="muted">
          Interactive walkthrough based on <em>Chess Fundamentals</em>. {totalLessonCount} chapter slots planned.
        </p>
        <div className="btn-row" style={{ marginTop: 14 }}>
          <button type="button" className="btn" onClick={onOpenLesson}>
            {progress.completedLessons.includes('ch1-kr-mate') ? 'Replay lesson' : 'Start lesson'}
          </button>
        </div>
      </section>

      <section className="card">
        <span className="eyebrow">Practice Board</span>
        <h3>Free Play</h3>
        <p className="muted">
          Try positions on a clean touch board. Computer opponent (Stockfish) coming next.
        </p>
        <div className="btn-row" style={{ marginTop: 12 }}>
          <button type="button" className="btn" onClick={onOpenPlay}>
            Open board
          </button>
        </div>
      </section>
    </div>
  )
}

function LessonsList({
  completedLessons,
  onSelect,
}: {
  completedLessons: string[]
  onSelect: (id: string) => void
}) {
  const parts = Array.from(new Set(LESSONS.map((l) => l.part)))

  return (
    <div className="card-stack">
      <section className="card">
        <span className="eyebrow">Book Roadmap</span>
        <h2>Capablanca’s Chess Fundamentals</h2>
        <p className="muted">
          Chapter 1’s first interactive lesson is ready to test on your phone. We’ll fill out each chapter together.
        </p>
      </section>

      {parts.map((part) => (
        <div key={part} className="card-stack">
          <div className="part-label">{part}</div>
          {LESSONS.filter((l) => l.part === part).map((lesson) => {
            const isDone = completedLessons.includes(lesson.id)
            const isReady = lesson.status === 'ready'
            return (
              <button
                key={lesson.id}
                type="button"
                className="lesson-item"
                disabled={!isReady}
                onClick={() => onSelect(lesson.id)}
              >
                <div>
                  <div className="lesson-item-title">
                    {lesson.chapter <= 6 ? `Ch. ${lesson.chapter} · ` : ''}
                    {lesson.title}
                  </div>
                  <div className="lesson-item-sub">{lesson.subtitle}</div>
                </div>
                <span className={`badge${isReady ? ' badge-ready' : ''}`}>
                  {isDone ? 'Done' : isReady ? 'Start' : 'Soon'}
                </span>
              </button>
            )
          })}
        </div>
      ))}
    </div>
  )
}

function LessonPlayer({
  lesson,
  completed,
  onBack,
  onComplete,
}: {
  lesson: Lesson
  completed: boolean
  onBack: () => void
  onComplete: () => void
}) {
  const [stepIdx, setStepIdx] = useState(0)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [wrongSquare, setWrongSquare] = useState<string | null>(null)
  const [showHint, setShowHint] = useState(false)
  const [stepSolved, setStepSolved] = useState(false)
  const advanceTimer = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (advanceTimer.current !== null) window.clearTimeout(advanceTimer.current)
    }
  }, [])

  const step = lesson.steps[stepIdx]
  const isLastStep = stepIdx === lesson.steps.length - 1
  const needsMove = Boolean(step.promptMove) && !stepSolved

  function goToStep(index: number) {
    if (advanceTimer.current !== null) {
      window.clearTimeout(advanceTimer.current)
      advanceTimer.current = null
    }
    setStepIdx(index)
    setFeedback(null)
    setWrongSquare(null)
    setShowHint(false)
    setStepSolved(false)
    if (index === lesson.steps.length - 1) {
      onComplete()
    }
  }

  function handleMove(move: { from: Square; to: Square; promotion?: PieceSymbol }) {
    if (!step.promptMove || stepSolved) return
    const game = new Chess(step.fen)
    const result = game.move(move)
    if (!result) return

    if (result.san === step.promptMove) {
      setStepSolved(true)
      setFeedback(`Nice! ${result.san} is the move.`)
      setWrongSquare(null)
      if (stepIdx < lesson.steps.length - 1) {
        advanceTimer.current = window.setTimeout(() => goToStep(stepIdx + 1), 650)
      } else {
        onComplete()
      }
    } else {
      setFeedback(`Not quite (${result.san}). Try another move${step.hint ? ' or tap Hint' : ''}.`)
      setWrongSquare(move.to)
      window.setTimeout(() => setWrongSquare(null), 400)
    }
  }

  return (
    <div className="card-stack">
      <div className="btn-row" style={{ alignItems: 'center' }}>
        <button type="button" className="btn" style={{ flex: '0 0 auto' }} onClick={onBack}>
          ← Chapters
        </button>
        <span className="muted" style={{ flex: 1, textAlign: 'right' }}>
          Step {stepIdx + 1} of {lesson.steps.length}
          {completed ? ' · Done' : ''}
        </span>
      </div>

      <ChessBoard
        fen={step.fen}
        orientation={step.orientation ?? 'w'}
        interactive={needsMove}
        highlightSquares={step.highlightSquares}
        wrongSquare={wrongSquare}
        onMove={handleMove}
      />

      <section className="card">
        <span className="eyebrow">{lesson.title}</span>
        <h2>{step.title}</h2>
        <p className="muted">{step.explanation}</p>

        {step.promptMove && !stepSolved && (
          <div className="status-banner" style={{ marginTop: 12 }}>
            Your turn — find the move on the board.
          </div>
        )}

        {feedback && (
          <div
            className={`status-banner ${stepSolved ? 'status-good' : 'status-warn'}`}
            style={{ marginTop: 10 }}
          >
            {feedback}
          </div>
        )}

        {showHint && step.hint && (
          <div className="status-banner" style={{ marginTop: 10 }}>
            <strong>Hint:</strong> {step.hint}
          </div>
        )}

        <div className="btn-row" style={{ marginTop: 14 }}>
          <button
            type="button"
            className="btn"
            disabled={stepIdx === 0}
            onClick={() => goToStep(stepIdx - 1)}
          >
            Back
          </button>
          {step.hint && needsMove && (
            <button type="button" className="btn" onClick={() => setShowHint((v) => !v)}>
              {showHint ? 'Hide hint' : 'Hint'}
            </button>
          )}
          <button
            type="button"
            className="btn btn-primary"
            disabled={isLastStep}
            onClick={() => goToStep(stepIdx + 1)}
          >
            {needsMove ? 'Show next' : isLastStep ? 'Done' : 'Next'}
          </button>
        </div>
      </section>
    </div>
  )
}

function PuzzlesView({
  dailyPuzzle,
  solvedPuzzles,
  onSolved,
}: {
  dailyPuzzle: Puzzle
  solvedPuzzles: string[]
  onSolved: (puzzleId: string, isDaily: boolean) => void
}) {
  const [activeId, setActiveId] = useState(dailyPuzzle.id)
  const puzzle = PUZZLES.find((p) => p.id === activeId) ?? dailyPuzzle
  const isDaily = puzzle.id === dailyPuzzle.id

  return (
    <div className="card-stack">
      <div className="pill-row">
        {PUZZLES.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`pill${p.id === puzzle.id ? ' pill-active' : ''}`}
            onClick={() => setActiveId(p.id)}
          >
            {p.id === dailyPuzzle.id ? '★ Daily' : p.theme}
            {solvedPuzzles.includes(p.id) ? ' ✓' : ''}
          </button>
        ))}
      </div>

      <PuzzlePlayer
        key={puzzle.id}
        puzzle={puzzle}
        isDaily={isDaily}
        alreadySolved={solvedPuzzles.includes(puzzle.id)}
        onSolved={() => onSolved(puzzle.id, isDaily)}
      />
    </div>
  )
}

function PuzzlePlayer({
  puzzle,
  isDaily,
  alreadySolved,
  onSolved,
}: {
  puzzle: Puzzle
  isDaily: boolean
  alreadySolved: boolean
  onSolved: () => void
}) {
  const [fen, setFen] = useState(puzzle.fen)
  const [ply, setPly] = useState(0)
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null)
  const [wrongSquare, setWrongSquare] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [showHint, setShowHint] = useState(false)
  const [solved, setSolved] = useState(false)
  const replyTimer = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (replyTimer.current !== null) window.clearTimeout(replyTimer.current)
    }
  }, [])

  function resetPuzzle() {
    if (replyTimer.current !== null) {
      window.clearTimeout(replyTimer.current)
      replyTimer.current = null
    }
    setFen(puzzle.fen)
    setPly(0)
    setLastMove(null)
    setWrongSquare(null)
    setMessage(null)
    setShowHint(false)
    setSolved(false)
  }

  function handleMove(move: { from: Square; to: Square; promotion?: PieceSymbol }) {
    if (solved) return
    const game = new Chess(fen)
    const result = game.move(move)
    if (!result) return

    const expected = puzzle.solution[ply]
    if (result.san !== expected) {
      setMessage(`Not quite (${result.san}). Look closely and try again.`)
      setWrongSquare(move.to)
      window.setTimeout(() => setWrongSquare(null), 400)
      return
    }

    setLastMove({ from: result.from, to: result.to })
    setFen(game.fen())

    const nextPly = ply + 1
    if (nextPly >= puzzle.solution.length) {
      setSolved(true)
      setMessage(`Solved! ${puzzle.takeaway}`)
      onSolved()
      return
    }

    // Play the opponent's scripted reply automatically.
    const replySan = puzzle.solution[nextPly]
    setMessage(`Good move (${result.san})! Keep going...`)
    replyTimer.current = window.setTimeout(() => {
      const replyGame = new Chess(game.fen())
      const reply = replyGame.move(replySan)
      if (!reply) return
      setFen(replyGame.fen())
      setLastMove({ from: reply.from, to: reply.to })
      setPly(nextPly + 1)
    }, 450)
  }

  return (
    <div className="card-stack">
      <ChessBoard
        fen={fen}
        orientation={puzzle.orientation}
        interactive={!solved}
        lastMove={lastMove}
        wrongSquare={wrongSquare}
        onMove={handleMove}
      />

      <section className="card">
        <span className="eyebrow">
          {isDaily ? 'Daily Puzzle' : 'Practice'} · {puzzle.theme} · {puzzle.rating}
          {alreadySolved ? ' · Solved' : ''}
        </span>
        <h2>{puzzle.title}</h2>
        <p className="muted">
          {puzzle.orientation === 'w' ? 'White' : 'Black'} to move. Find the best continuation.
        </p>

        {message && (
          <div
            className={`status-banner ${solved ? 'status-good' : 'status-warn'}`}
            style={{ marginTop: 12 }}
          >
            {message}
          </div>
        )}

        {showHint && (
          <div className="status-banner" style={{ marginTop: 10 }}>
            <strong>Hint:</strong> {puzzle.hint}
          </div>
        )}

        <div className="btn-row" style={{ marginTop: 14 }}>
          <button type="button" className="btn" onClick={() => setShowHint((v) => !v)}>
            {showHint ? 'Hide hint' : 'Hint'}
          </button>
          <button type="button" className="btn" onClick={resetPuzzle}>
            Reset
          </button>
        </div>
      </section>
    </div>
  )
}

function PlayView({
  flipped,
  onToggleFlip,
}: {
  flipped: boolean
  onToggleFlip: () => void
}) {
  const [fen, setFen] = useState(() => new Chess().fen())
  const [history, setHistory] = useState<string[]>([])
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null)
  const [fenStack, setFenStack] = useState<string[]>([])

  const game = useMemo(() => new Chess(fen), [fen])
  const statusText = getGameStatusText(game)

  function handleMove(move: { from: Square; to: Square; promotion?: PieceSymbol }) {
    const next = new Chess(fen)
    const result = next.move(move)
    if (!result) return
    setFenStack((prev) => [...prev, fen])
    setHistory((prev) => [...prev, result.san])
    setLastMove({ from: result.from, to: result.to })
    setFen(next.fen())
  }

  function undo() {
    if (fenStack.length === 0) return
    const prevFen = fenStack[fenStack.length - 1]
    setFenStack((prev) => prev.slice(0, -1))
    setHistory((prev) => prev.slice(0, -1))
    setLastMove(null)
    setFen(prevFen)
  }

  function reset() {
    setFen(new Chess().fen())
    setHistory([])
    setLastMove(null)
    setFenStack([])
  }

  return (
    <div className="card-stack">
      <div className={`status-banner${game.isCheckmate() ? ' status-good' : game.inCheck() ? ' status-warn' : ''}`}>
        {statusText}
      </div>

      <ChessBoard
        fen={fen}
        orientation={flipped ? 'b' : 'w'}
        interactive={!game.isGameOver()}
        lastMove={lastMove}
        onMove={handleMove}
      />

      <div className="btn-row">
        <button type="button" className="btn" disabled={fenStack.length === 0} onClick={undo}>
          Undo
        </button>
        <button type="button" className="btn" onClick={onToggleFlip}>
          Flip
        </button>
        <button type="button" className="btn" onClick={reset}>
          Reset
        </button>
      </div>

      <div className="moves-box" aria-label="Move history">
        {formatMoves(history)}
      </div>
    </div>
  )
}
