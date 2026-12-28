import { Chess, type PieceSymbol, type Square } from 'chess.js'
import { useEffect, useMemo, useRef, useState } from 'react'
import { LESSONS, type Lesson, type SideLine } from '../data/lessons.ts'
import { ChessBoard } from './ChessBoard.tsx'

export function LessonsList({
  completedLessons,
  onSelect,
}: {
  completedLessons: string[]
  onSelect: (lessonId: string) => void
}) {
  const parts = Array.from(new Set(LESSONS.map((l) => l.part)))

  return (
    <div className="card-stack">
      <section className="card">
        <span className="eyebrow">Capablanca · Chess Fundamentals</span>
        <h2>{LESSONS.length} Interactive Lessons</h2>
        <p className="muted">
          Inspired by the 1921 classic, updated to algebraic notation with modern 800–1000 coaching, tappable side-lines, and live Stockfish drills.
        </p>
      </section>

      {parts.map((part) => (
        <div key={part} className="card-stack">
          <div className="part-label">{part}</div>
          {LESSONS.filter((l) => l.part === part).map((lesson) => {
            const isDone = completedLessons.includes(lesson.id)
            return (
              <button
                key={lesson.id}
                type="button"
                className="lesson-item"
                onClick={() => onSelect(lesson.id)}
              >
                <div>
                  <div className="lesson-item-title">
                    {lesson.chapter <= 6 ? `Ch. ${lesson.chapter} · ` : ''}
                    {lesson.title}
                  </div>
                  <div className="lesson-item-sub">{lesson.subtitle}</div>
                </div>
                <span className={`badge${isDone ? ' badge-ready' : ''}`}>
                  {isDone ? 'Done' : `${lesson.steps.length} step${lesson.steps.length > 1 ? 's' : ''}`}
                </span>
              </button>
            )
          })}
        </div>
      ))}
    </div>
  )
}

export function LessonPlayer({
  lesson,
  completed,
  onBack,
  onComplete,
  onPracticeVsBot,
}: {
  lesson: Lesson
  completed: boolean
  onBack: () => void
  onComplete: () => void
  onPracticeVsBot: (fen: string, side: 'w' | 'b', lessonId: string) => void
}) {
  const [stepIdx, setStepIdx] = useState(0)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [wrongSquare, setWrongSquare] = useState<string | null>(null)
  const [showHint, setShowHint] = useState(false)
  const [stepSolved, setStepSolved] = useState(false)
  const [previewSideLine, setPreviewSideLine] = useState<SideLine | null>(null)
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
    setPreviewSideLine(null)
    if (index === lesson.steps.length - 1) onComplete()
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
      if (!isLastStep) {
        advanceTimer.current = window.setTimeout(() => goToStep(stepIdx + 1), 650)
      } else {
        onComplete()
      }
    } else {
      setFeedback(`Not quite (${result.san}). Try again${step.hint ? ' or tap Hint' : ''}.`)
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

      <section className="coach-card">
        <span className="eyebrow">Why this matters at 800–1000</span>
        <p>{lesson.coachingTakeaway}</p>
        <small>Habit: {lesson.habit}</small>
      </section>

      <ChessBoard
        fen={step.fen}
        orientation={step.orientation ?? 'w'}
        interactive={needsMove}
        highlightSquares={step.highlightSquares}
        arrow={showHint ? step.arrow ?? null : null}
        wrongSquare={wrongSquare}
        onMove={handleMove}
      />

      <section className="card">
        <span className="eyebrow">{lesson.title}</span>
        <h2>{step.title}</h2>
        <p className="muted">{step.explanation}</p>

        {step.sideLine && (
          <button
            type="button"
            className="sideline-btn"
            onClick={() => setPreviewSideLine(step.sideLine!)}
          >
            See side-line: {step.sideLine.label} →
          </button>
        )}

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
          <button type="button" className="btn" disabled={stepIdx === 0} onClick={() => goToStep(stepIdx - 1)}>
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
            {needsMove ? 'Skip step' : isLastStep ? 'Done' : 'Next'}
          </button>
        </div>

        <button
          type="button"
          className="btn"
          style={{ width: '100%', marginTop: 10 }}
          onClick={() => onPracticeVsBot(lesson.drillFen, lesson.drillSide, lesson.id)}
        >
          Practice this position vs. Stockfish
        </button>
      </section>

      {previewSideLine && (
        <SideLineModal sideLine={previewSideLine} onClose={() => setPreviewSideLine(null)} />
      )}
    </div>
  )
}

function SideLineModal({ sideLine, onClose }: { sideLine: SideLine; onClose: () => void }) {
  const frames = useMemo(() => {
    const g = new Chess(sideLine.fen)
    const out: { fen: string; last: { from: string; to: string } | null; label: string }[] = [
      { fen: g.fen(), last: null, label: 'Start' },
    ]
    for (const san of sideLine.moves) {
      const m = g.move(san)
      if (!m) break
      out.push({ fen: g.fen(), last: { from: m.from, to: m.to }, label: m.san })
    }
    return out
  }, [sideLine])

  const [idx, setIdx] = useState(Math.min(1, frames.length - 1))
  const frame = frames[idx]

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={sideLine.label}>
        <div className="modal-head">
          <strong>{sideLine.label}</strong>
          <button type="button" className="btn" style={{ padding: '4px 10px' }} onClick={onClose}>
            Close
          </button>
        </div>
        <ChessBoard fen={frame.fen} interactive={false} lastMove={frame.last} />
        <p className="muted" style={{ marginTop: 10 }}>
          {sideLine.note}
        </p>
        <div className="btn-row" style={{ marginTop: 10 }}>
          <button type="button" className="btn" disabled={idx === 0} onClick={() => setIdx((i) => i - 1)}>
            Prev
          </button>
          <span className="muted" style={{ alignSelf: 'center', textAlign: 'center', flex: 1 }}>
            {frame.label} ({idx}/{frames.length - 1})
          </span>
          <button
            type="button"
            className="btn btn-primary"
            disabled={idx >= frames.length - 1}
            onClick={() => setIdx((i) => i + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  )
}
