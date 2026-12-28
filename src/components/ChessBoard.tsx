import { Chess, type Color, type PieceSymbol, type Square } from 'chess.js'
import { useMemo, useRef, useState } from 'react'

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'] as const
const PROMOTION_PIECES: PieceSymbol[] = ['q', 'r', 'b', 'n']

interface TrackedPiece {
  id: number
  code: string
  square: Square
}

let nextPieceId = 1

function parsePlacement(fen: string): { square: Square; code: string }[] {
  const out: { square: Square; code: string }[] = []
  const rows = fen.split(' ')[0].split('/')
  rows.forEach((row, rIdx) => {
    let fIdx = 0
    for (const ch of row) {
      if (ch >= '1' && ch <= '8') {
        fIdx += Number(ch)
      } else {
        const color = ch < 'a' ? 'w' : 'b'
        const square = `${FILES[fIdx]}${8 - rIdx}` as Square
        out.push({ square, code: `${color}${ch.toUpperCase()}` })
        fIdx++
      }
    }
  })
  return out
}

function reconcilePieces(prev: TrackedPiece[], fen: string): TrackedPiece[] {
  const target = parsePlacement(fen)
  const used = new Set<number>()
  const result: TrackedPiece[] = []
  const unmatched: { square: Square; code: string }[] = []

  for (const item of target) {
    const stay = prev.find((p) => p.square === item.square && p.code === item.code && !used.has(p.id))
    if (stay) {
      used.add(stay.id)
      result.push(stay)
    } else {
      unmatched.push(item)
    }
  }

  for (const item of unmatched) {
    const moved = prev.find((p) => p.code === item.code && !used.has(p.id))
    if (moved) {
      used.add(moved.id)
      result.push({ ...moved, square: item.square })
    } else {
      result.push({ id: nextPieceId++, code: item.code, square: item.square })
    }
  }

  return result.sort((a, b) => a.id - b.id)
}

function squareToGrid(square: string, orientation: Color): [number, number] {
  const file = FILES.indexOf(square[0] as (typeof FILES)[number])
  const rank = 8 - Number(square[1])
  return orientation === 'w' ? [file, rank] : [7 - file, 7 - rank]
}

export interface BoardBadge {
  square: string
  sign: string
  tone: 'good' | 'neutral' | 'warn' | 'bad'
}

export interface ChessBoardProps {
  fen: string
  orientation?: Color
  interactive?: boolean
  lastMove?: { from: string; to: string } | null
  highlightSquares?: string[]
  arrow?: string | null
  secondaryArrow?: string | null
  badge?: BoardBadge | null
  wrongSquare?: string | null
  onMove?: (move: { from: Square; to: Square; promotion?: PieceSymbol }) => void
}

interface DragState {
  square: Square
  startX: number
  startY: number
  x: number
  y: number
  boardWidth: number
  moved: boolean
}

export function ChessBoard({
  fen,
  orientation = 'w',
  interactive = true,
  lastMove = null,
  highlightSquares = [],
  arrow = null,
  secondaryArrow = null,
  badge = null,
  wrongSquare = null,
  onMove,
}: ChessBoardProps) {
  const [pieces, setPieces] = useState<TrackedPiece[]>(() => reconcilePieces([], fen))
  const [lastFen, setLastFen] = useState(fen)
  const [selected, setSelected] = useState<Square | null>(null)
  const [drag, setDrag] = useState<DragState | null>(null)
  const [pendingPromo, setPendingPromo] = useState<{ from: Square; to: Square; color: Color } | null>(null)
  const boardRef = useRef<HTMLDivElement>(null)

  if (fen !== lastFen) {
    setLastFen(fen)
    setPieces((prev) => reconcilePieces(prev, fen))
    setSelected(null)
    setDrag(null)
    setPendingPromo(null)
  }

  const game = useMemo(() => new Chess(fen), [fen])
  const files = orientation === 'w' ? FILES : [...FILES].reverse()
  const ranks = orientation === 'w' ? RANKS : [...RANKS].reverse()
  const highlightSet = useMemo(() => new Set(highlightSquares), [highlightSquares])

  const legalMovesForSelected = useMemo(() => {
    if (!selected || !interactive) return []
    return game.moves({ square: selected, verbose: true })
  }, [game, selected, interactive])

  const legalTargets = useMemo(() => {
    const map = new Map<string, boolean>()
    for (const m of legalMovesForSelected) {
      map.set(m.to, Boolean(m.captured) || m.isEnPassant())
    }
    return map
  }, [legalMovesForSelected])

  const checkSquare = useMemo(() => {
    if (!game.inCheck()) return null
    const turn = game.turn()
    for (const row of game.board()) {
      for (const piece of row) {
        if (piece && piece.type === 'k' && piece.color === turn) return piece.square
      }
    }
    return null
  }, [game])

  function pointToSquare(clientX: number, clientY: number): Square | null {
    const rect = boardRef.current?.getBoundingClientRect()
    if (!rect) return null
    let col = Math.floor(((clientX - rect.left) / rect.width) * 8)
    let row = Math.floor(((clientY - rect.top) / rect.height) * 8)
    if (col < 0 || col > 7 || row < 0 || row > 7) return null
    if (orientation === 'b') {
      col = 7 - col
      row = 7 - row
    }
    return `${FILES[col]}${8 - row}` as Square
  }

  function attemptMove(from: Square, to: Square): boolean {
    if (!interactive || !onMove || pendingPromo) return false
    const matching = game.moves({ square: from, verbose: true }).filter((m) => m.to === to)
    if (matching.length === 0) return false
    if (matching.some((m) => Boolean(m.promotion))) {
      setPendingPromo({ from, to, color: game.turn() })
      setSelected(null)
      return true
    }
    onMove({ from, to })
    setSelected(null)
    return true
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (!interactive || !onMove || pendingPromo) return
    const sq = pointToSquare(e.clientX, e.clientY)
    if (!sq) return

    if (selected && selected !== sq && attemptMove(selected, sq)) {
      return
    }

    const piece = game.get(sq)
    if (piece && piece.color === game.turn()) {
      if (selected === sq) {
        setSelected(null)
        return
      }
      const rect = boardRef.current!.getBoundingClientRect()
      e.currentTarget.setPointerCapture(e.pointerId)
      setSelected(sq)
      setDrag({
        square: sq,
        startX: e.clientX,
        startY: e.clientY,
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        boardWidth: rect.width,
        moved: false,
      })
    } else {
      setSelected(null)
    }
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!drag || !boardRef.current) return
    const rect = boardRef.current.getBoundingClientRect()
    // Measure drag threshold against the initial press point so slow drags always register.
    const dist = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY)
    setDrag({
      ...drag,
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      boardWidth: rect.width,
      moved: drag.moved || dist > 6,
    })
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (!drag) return
    const target = pointToSquare(e.clientX, e.clientY)
    if (drag.moved && target && target !== drag.square) {
      attemptMove(drag.square, target)
    }
    setDrag(null)
  }

  function handlePromotionPick(piece: PieceSymbol) {
    if (!pendingPromo || !onMove) return
    onMove({ from: pendingPromo.from, to: pendingPromo.to, promotion: piece })
    setPendingPromo(null)
    setSelected(null)
  }

  function renderArrow(uci: string, color: string, idSuffix: string) {
    if (uci.length < 4) return null
    const [fx, fy] = squareToGrid(uci.slice(0, 2), orientation)
    const [tx, ty] = squareToGrid(uci.slice(2, 4), orientation)
    const x1 = (fx + 0.5) * 12.5
    const y1 = (fy + 0.5) * 12.5
    const x2 = (tx + 0.5) * 12.5
    const y2 = (ty + 0.5) * 12.5
    const dx = x2 - x1
    const dy = y2 - y1
    const len = Math.hypot(dx, dy) || 1
    const ux = dx / len
    const uy = dy / len
    const endX = x2 - ux * 3.4
    const endY = y2 - uy * 3.4

    return (
      <g key={idSuffix}>
        <defs>
          <marker
            id={`arrow-${idSuffix}`}
            viewBox="0 0 10 10"
            refX="5"
            refY="5"
            markerWidth="4.2"
            markerHeight="4.2"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill={color} />
          </marker>
        </defs>
        <line
          x1={x1}
          y1={y1}
          x2={endX}
          y2={endY}
          stroke={color}
          strokeWidth="2.3"
          strokeLinecap="round"
          opacity="0.86"
          markerEnd={`url(#arrow-${idSuffix})`}
        />
      </g>
    )
  }

  const badgeCoords = badge && badge.sign ? squareToGrid(badge.square, orientation) : null

  return (
    <div className="board-wrap">
      <div
        ref={boardRef}
        className={`board${interactive ? ' board-interactive' : ''}`}
        role="grid"
        aria-label="Chessboard"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => setDrag(null)}
      >
        {ranks.map((rank, rIdx) =>
          files.map((file, fIdx) => {
            const square = `${file}${rank}` as Square
            const fileIndex = FILES.indexOf(file)
            const rankIndex = Number(rank) - 1
            const isLight = (fileIndex + rankIndex) % 2 === 1
            const isSelected = selected === square
            const isLast = lastMove ? lastMove.from === square || lastMove.to === square : false
            const isHighlighted = highlightSet.has(square)
            const isCheck = checkSquare === square
            const isWrong = wrongSquare === square
            const isLegalTarget = legalTargets.has(square)
            const isCapture = legalTargets.get(square) === true

            const className = [
              'sq',
              isLight ? 'sq-light' : 'sq-dark',
              isLast ? 'sq-last' : '',
              isHighlighted ? 'sq-cue' : '',
              isSelected ? 'sq-selected' : '',
              isCheck ? 'sq-check' : '',
              isWrong ? 'sq-wrong' : '',
            ]
              .filter(Boolean)
              .join(' ')

            return (
              <div key={square} className={className} data-square={square}>
                {fIdx === 0 && <span className="coord coord-rank">{rank}</span>}
                {rIdx === 7 && <span className="coord coord-file">{file}</span>}
                {isLegalTarget && !isCapture && <span className="move-dot" aria-hidden="true" />}
                {isLegalTarget && isCapture && <span className="capture-ring" aria-hidden="true" />}
              </div>
            )
          }),
        )}

        {/* Sliding piece layer */}
        <div className="piece-layer" aria-hidden="true">
          {pieces.map((piece) => {
            const isDragging = drag?.moved && drag.square === piece.square
            const [col, row] = squareToGrid(piece.square, orientation)
            const style = isDragging
              ? {
                  transform: `translate3d(${drag.x - drag.boardWidth / 16}px, ${drag.y - drag.boardWidth / 16}px, 0) scale(1.12)`,
                  transition: 'none',
                  zIndex: 12,
                }
              : {
                  transform: `translate3d(${col * 100}%, ${row * 100}%, 0)`,
                }
            return (
              <div key={piece.id} className="piece-slot" style={style}>
                <img src={`./pieces/${piece.code}.svg`} alt="" draggable={false} />
              </div>
            )
          })}
        </div>

        {/* Arrow overlay */}
        {(arrow || secondaryArrow) && (
          <svg className="board-overlay" viewBox="0 0 100 100" aria-hidden="true">
            {secondaryArrow && renderArrow(secondaryArrow, '#e53935', 'sec')}
            {arrow && renderArrow(arrow, '#2e7d32', 'main')}
          </svg>
        )}

        {/* Verdict badge pinned on a square during review */}
        {badge && badge.sign && badgeCoords && (
          <span
            className={`sq-badge sq-badge-${badge.tone}`}
            style={{
              left: `${(badgeCoords[0] + 1) * 12.5}%`,
              top: `${badgeCoords[1] * 12.5}%`,
            }}
          >
            {badge.sign}
          </span>
        )}
      </div>

      {pendingPromo && (
        <div className="promo-backdrop" onClick={() => setPendingPromo(null)}>
          <div className="promo-sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Promote pawn">
            <span className="promo-label">Promote to</span>
            <div className="promo-row">
              {PROMOTION_PIECES.map((type) => (
                <button
                  key={type}
                  type="button"
                  className="promo-btn"
                  onClick={() => handlePromotionPick(type)}
                  aria-label={`Promote to ${type}`}
                >
                  <img src={`./pieces/${pendingPromo.color}${type.toUpperCase()}.svg`} alt="" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
