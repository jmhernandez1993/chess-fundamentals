import { Chess, DEFAULT_POSITION, type PieceSymbol, type Square } from 'chess.js'
import { useEffect, useMemo, useRef, useState } from 'react'
import { BOT_LEVELS, stockfish } from '../engine/stockfish.ts'
import { todayKey, type ActiveGame, type FinishedGame } from '../store.ts'
import { ChessBoard } from './ChessBoard.tsx'

function uciToMove(uci: string): { from: Square; to: Square; promotion?: PieceSymbol } {
  return {
    from: uci.slice(0, 2) as Square,
    to: uci.slice(2, 4) as Square,
    promotion: (uci[4] as PieceSymbol) || undefined,
  }
}

function replayGame(game: ActiveGame) {
  const c = new Chess(game.startFen)
  const sans: string[] = []
  let lastMove: { from: string; to: string } | null = null
  for (const uci of game.movesUci) {
    const m = c.move(uciToMove(uci))
    if (!m) break
    sans.push(m.san)
    lastMove = { from: m.from, to: m.to }
  }
  return { chess: c, sans, lastMove }
}

function formatMoves(sans: string[]): string {
  if (sans.length === 0) return 'No moves yet.'
  const out: string[] = []
  for (let i = 0; i < sans.length; i += 2) {
    const n = Math.floor(i / 2) + 1
    out.push(sans[i + 1] ? `${n}. ${sans[i]} ${sans[i + 1]}` : `${n}. ${sans[i]}`)
  }
  return out.join('  ')
}

interface PlayViewProps {
  activeGame: ActiveGame | null
  pastGames: FinishedGame[]
  botLevel: number
  blunderGuard: boolean
  onChangeLevel: (level: number) => void
  onToggleBlunderGuard: () => void
  onStartGame: (game: ActiveGame) => void
  onUpdateGame: (game: ActiveGame | null) => void
  onFinishGame: (finished: FinishedGame) => void
  onOpenReview: (gameId: number) => void
}

export function PlayView({
  activeGame,
  pastGames,
  botLevel,
  blunderGuard,
  onChangeLevel,
  onToggleBlunderGuard,
  onStartGame,
  onUpdateGame,
  onFinishGame,
  onOpenReview,
}: PlayViewProps) {
  if (!activeGame) {
    return (
      <GameSetup
        botLevel={botLevel}
        blunderGuard={blunderGuard}
        pastGames={pastGames}
        onChangeLevel={onChangeLevel}
        onToggleBlunderGuard={onToggleBlunderGuard}
        onOpenReview={onOpenReview}
        onStart={(side) => {
          void stockfish.newGame()
          onStartGame({
            id: Date.now(),
            startFen: DEFAULT_POSITION,
            movesUci: [],
            level: botLevel,
            playerSide: side === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : side,
          })
        }}
      />
    )
  }

  return (
    <ActiveMatch
      game={activeGame}
      blunderGuard={blunderGuard}
      onUpdateGame={onUpdateGame}
      onFinishGame={onFinishGame}
      onOpenReview={onOpenReview}
    />
  )
}

function GameSetup({
  botLevel,
  blunderGuard,
  pastGames,
  onChangeLevel,
  onToggleBlunderGuard,
  onStart,
  onOpenReview,
}: {
  botLevel: number
  blunderGuard: boolean
  pastGames: FinishedGame[]
  onChangeLevel: (lvl: number) => void
  onToggleBlunderGuard: () => void
  onStart: (side: 'w' | 'b' | 'r') => void
  onOpenReview: (id: number) => void
}) {
  const [side, setSide] = useState<'w' | 'b' | 'r'>('w')
  const levelInfo = BOT_LEVELS[botLevel - 1] ?? BOT_LEVELS[2]

  return (
    <div className="card-stack">
      <section className="card">
        <span className="eyebrow">Stockfish 19 · Offline</span>
        <h2>Play the Computer</h2>
        <p className="muted">
          Runs right on your phone with zero server cost. Start at Level 3 (~1100) and move up once you win two in a row.
        </p>

        <div className="field-block">
          <label className="field-label">Strength</label>
          <div className="seg">
            {BOT_LEVELS.map((l) => (
              <button
                key={l.level}
                type="button"
                aria-pressed={botLevel === l.level}
                onClick={() => onChangeLevel(l.level)}
              >
                {l.level}
              </button>
            ))}
          </div>
          <p className="muted" style={{ fontSize: '0.84rem', marginTop: 6 }}>
            <strong>{levelInfo.approxElo}</strong> — {levelInfo.note}.
          </p>
        </div>

        <div className="field-block">
          <label className="field-label">You play</label>
          <div className="seg">
            {([['w', 'White'], ['b', 'Black'], ['r', 'Random']] as const).map(([k, label]) => (
              <button key={k} type="button" aria-pressed={side === k} onClick={() => setSide(k)}>
                {label}
              </button>
            ))}
          </div>
        </div>

        <label className="toggle-row">
          <input type="checkbox" checked={blunderGuard} onChange={onToggleBlunderGuard} />
          <span>Blunder guard (warn before losing material)</span>
        </label>

        <div className="btn-row" style={{ marginTop: 14 }}>
          <button type="button" className="btn btn-primary" onClick={() => onStart(side)}>
            Start game
          </button>
        </div>
      </section>

      {pastGames.length > 0 && (
        <section className="card">
          <span className="eyebrow">Past Games</span>
          <h3>Review your matches</h3>
          <div className="history-list">
            {pastGames.slice(0, 12).map((pg) => (
              <button
                key={pg.id}
                type="button"
                className="history-item"
                onClick={() => onOpenReview(pg.id)}
              >
                <div>
                  <div className="lesson-item-title">
                    {pg.result === 'won' ? 'Won' : pg.result === 'lost' ? 'Lost' : 'Draw'} · Level {pg.game.level}
                  </div>
                  <div className="lesson-item-sub">
                    {pg.date} · {Math.ceil(pg.game.movesUci.length / 2)} moves · {pg.how}
                  </div>
                </div>
                <span className={`badge${pg.accuracy != null ? ' badge-ready' : ''}`}>
                  {pg.accuracy != null ? `${pg.accuracy}%` : 'Review'}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function ActiveMatch({
  game,
  blunderGuard,
  onUpdateGame,
  onFinishGame,
  onOpenReview,
}: {
  game: ActiveGame
  blunderGuard: boolean
  onUpdateGame: (g: ActiveGame | null) => void
  onFinishGame: (finished: FinishedGame) => void
  onOpenReview: (id: number) => void
}) {
  const { chess, sans, lastMove } = useMemo(() => replayGame(game), [game])
  const fen = chess.fen()
  const isOver = chess.isGameOver() || Boolean(game.resigned)
  const isPlayerTurn = chess.turn() === game.playerSide && !isOver

  const [lastFen, setLastFen] = useState(fen)
  const [thinking, setThinking] = useState(false)
  const [hintArrow, setHintArrow] = useState<string | null>(null)
  const [engineError, setEngineError] = useState<string | null>(null)
  const [warning, setWarning] = useState<{
    uci: string
    san: string
    replySan: string
    replyUci: string
    dropPawns: string
  } | null>(null)

  const recordedRef = useRef<number | null>(null)
  const levelInfo = BOT_LEVELS[game.level - 1] ?? BOT_LEVELS[2]

  // Reset hint/warning when the position changes.
  if (fen !== lastFen) {
    setLastFen(fen)
    setHintArrow(null)
    setWarning(null)
    setEngineError(null)
  }

  // Save finished game once.
  useEffect(() => {
    if (!isOver || recordedRef.current === game.id) return
    recordedRef.current = game.id

    let result: 'won' | 'lost' | 'draw' = 'draw'
    let how = 'Draw'
    if (game.resigned) {
      result = 'lost'
      how = 'Resigned'
    } else if (chess.isCheckmate()) {
      const winner = chess.turn() === 'w' ? 'b' : 'w'
      result = winner === game.playerSide ? 'won' : 'lost'
      how = 'Checkmate'
    } else if (chess.isStalemate()) {
      how = 'Stalemate'
    }

    onFinishGame({
      id: game.id,
      date: todayKey(),
      game,
      result,
      how,
    })
  }, [isOver, game, chess, onFinishGame])

  // Trigger Stockfish's reply when it is the computer's turn.
  useEffect(() => {
    if (isOver || isPlayerTurn) return
    let alive = true
    const started = Date.now()
    const startTimer = window.setTimeout(() => {
      if (alive) setThinking(true)
    }, 0)

    stockfish
      .analyze(fen, {
        skillLevel: levelInfo.skillLevel,
        uciElo: levelInfo.uciElo,
        depth: levelInfo.depth,
        movetime: levelInfo.movetime,
      })
      .then((res) => {
        if (!alive || !res.bestMove) return
        const wait = Math.max(0, 320 - (Date.now() - started))
        window.setTimeout(() => {
          if (!alive || !res.bestMove) return
          window.clearTimeout(startTimer)
          setThinking(false)
          onUpdateGame({ ...game, movesUci: [...game.movesUci, res.bestMove] })
        }, wait)
      })
      .catch(() => {
        if (!alive) return
        window.clearTimeout(startTimer)
        setThinking(false)
        setEngineError('Stockfish failed to load on this browser. Try refreshing.')
      })

    return () => {
      alive = false
      window.clearTimeout(startTimer)
    }
  }, [fen, isOver, isPlayerTurn]) // eslint-disable-line react-hooks/exhaustive-deps

  function commitMove(uci: string) {
    setWarning(null)
    setHintArrow(null)
    onUpdateGame({ ...game, movesUci: [...game.movesUci, uci] })
  }

  async function handlePlayerMove(move: { from: Square; to: Square; promotion?: PieceSymbol }) {
    if (!isPlayerTurn || thinking) return
    const uci = `${move.from}${move.to}${move.promotion ?? ''}`
    if (!blunderGuard) {
      commitMove(uci)
      return
    }

    const next = new Chess(fen)
    const played = next.move(move)
    if (!played) return
    if (next.isGameOver()) {
      commitMove(uci)
      return
    }

    setThinking(true)
    try {
      const [before, after] = await Promise.all([
        stockfish.analyze(fen, { depth: 8, movetime: 240 }),
        stockfish.analyze(next.fen(), { depth: 8, movetime: 240 }),
      ])
      setThinking(false)
      const lossCp = before.scoreCp + after.scoreCp
      if (before.bestMove !== uci && after.bestMove && lossCp >= 180 && before.scoreCp > -450) {
        const replyObj = new Chess(next.fen()).move(uciToMove(after.bestMove))
        setWarning({
          uci,
          san: played.san,
          replySan: replyObj?.san ?? after.bestMove,
          replyUci: after.bestMove,
          dropPawns: (lossCp / 100).toFixed(1),
        })
      } else {
        commitMove(uci)
      }
    } catch {
      setThinking(false)
      commitMove(uci)
    }
  }

  async function requestHint() {
    if (!isPlayerTurn || thinking) return
    setThinking(true)
    try {
      const res = await stockfish.analyze(fen, { depth: 9, movetime: 320 })
      if (res.bestMove) setHintArrow(res.bestMove)
    } finally {
      setThinking(false)
    }
  }

  function undoPair() {
    if (game.movesUci.length === 0 || thinking) return
    const trim = isPlayerTurn && game.movesUci.length >= 2 ? 2 : 1
    onUpdateGame({ ...game, movesUci: game.movesUci.slice(0, -trim) })
  }

  const statusText = isOver
    ? game.resigned
      ? 'You resigned.'
      : chess.isCheckmate()
        ? `Checkmate! ${chess.turn() === 'w' ? 'Black' : 'White'} wins.`
        : chess.isStalemate()
          ? 'Stalemate — draw.'
          : 'Draw.'
    : thinking
      ? 'Stockfish is thinking…'
      : isPlayerTurn
        ? chess.inCheck()
          ? 'Your turn — you are in check!'
          : 'Your turn'
        : 'Waiting for opponent…'

  return (
    <div className="card-stack">
      <div className={`status-banner${chess.isCheckmate() ? ' status-good' : chess.inCheck() || engineError ? ' status-warn' : ''}`}>
        {engineError ?? statusText}
        <span className="muted" style={{ float: 'right', fontSize: '0.8rem' }}>
          Lvl {game.level} ({levelInfo.approxElo})
        </span>
      </div>

      <ChessBoard
        fen={fen}
        orientation={game.playerSide}
        interactive={isPlayerTurn && !thinking && !warning}
        lastMove={lastMove}
        arrow={warning ? warning.replyUci : hintArrow}
        onMove={handlePlayerMove}
      />

      {warning && (
        <section className="card" style={{ borderColor: 'var(--danger)' }}>
          <span className="eyebrow" style={{ color: 'var(--danger)' }}>
            Blunder Guard · −{warning.dropPawns} pawns
          </span>
          <h3>{warning.san} allows {warning.replySan}</h3>
          <p className="muted">Want to take it back and look for a stronger move?</p>
          <div className="btn-row" style={{ marginTop: 12 }}>
            <button type="button" className="btn btn-primary" onClick={() => setWarning(null)}>
              Take back
            </button>
            <button type="button" className="btn" onClick={() => commitMove(warning.uci)}>
              Play anyway
            </button>
          </div>
        </section>
      )}

      {!isOver ? (
        <div className="btn-row">
          <button type="button" className="btn" disabled={!isPlayerTurn || thinking} onClick={requestHint}>
            Hint
          </button>
          <button type="button" className="btn" disabled={game.movesUci.length === 0 || thinking} onClick={undoPair}>
            Undo
          </button>
          <button
            type="button"
            className="btn"
            disabled={thinking}
            onClick={() => onUpdateGame({ ...game, resigned: true })}
          >
            Resign
          </button>
        </div>
      ) : (
        <div className="btn-row">
          <button type="button" className="btn btn-primary" onClick={() => onOpenReview(game.id)}>
            Review game
          </button>
          <button type="button" className="btn" onClick={() => onUpdateGame(null)}>
            New game
          </button>
        </div>
      )}

      <div className="moves-box">{formatMoves(sans)}</div>
    </div>
  )
}
