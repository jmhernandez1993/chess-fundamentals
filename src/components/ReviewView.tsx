import { Chess, type PieceSymbol, type Square } from 'chess.js'
import { useEffect, useMemo, useRef, useState } from 'react'
import { runGameReview, VERDICT_META, winPercent, type GameReview, type ReviewPly } from '../review/analyzer.ts'
import type { FinishedGame } from '../store.ts'
import { ChessBoard } from './ChessBoard.tsx'

interface ReviewViewProps {
  finished: FinishedGame
  onSaveReview: (gameId: number, review: GameReview) => void
  onBack: () => void
  onOpenLesson: (lessonId: string) => void
}

function formatEvalLabel(cp: number): string {
  if (Math.abs(cp) >= 9500) {
    const ply = 10000 - Math.abs(cp)
    return `${cp > 0 ? '+' : '-'}M${Math.max(1, Math.ceil(ply / 2))}`
  }
  const val = cp / 100
  return `${val > 0 ? '+' : ''}${val.toFixed(1)}`
}

export function ReviewView({ finished, onSaveReview, onBack, onOpenLesson }: ReviewViewProps) {
  const [review, setReview] = useState<GameReview | null>(finished.review ?? null)
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [plyIdx, setPlyIdx] = useState(0)
  const [retrying, setRetrying] = useState(false)
  const [retryFeedback, setRetryFeedback] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    if (review) return
    const controller = new AbortController()
    abortRef.current = controller

    runGameReview(
      finished.game.startFen,
      finished.game.movesUci,
      finished.game.playerSide,
      (done, total) => setProgress({ done, total }),
      controller.signal,
    )
      .then((res) => {
        setReview(res)
        setProgress(null)
        onSaveReview(finished.id, res)
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setError(err instanceof Error ? err.message : 'Review failed')
      })

    return () => controller.abort()
  }, [finished, review, onSaveReview])

  const activePly: ReviewPly | null = review ? review.plies[plyIdx] ?? null : null
  const isMistakePly = Boolean(
    activePly &&
      activePly.side === finished.game.playerSide &&
      (activePly.verdict === 'inaccuracy' ||
        activePly.verdict === 'mistake' ||
        activePly.verdict === 'blunder' ||
        activePly.verdict === 'missed'),
  )

  const evalPoints = useMemo(() => {
    if (!review || review.evalsWhite.length < 2) return ''
    return review.evalsWhite
      .map((cp, i) => {
        const x = (i / (review.evalsWhite.length - 1)) * 100
        const y = 100 - winPercent(cp)
        return `${x.toFixed(2)},${y.toFixed(2)}`
      })
      .join(' ')
  }, [review])

  function jumpToPly(index: number) {
    setPlyIdx(Math.max(0, Math.min(index, (review?.plies.length ?? 1) - 1)))
    setRetrying(false)
    setRetryFeedback(null)
  }

  function handleRetryMove(move: { from: Square; to: Square; promotion?: PieceSymbol }) {
    if (!activePly) return
    const uci = `${move.from}${move.to}${move.promotion ?? ''}`
    const g = new Chess(activePly.beforeFen)
    const played = g.move(move)
    if (!played) return
    if (activePly.bestUci && uci === activePly.bestUci) {
      setRetryFeedback(`Nailed it! ${played.san} was Stockfish’s top choice.`)
      setRetrying(false)
    } else if (played.san === activePly.san) {
      setRetryFeedback(`That was the move you played in the game. Try finding ${activePly.bestSan ?? 'a better move'}.`)
    } else {
      setRetryFeedback(`Better idea to test (${played.san}), though Stockfish preferred ${activePly.bestSan ?? 'another line'}.`)
    }
  }

  return (
    <div className="card-stack">
      <div className="btn-row" style={{ alignItems: 'center' }}>
        <button type="button" className="btn" style={{ flex: '0 0 auto' }} onClick={onBack}>
          ← Games
        </button>
        <span className="muted" style={{ flex: 1, textAlign: 'right' }}>
          {finished.result === 'won' ? 'Won' : finished.result === 'lost' ? 'Lost' : 'Draw'} · Level {finished.game.level}
        </span>
      </div>

      {!review ? (
        <section className="card">
          <span className="eyebrow">Stockfish 19 Game Review</span>
          <h2>{error ? 'Could not review game' : 'Analyzing every move…'}</h2>
          {error ? (
            <p className="muted">{error}</p>
          ) : (
            <>
              <p className="muted">
                Running Stockfish 19 Lite locally on your phone ({progress?.done ?? 0}/{progress?.total ?? finished.game.movesUci.length + 1} positions).
              </p>
              <div className="progress-track" style={{ marginTop: 12 }}>
                <div
                  className="progress-fill"
                  style={{
                    width: `${progress ? Math.round((progress.done / Math.max(1, progress.total)) * 100) : 8}%`,
                  }}
                />
              </div>
            </>
          )}
        </section>
      ) : (
        <>
          <div className="stats-row" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <div className="stat-tile">
              <span className="stat-value">{review.accuracyWhite}%</span>
              <span className="stat-label">
                White accuracy{finished.game.playerSide === 'w' ? ' (You)' : ''}
              </span>
            </div>
            <div className="stat-tile">
              <span className="stat-value">{review.accuracyBlack}%</span>
              <span className="stat-label">
                Black accuracy{finished.game.playerSide === 'b' ? ' (You)' : ''}
              </span>
            </div>
          </div>

          {evalPoints && (
            <div className="eval-chart" aria-label="Evaluation graph">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                <line x1="0" y1="50" x2="100" y2="50" stroke="var(--border)" strokeWidth="1" strokeDasharray="2 2" />
                <polyline fill="none" stroke="var(--accent)" strokeWidth="2.2" points={evalPoints} />
                {activePly && (
                  <circle
                    cx={((activePly.ply + 1) / Math.max(1, review.evalsWhite.length - 1)) * 100}
                    cy={100 - winPercent(activePly.evalAfterWhite)}
                    r="3.2"
                    fill="var(--accent)"
                  />
                )}
              </svg>
            </div>
          )}

          {activePly && (
            <>
              <ChessBoard
                fen={retrying ? activePly.beforeFen : activePly.afterFen}
                orientation={finished.game.playerSide}
                interactive={retrying}
                lastMove={
                  retrying
                    ? null
                    : { from: activePly.uci.slice(0, 2), to: activePly.uci.slice(2, 4) }
                }
                arrow={
                  !retrying && activePly.bestUci && activePly.bestUci !== activePly.uci
                    ? activePly.bestUci
                    : null
                }
                badge={
                  !retrying
                    ? {
                        square: activePly.uci.slice(2, 4),
                        sign: VERDICT_META[activePly.verdict].sign,
                        tone: VERDICT_META[activePly.verdict].tone,
                      }
                    : null
                }
                onMove={handleRetryMove}
              />

              <section className="card">
                <span className="eyebrow">
                  Move {activePly.moveNumber} ({activePly.side === 'w' ? 'White' : 'Black'}) ·{' '}
                  {VERDICT_META[activePly.verdict].label} · {formatEvalLabel(activePly.evalAfterWhite)}
                </span>
                <h2>
                  {activePly.san}
                  {VERDICT_META[activePly.verdict].sign ? ` ${VERDICT_META[activePly.verdict].sign}` : ''}
                </h2>
                <p className="muted">{activePly.explanation}</p>

                {retryFeedback && (
                  <div className="status-banner status-good" style={{ marginTop: 10 }}>
                    {retryFeedback}
                  </div>
                )}

                <div className="btn-row" style={{ marginTop: 12 }}>
                  <button type="button" className="btn" disabled={plyIdx === 0} onClick={() => jumpToPly(plyIdx - 1)}>
                    Prev
                  </button>
                  {isMistakePly && (
                    <button
                      type="button"
                      className="btn"
                      onClick={() => {
                        setRetrying((v) => !v)
                        setRetryFeedback(null)
                      }}
                    >
                      {retrying ? 'Cancel retry' : 'Retry move'}
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={plyIdx >= review.plies.length - 1}
                    onClick={() => jumpToPly(plyIdx + 1)}
                  >
                    Next
                  </button>
                </div>
              </section>
            </>
          )}

          <section className="card">
            <span className="eyebrow">Move-by-move</span>
            <div className="review-strip">
              {review.plies.map((p, idx) => (
                <button
                  key={p.ply}
                  type="button"
                  className={`move-chip${idx === plyIdx ? ' move-chip-active' : ''} chip-${VERDICT_META[p.verdict].tone}`}
                  onClick={() => jumpToPly(idx)}
                >
                  {p.side === 'w' ? `${p.moveNumber}. ` : ''}
                  {p.san}
                  {VERDICT_META[p.verdict].sign}
                </button>
              ))}
            </div>
          </section>

          <section className="card">
            <span className="eyebrow">Recommended Lessons</span>
            <h3>What to study next</h3>
            <div className="card-stack" style={{ marginTop: 8 }}>
              {review.suggestions.map((sug) => (
                <button
                  key={sug.lessonId}
                  type="button"
                  className="lesson-item"
                  onClick={() => onOpenLesson(sug.lessonId)}
                >
                  <div>
                    <div className="lesson-item-title">{sug.title}</div>
                    <div className="lesson-item-sub">{sug.reason}</div>
                  </div>
                  <span className="badge badge-ready">Open</span>
                </button>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  )
}
