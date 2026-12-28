import { Chess, type Square, type PieceSymbol, type Color } from 'chess.js'
import { useMemo, useState } from 'react'

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'] as const
const PROMOTION_PIECES: PieceSymbol[] = ['q', 'r', 'b', 'n']

export interface ChessBoardProps {
  fen: string
  orientation?: Color
  interactive?: boolean
  lastMove?: { from: string; to: string } | null
  highlightSquares?: string[]
  wrongSquare?: string | null
  onMove?: (move: { from: Square; to: Square; promotion?: PieceSymbol }) => void
}

function pieceSrc(color: Color, type: PieceSymbol): string {
  return `./pieces/${color}${type.toUpperCase()}.svg`
}

export function ChessBoard({
  fen,
  orientation = 'w',
  interactive = true,
  lastMove = null,
  highlightSquares = [],
  wrongSquare = null,
  onMove,
}: ChessBoardProps) {
  const [selected, setSelected] = useState<Square | null>(null)
  const [pendingPromo, setPendingPromo] = useState<{ from: Square; to: Square; color: Color } | null>(null)
  const [lastFen, setLastFen] = useState(fen)

  // Clear selection whenever the position changes externally (e.g., lesson step, reset, opponent move).
  if (fen !== lastFen) {
    setLastFen(fen)
    setSelected(null)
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
    const board = game.board()
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = board[r][c]
        if (piece && piece.type === 'k' && piece.color === turn) {
          return piece.square
        }
      }
    }
    return null
  }, [game])

  function handleSquarePress(square: Square) {
    if (!interactive || !onMove || pendingPromo) return

    const piece = game.get(square)

    if (selected === square) {
      setSelected(null)
      return
    }

    if (selected && legalTargets.has(square)) {
      const matching = legalMovesForSelected.filter((m) => m.to === square)
      const isPromotion = matching.some((m) => Boolean(m.promotion))
      if (isPromotion) {
        setPendingPromo({ from: selected, to: square, color: game.turn() })
        return
      }
      onMove({ from: selected, to: square })
      setSelected(null)
      return
    }

    if (piece && piece.color === game.turn()) {
      setSelected(square)
    } else {
      setSelected(null)
    }
  }

  function handlePromotionPick(piece: PieceSymbol) {
    if (!pendingPromo || !onMove) return
    onMove({ from: pendingPromo.from, to: pendingPromo.to, promotion: piece })
    setPendingPromo(null)
    setSelected(null)
  }

  return (
    <div className="board-wrap">
      <div className="board" role="grid" aria-label="Chessboard">
        {ranks.map((rank, rIdx) =>
          files.map((file, fIdx) => {
            const square = `${file}${rank}` as Square
            const piece = game.get(square)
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
              <button
                key={square}
                type="button"
                className={className}
                onClick={() => handleSquarePress(square)}
                aria-label={`${square}${piece ? ` ${piece.color === 'w' ? 'white' : 'black'} ${piece.type}` : ''}`}
              >
                {fIdx === 0 && <span className="coord coord-rank">{rank}</span>}
                {rIdx === 7 && <span className="coord coord-file">{file}</span>}
                {piece && (
                  <img
                    className="piece"
                    src={pieceSrc(piece.color, piece.type)}
                    alt=""
                    draggable={false}
                  />
                )}
                {isLegalTarget && !isCapture && <span className="move-dot" aria-hidden="true" />}
                {isLegalTarget && isCapture && <span className="capture-ring" aria-hidden="true" />}
              </button>
            )
          }),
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
                  <img src={pieceSrc(pendingPromo.color, type)} alt="" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
