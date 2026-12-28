import fs from 'node:fs/promises'
import path from 'node:path'
import { Chess } from 'chess.js'

const root = path.resolve(import.meta.dirname, '..')
const inputPath = process.argv[2] ?? '/tmp/lichess_sample.csv'
const outPath = path.join(root, 'public', 'data', 'puzzles.json')

const TARGET_TOTAL = 1600
const MIN_RATING = 550
const MAX_RATING = 1450
const MIN_POPULARITY = 88
const MAX_RD = 95

const STRATEGIC_THEMES = new Set([
  'quietMove',
  'defensiveMove',
  'zugzwang',
  'trappedPiece',
  'pawnEndgame',
  'rookEndgame',
  'bishopEndgame',
  'knightEndgame',
  'queenEndgame',
  'advancedPawn',
  'endgame',
  'advantage',
])

const TACTICAL_THEMES = new Set([
  'fork',
  'pin',
  'skewer',
  'discoveredAttack',
  'backRankMate',
  'capturingDefender',
  'deflection',
  'attraction',
  'hangingPiece',
  'clearance',
  'intermezzo',
  'xRayAttack',
  'mateIn1',
  'mateIn2',
  'kingsideAttack',
  'exposedKing',
])

const BUCKET_LIMITS = new Map([
  ['zugzwang', 25],
  ['quietMove', 90],
  ['defensiveMove', 90],
  ['trappedPiece', 80],
  ['pawnEndgame', 110],
  ['rookEndgame', 140],
  ['bishopEndgame', 80],
  ['knightEndgame', 80],
  ['queenEndgame', 50],
  ['advancedPawn', 110],
  ['capturingDefender', 80],
  ['deflection', 80],
  ['pin', 100],
  ['fork', 110],
  ['skewer', 65],
  ['discoveredAttack', 80],
  ['backRankMate', 70],
  ['hangingPiece', 70],
  ['mateIn2', 70],
  ['kingsideAttack', 50],
  ['exposedKing', 40],
])

function primaryBucket(themes) {
  for (const key of BUCKET_LIMITS.keys()) {
    if (themes.includes(key)) return key
  }
  return null
}

function validatePuzzle(fen, movesStr) {
  const moves = movesStr.split(' ').filter(Boolean)
  if (moves.length < 2 || moves.length % 2 !== 0 || moves.length > 8) return false
  try {
    const game = new Chess(fen)
    for (const uci of moves) {
      const m = game.move({
        from: uci.slice(0, 2),
        to: uci.slice(2, 4),
        promotion: uci[4] || undefined,
      })
      if (!m) return false
    }
    return true
  } catch {
    return false
  }
}

const raw = await fs.readFile(inputPath, 'utf8')
const lines = raw.split('\n')

const buckets = new Map()
for (const key of BUCKET_LIMITS.keys()) buckets.set(key, [])

let seen = 0
for (let i = 1; i < lines.length; i++) {
  const line = lines[i].trim()
  if (!line) continue
  const cols = line.split(',')
  if (cols.length < 8) continue
  const [id, fen, moves, ratingStr, rdStr, popStr, playsStr, themesStr] = cols
  const rating = Number(ratingStr)
  const rd = Number(rdStr)
  const pop = Number(popStr)
  const plays = Number(playsStr)
  if (rating < MIN_RATING || rating > MAX_RATING) continue
  if (rd > MAX_RD || pop < MIN_POPULARITY || plays < 200) continue

  const themes = themesStr.split(' ').filter(Boolean)
  if (!themes.some((t) => STRATEGIC_THEMES.has(t) || TACTICAL_THEMES.has(t))) continue

  const bucket = primaryBucket(themes)
  if (!bucket) continue

  const list = buckets.get(bucket)
  const cap = BUCKET_LIMITS.get(bucket)
  // Collect up to 2.5x cap so we can sort by rating-spread + popularity.
  if (list.length >= cap * 2.5) continue
  seen++
  list.push({ id, fen, moves, rating, pop, plays, themes: themesStr })
}

const picked = []
const usedIds = new Set()

for (const [bucket, cap] of BUCKET_LIMITS.entries()) {
  const candidates = buckets.get(bucket)
  // Prefer higher popularity & play count, and spread across ratings.
  candidates.sort((a, b) => b.pop - a.pop || b.plays - a.plays)
  const kept = []
  for (const c of candidates) {
    if (kept.length >= cap) break
    if (usedIds.has(c.id)) continue
    if (!validatePuzzle(c.fen, c.moves)) continue
    usedIds.add(c.id)
    kept.push([c.id, c.fen, c.moves, c.rating, c.themes])
  }
  picked.push(...kept)
}

// Shuffle deterministically by rating then slight hash so UI can still index fast.
picked.sort((a, b) => a[3] - b[3] || a[0].localeCompare(b[0]))
const final = picked.slice(0, TARGET_TOTAL)

await fs.mkdir(path.dirname(outPath), { recursive: true })
await fs.writeFile(outPath, JSON.stringify(final))

const ratings = final.map((p) => p[3])
const themeCounts = {}
for (const p of final) {
  for (const t of p[4].split(' ')) {
    themeCounts[t] = (themeCounts[t] ?? 0) + 1
  }
}

console.log(`Scanned ${seen} candidates -> saved ${final.length} verified puzzles to ${outPath}`)
console.log(`Rating range: ${ratings[0]}–${ratings[ratings.length - 1]}, median: ${ratings[Math.floor(ratings.length / 2)]}`)
console.log('Top themes:', Object.entries(themeCounts).sort((a, b) => b[1] - a[1]).slice(0, 12))
