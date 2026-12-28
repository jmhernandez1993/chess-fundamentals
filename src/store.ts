export interface ProgressState {
  completedLessons: string[]
  solvedPuzzles: string[]
  lastPuzzleDate: string | null
  streak: number
  boardFlipped: boolean
}

const STORAGE_KEY = 'chess-fundamentals:progress:v1'

const DEFAULT_PROGRESS: ProgressState = {
  completedLessons: [],
  solvedPuzzles: [],
  lastPuzzleDate: null,
  streak: 0,
  boardFlipped: false,
}

export function todayKey(date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function yesterdayKey(): string {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return todayKey(d)
}

export function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_PROGRESS
    const parsed = JSON.parse(raw) as Partial<ProgressState>
    return {
      completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
      solvedPuzzles: Array.isArray(parsed.solvedPuzzles) ? parsed.solvedPuzzles : [],
      lastPuzzleDate: typeof parsed.lastPuzzleDate === 'string' ? parsed.lastPuzzleDate : null,
      streak: typeof parsed.streak === 'number' ? parsed.streak : 0,
      boardFlipped: Boolean(parsed.boardFlipped),
    }
  } catch {
    return DEFAULT_PROGRESS
  }
}

export function saveProgress(state: ProgressState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore storage quota or private-mode failures.
  }
}

export function markLessonCompleted(state: ProgressState, lessonId: string): ProgressState {
  if (state.completedLessons.includes(lessonId)) return state
  return {
    ...state,
    completedLessons: [...state.completedLessons, lessonId],
  }
}

export function markPuzzleSolved(
  state: ProgressState,
  puzzleId: string,
  countsForDailyStreak: boolean,
): ProgressState {
  const solvedPuzzles = state.solvedPuzzles.includes(puzzleId)
    ? state.solvedPuzzles
    : [...state.solvedPuzzles, puzzleId]

  if (!countsForDailyStreak) {
    return { ...state, solvedPuzzles }
  }

  const today = todayKey()
  if (state.lastPuzzleDate === today) {
    return { ...state, solvedPuzzles }
  }

  const streak = state.lastPuzzleDate === yesterdayKey() ? state.streak + 1 : 1
  return {
    ...state,
    solvedPuzzles,
    lastPuzzleDate: today,
    streak,
  }
}
