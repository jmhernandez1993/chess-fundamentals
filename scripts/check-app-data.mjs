// Automated integrity check: validates every lesson, promptMove, side-line,
// drill FEN, and every puzzle in public/data/puzzles.json using chess.js.
import fs from 'node:fs/promises'
import path from 'node:path'
import { Chess } from 'chess.js'

const root = path.resolve(import.meta.dirname, '..')
const lessonsSrc = await fs.readFile(path.join(root, 'src', 'data', 'lessons.ts'), 'utf8')
const puzzlesRaw = await fs.readFile(path.join(root, 'public', 'data', 'puzzles.json'), 'utf8')

// Use TypeScript transpilation via Node's native type-stripping (Node 22+) or import directly.
const { LESSONS } = await import(path.join(root, 'src', 'data', 'lessons.ts'))
const puzzles = JSON.parse(puzzlesRaw)

const errors = []
let stepCount = 0
let sideLineCount = 0

for (const lesson of LESSONS) {
  if (!lesson.title || !lesson.coachingTakeaway || !lesson.habit) {
    errors.push(`Lesson ${lesson.id}: missing title, coachingTakeaway, or habit`)
  }
  try {
    new Chess(lesson.drillFen)
  } catch (e) {
    errors.push(`Lesson ${lesson.id}: invalid drillFen "${lesson.drillFen}" (${e.message})`)
  }
  for (const [idx, step] of lesson.steps.entries()) {
    stepCount++
    let g
    try {
      g = new Chess(step.fen)
    } catch (e) {
      errors.push(`Lesson ${lesson.id} step ${idx + 1}: invalid FEN (${e.message})`)
      continue
    }
    if (step.promptMove) {
      try {
        const res = g.move(step.promptMove)
        if (!res || res.san !== step.promptMove) {
          errors.push(
            `Lesson ${lesson.id} step ${idx + 1}: promptMove "${step.promptMove}" resolved to "${res?.san}"`,
          )
        }
      } catch (e) {
        errors.push(`Lesson ${lesson.id} step ${idx + 1}: illegal promptMove "${step.promptMove}" (${e.message})`)
      }
    }
    if (step.sideLine) {
      sideLineCount++
      try {
        const sg = new Chess(step.sideLine.fen)
        for (const m of step.sideLine.moves) {
          const sr = sg.move(m)
          if (!sr) throw new Error(`illegal move ${m}`)
        }
      } catch (e) {
        errors.push(`Lesson ${lesson.id} step ${idx + 1}: sideLine error (${e.message})`)
      }
    }
  }
}

for (const row of puzzles) {
  if (!Array.isArray(row) || row.length !== 5) {
    errors.push(`Invalid puzzle tuple: ${JSON.stringify(row)}`)
    continue
  }
  const [id, fen, movesStr, rating] = row
  const moves = movesStr.split(' ').filter(Boolean)
  if (moves.length < 2 || moves.length % 2 !== 0) {
    errors.push(`Puzzle ${id}: expected even move count >= 2, got ${moves.length}`)
    continue
  }
  if (typeof rating !== 'number' || rating < 400 || rating > 2000) {
    errors.push(`Puzzle ${id}: unusual rating ${rating}`)
  }
  try {
    const g = new Chess(fen)
    for (const uci of moves) {
      const m = g.move({
        from: uci.slice(0, 2),
        to: uci.slice(2, 4),
        promotion: uci[4] || undefined,
      })
      if (!m) throw new Error(`illegal move ${uci}`)
    }
  } catch (e) {
    errors.push(`Puzzle ${id}: ${e.message}`)
  }
}

// Sanity check that no unfinished drafting notes remain in lesson prose.
if (/\b(Wait—|Actually play|Hold on:)\b/.test(lessonsSrc)) {
  errors.push('src/data/lessons.ts contains draft prose markers (Wait— / Actually play / Hold on:)')
}

if (errors.length > 0) {
  console.error('Data verification FAILED:')
  for (const err of errors) console.error(' -', err)
  process.exit(1)
}

console.log(
  `OK: ${LESSONS.length} lessons (${stepCount} steps, ${sideLineCount} side-lines) and ${puzzles.length} puzzles verified.`,
)
