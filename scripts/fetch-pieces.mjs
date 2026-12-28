import fs from 'node:fs/promises'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const outDir = path.join(root, 'public', 'pieces')

// Classic Cburnett vector chess pieces (CC-BY-SA 3.0, via lichess-org/lila).
const BASE = 'https://raw.githubusercontent.com/lichess-org/lila/master/public/piece/cburnett'
const PIECES = ['wK', 'wQ', 'wR', 'wB', 'wN', 'wP', 'bK', 'bQ', 'bR', 'bB', 'bN', 'bP']

await fs.mkdir(outDir, { recursive: true })

for (const code of PIECES) {
  const res = await fetch(`${BASE}/${code}.svg`)
  if (!res.ok) throw new Error(`Failed to fetch ${code}.svg: ${res.status}`)
  const svg = await res.text()
  await fs.writeFile(path.join(outDir, `${code}.svg`), svg, 'utf8')
  console.log(`Saved public/pieces/${code}.svg`)
}
