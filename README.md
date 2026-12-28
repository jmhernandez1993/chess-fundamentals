# Chess Fundamentals

Phone-first PWA for improving at chess (targeted at 800–1000 Elo), focused on overall strategy, daily puzzles, interactive lessons inspired by Capablanca's *Chess Fundamentals*, and practice games.

## Features (initial scaffold)

- **Today:** Streak, puzzle/lesson progress, and quick jump to daily work.
- **Lessons:** Chapter roadmap mirroring Capablanca's *Chess Fundamentals*, starting with an interactive **King & Rook Checkmate** walkthrough.
- **Puzzles:** Daily puzzle rotation with hints, scripted opponent replies, and practice selection.
- **Play:** Touch-friendly chessboard with legal moves, check/mate detection, promotion picker, undo, flip, and algebraic move history.

Progress is stored locally on your device (`localStorage`), with optional cloud sync (e.g., Supabase) planned if needed later.

## Stack

- Vite + React 19 + TypeScript + plain CSS
- `chess.js` for chess rules, FEN, and SAN move validation
- `vite-plugin-pwa` with `autoUpdate` and foreground refresh checks
- GitHub Pages deployment on push to `main` (`.github/workflows/deploy.yml`)

## Local development

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
npm run lint     # oxlint
npm run icons    # regenerate PWA icons in public/
```

## Credits

- Chess piece SVGs: [cburnett](https://commons.wikimedia.org/wiki/Category:SVG_chess_pieces) via `lichess-org/lila` (CC BY-SA 3.0).
- Curriculum inspiration: José Raúl Capablanca, *Chess Fundamentals* (1921, public domain).
