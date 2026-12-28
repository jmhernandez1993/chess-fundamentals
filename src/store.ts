import type { GameReview } from './review/analyzer.ts'

export type PuzzleTuple = [id: string, fen: string, moves: string, rating: number, themes: string]

export interface DailySet {
  ids: string[]
  /** 1 = solved cleanly, 0 = needed hint/retry or missed. */
  results: number[]
}

export interface ActiveGame {
  id: number
  startFen: string
  movesUci: string[]
  level: number
  playerSide: 'w' | 'b'
  sourceLessonId?: string
  resigned?: boolean
}

export interface FinishedGame {
  id: number
  date: string
  game: ActiveGame
  result: 'won' | 'lost' | 'draw'
  how: string
  accuracy?: number
  review?: GameReview
}

export interface ProgressState {
  completedLessons: string[]
  seenPuzzleIds: string[]
  dailySets: Record<string, DailySet>
  puzzleRating: number
  streak: number
  botLevel: number
  blunderGuard: boolean
  activeGame: ActiveGame | null
  pastGames: FinishedGame[]
}

const STORAGE_KEY = 'chess-fundamentals:progress:v2'
const LEGACY_KEY = 'chess-fundamentals:progress:v1'

export const DEFAULT_PROGRESS: ProgressState = {
  completedLessons: [],
  seenPuzzleIds: [],
  dailySets: {},
  puzzleRating: 900,
  streak: 0,
  botLevel: 3,
  blunderGuard: true,
  activeGame: null,
  pastGames: [],
}

export function todayKey(date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function computeStreak(dailySets: Record<string, DailySet>): number {
  const isComplete = (key: string) => {
    const d = dailySets[key]
    return Boolean(d && d.ids.length > 0 && d.results.length >= d.ids.length)
  }
  const cursor = new Date()
  if (!isComplete(todayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1)
  }
  let count = 0
  while (isComplete(todayKey(cursor))) {
    count++
    cursor.setDate(cursor.getDate() - 1)
  }
  return count
}

export function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ProgressState>
      return {
        ...DEFAULT_PROGRESS,
        ...parsed,
        completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
        seenPuzzleIds: Array.isArray(parsed.seenPuzzleIds) ? parsed.seenPuzzleIds : [],
        dailySets: parsed.dailySets && typeof parsed.dailySets === 'object' ? parsed.dailySets : {},
        pastGames: Array.isArray(parsed.pastGames) ? parsed.pastGames : [],
      }
    }
    // Migrate completedLessons from v1 if present.
    const legacy = localStorage.getItem(LEGACY_KEY)
    if (legacy) {
      const old = JSON.parse(legacy) as { completedLessons?: string[] }
      return {
        ...DEFAULT_PROGRESS,
        completedLessons: Array.isArray(old.completedLessons) ? old.completedLessons : [],
      }
    }
  } catch {
    // Ignore storage read errors.
  }
  return DEFAULT_PROGRESS
}

export function saveProgress(state: ProgressState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // If quota is tight, trim stored reviews from older games first.
    try {
      const slim: ProgressState = {
        ...state,
        pastGames: state.pastGames.slice(0, 12).map((g, idx) => (idx < 4 ? g : { ...g, review: undefined })),
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(slim))
    } catch {
      // Ignore storage quota errors in restricted modes.
    }
  }
}

export function markLessonCompleted(state: ProgressState, lessonId: string): ProgressState {
  if (state.completedLessons.includes(lessonId)) return state
  return {
    ...state,
    completedLessons: [...state.completedLessons, lessonId],
  }
}
