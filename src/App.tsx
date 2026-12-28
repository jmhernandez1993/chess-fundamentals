import { useCallback, useEffect, useMemo, useState } from 'react'
import { LessonPlayer, LessonsList } from './components/LessonPlayer.tsx'
import { PlayView } from './components/PlayView.tsx'
import { PuzzleTrainer } from './components/PuzzleTrainer.tsx'
import { ReviewView } from './components/ReviewView.tsx'
import { TabBar, type TabId } from './components/TabBar.tsx'
import { LESSONS } from './data/lessons.ts'
import type { GameReview } from './review/analyzer.ts'
import {
  computeStreak,
  loadProgress,
  markLessonCompleted,
  saveProgress,
  todayKey,
  type ActiveGame,
  type FinishedGame,
  type ProgressState,
  type PuzzleTuple,
} from './store.ts'

export default function App() {
  const [tab, setTab] = useState<TabId>('today')
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress())
  const [puzzles, setPuzzles] = useState<PuzzleTuple[]>([])
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null)
  const [reviewGameId, setReviewGameId] = useState<number | null>(null)

  useEffect(() => {
    saveProgress(progress)
  }, [progress])

  useEffect(() => {
    let alive = true
    fetch('./data/puzzles.json')
      .then((res) => res.json() as Promise<PuzzleTuple[]>)
      .then((data) => {
        if (alive && Array.isArray(data)) setPuzzles(data)
      })
      .catch(() => {
        // Offline before initial cache; puzzle view shows loading state.
      })
    return () => {
      alive = false
    }
  }, [])

  const streak = useMemo(() => computeStreak(progress.dailySets), [progress.dailySets])
  const dateKey = todayKey()
  const todaySet = progress.dailySets[dateKey]
  const activeLesson = activeLessonId ? LESSONS.find((l) => l.id === activeLessonId) ?? null : null
  const reviewTarget = reviewGameId != null ? progress.pastGames.find((g) => g.id === reviewGameId) ?? null : null

  const ensureDailySet = useCallback((key: string, ids: string[]) => {
    setProgress((prev) => {
      if (prev.dailySets[key]) return prev
      return {
        ...prev,
        dailySets: { ...prev.dailySets, [key]: { ids, results: [] } },
      }
    })
  }, [])

  const recordDailyResult = useCallback(
    (key: string, puzzleId: string, clean: boolean, puzzleElo: number) => {
      setProgress((prev) => {
        const current = prev.dailySets[key]
        if (!current) return prev
        const nextResults = [...current.results, clean ? 1 : 0]
        const nextDailySets = { ...prev.dailySets, [key]: { ...current, results: nextResults } }
        const delta = clean
          ? Math.max(4, Math.min(24, Math.round(14 + (puzzleElo - prev.puzzleRating) * 0.04)))
          : -Math.max(4, Math.min(22, Math.round(12 - (puzzleElo - prev.puzzleRating) * 0.04)))
        return {
          ...prev,
          dailySets: nextDailySets,
          seenPuzzleIds: prev.seenPuzzleIds.includes(puzzleId)
            ? prev.seenPuzzleIds
            : [...prev.seenPuzzleIds, puzzleId],
          puzzleRating: Math.max(500, Math.min(1800, prev.puzzleRating + delta)),
          streak: computeStreak(nextDailySets),
        }
      })
    },
    [],
  )

  const recordPracticeResult = useCallback((puzzleId: string, clean: boolean, puzzleElo: number) => {
    setProgress((prev) => {
      const delta = clean
        ? Math.max(2, Math.min(14, Math.round(8 + (puzzleElo - prev.puzzleRating) * 0.025)))
        : -Math.max(2, Math.min(12, Math.round(7 - (puzzleElo - prev.puzzleRating) * 0.025)))
      return {
        ...prev,
        seenPuzzleIds: prev.seenPuzzleIds.includes(puzzleId)
          ? prev.seenPuzzleIds
          : [...prev.seenPuzzleIds, puzzleId],
        puzzleRating: Math.max(500, Math.min(1800, prev.puzzleRating + delta)),
      }
    })
  }, [])

  const handleFinishGame = useCallback((finished: FinishedGame) => {
    setProgress((prev) => {
      const exists = prev.pastGames.find((g) => g.id === finished.id)
      if (exists) return prev
      return {
        ...prev,
        pastGames: [finished, ...prev.pastGames].slice(0, 30),
      }
    })
  }, [])

  const handleSaveReview = useCallback((gameId: number, review: GameReview) => {
    setProgress((prev) => ({
      ...prev,
      pastGames: prev.pastGames.map((g) => {
        if (g.id !== gameId) return g
        const accuracy = g.game.playerSide === 'w' ? review.accuracyWhite : review.accuracyBlack
        return { ...g, review, accuracy }
      }),
    }))
  }, [])

  function openLesson(lessonId: string) {
    setReviewGameId(null)
    setActiveLessonId(lessonId)
    setTab('lessons')
  }

  function startLessonDrill(fen: string, side: 'w' | 'b', lessonId: string) {
    const drill: ActiveGame = {
      id: Date.now(),
      startFen: fen,
      movesUci: [],
      level: progress.botLevel,
      playerSide: side,
      sourceLessonId: lessonId,
    }
    setProgress((prev) => ({ ...prev, activeGame: drill }))
    setActiveLessonId(null)
    setReviewGameId(null)
    setTab('play')
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1 className="app-title">Chess Fundamentals</h1>
        <span className="app-subtitle">Rating ~{Math.round(progress.puzzleRating)}</span>
      </header>

      <main className="app-main">
        {tab === 'today' && (
          <div className="card-stack">
            <div className="stats-row">
              <div className="stat-tile">
                <span className="stat-value">{streak}</span>
                <span className="stat-label">Day streak</span>
              </div>
              <div className="stat-tile">
                <span className="stat-value">{todaySet ? `${todaySet.results.length}/${todaySet.ids.length}` : '0/5'}</span>
                <span className="stat-label">Today</span>
              </div>
              <div className="stat-tile">
                <span className="stat-value">
                  {progress.completedLessons.length}/{LESSONS.length}
                </span>
                <span className="stat-label">Lessons</span>
              </div>
            </div>

            <section className="card">
              <span className="eyebrow">Daily 5 · Strategy &amp; Endgames</span>
              <h2>Build stronger plans every day</h2>
              <p className="muted">
                Five puzzles matched to your rating ({Math.round(progress.puzzleRating)}), weighted 3:2 toward strategy and endgames. Powered by 1,600 verified Lichess puzzles.
              </p>
              <div className="btn-row" style={{ marginTop: 14 }}>
                <button type="button" className="btn btn-primary" onClick={() => setTab('puzzles')}>
                  {todaySet && todaySet.results.length >= todaySet.ids.length ? 'Practice more puzzles' : 'Start today’s 5'}
                </button>
              </div>
            </section>

            <section className="card">
              <span className="eyebrow">Capablanca · Interactive Book</span>
              <h2>{LESSONS.length} Guided Lessons</h2>
              <p className="muted">
                Walk through key positions from all 6 chapters of <em>Chess Fundamentals</em> plus Game 1, with modern 800–1000 coaching and tappable side-lines.
              </p>
              <div className="btn-row" style={{ marginTop: 14 }}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    const next = LESSONS.find((l) => !progress.completedLessons.includes(l.id)) ?? LESSONS[0]
                    openLesson(next.id)
                  }}
                >
                  Continue lessons
                </button>
              </div>
            </section>

            <section className="card">
              <span className="eyebrow">Stockfish 19 · Local &amp; Offline</span>
              <h3>Play &amp; Review Games</h3>
              <p className="muted">
                Challenge 6 tailored levels with Blunder Guard, then run full Stockfish accuracy review and retry your mistakes.
              </p>
              <div className="btn-row" style={{ marginTop: 12 }}>
                <button type="button" className="btn" onClick={() => setTab('play')}>
                  {progress.activeGame ? 'Resume game' : 'Play Stockfish'}
                </button>
              </div>
            </section>
          </div>
        )}

        {tab === 'lessons' &&
          (activeLesson ? (
            <LessonPlayer
              key={activeLesson.id}
              lesson={activeLesson}
              completed={progress.completedLessons.includes(activeLesson.id)}
              onBack={() => setActiveLessonId(null)}
              onComplete={() => setProgress((prev) => markLessonCompleted(prev, activeLesson.id))}
              onPracticeVsBot={startLessonDrill}
            />
          ) : (
            <LessonsList
              completedLessons={progress.completedLessons}
              onSelect={openLesson}
            />
          ))}

        {tab === 'puzzles' && (
          <PuzzleTrainer
            puzzles={puzzles}
            puzzleRating={progress.puzzleRating}
            seenPuzzleIds={progress.seenPuzzleIds}
            dailySet={todaySet}
            onEnsureDailySet={ensureDailySet}
            onRecordDailyResult={recordDailyResult}
            onRecordPracticeResult={recordPracticeResult}
            onOpenLesson={openLesson}
          />
        )}

        {tab === 'play' &&
          (reviewTarget ? (
            <ReviewView
              key={reviewTarget.id}
              finished={reviewTarget}
              onSaveReview={handleSaveReview}
              onBack={() => setReviewGameId(null)}
              onOpenLesson={openLesson}
            />
          ) : (
            <PlayView
              activeGame={progress.activeGame}
              pastGames={progress.pastGames}
              botLevel={progress.botLevel}
              blunderGuard={progress.blunderGuard}
              onChangeLevel={(lvl) => setProgress((prev) => ({ ...prev, botLevel: lvl }))}
              onToggleBlunderGuard={() =>
                setProgress((prev) => ({ ...prev, blunderGuard: !prev.blunderGuard }))
              }
              onStartGame={(g) => setProgress((prev) => ({ ...prev, activeGame: g }))}
              onUpdateGame={(g) => setProgress((prev) => ({ ...prev, activeGame: g }))}
              onFinishGame={handleFinishGame}
              onOpenReview={(id) => setReviewGameId(id)}
            />
          ))}
      </main>

      <TabBar
        active={tab}
        onChange={(next) => {
          if (next !== 'lessons') setActiveLessonId(null)
          if (next !== 'play') setReviewGameId(null)
          setTab(next)
        }}
      />
    </div>
  )
}
