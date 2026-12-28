# Chess Fundamentals

Phone-first chess strategy trainer PWA targeted at 800–1000 Elo, powered by **Stockfish 19 Lite WASM**, **1,600 verified Lichess CC0 puzzles**, and **interactive Capablanca lessons**.

## Features

- **Today:** Daily streak, adaptive puzzle rating, Daily 5 progress, continue lessons, and resume Stockfish match.
- **Lessons (Capablanca):** 14 interactive lessons spanning all 6 chapters of Part I of *Chess Fundamentals* plus Game 1 (Marshall vs. Capablanca, 1909). Every lesson includes modern plain-English 800–1000 coaching, a key habit, interactive move prompts, tappable side-lines, and a **"Practice this position vs. Stockfish"** button.
- **Puzzles:** 1,600 verified Lichess CC0 puzzles (ratings 554–1427, weighted toward strategy & endgames). Serves **Daily 5** matched to your adaptive rating (3 strategic/endgame + 2 tactical), progressive hints (piece highlight → theme idea arrow), plus **Unlimited Practice** with theme filters.
- **Play (Stockfish 19 offline):** Single-threaded Stockfish 19 Lite WASM running right in a Web Worker (no COOP/COEP headers required). 6 approachable levels (~800 up to Max Lite), White/Black/Random, **Blunder Guard** pre-move warning with opponent's punishing reply, Hint arrow, Undo, Resign, and game history.
- **Game Review:** Full Stockfish 19 move-by-move analysis with accuracy scores (Lichess win% formula), interactive SVG eval graph, verdict badges (`!`, `?!`, `?`, `??`), best-move arrow overlay, plain-English explanations, **Retry move** on mistakes, and Capablanca lesson recommendations.
- **Touch + Drag Board:** Smooth piece sliding animations, tap-to-move + drag-and-drop (measured from initial press point), check glow, legal move dots/capture rings, promotion picker, arrows, and verdict badges.

All progress and finished games are saved locally on your device (`localStorage`). Works offline once loaded.

## Local development

```sh
npm install
npm run dev      # http://localhost:5173
npm test         # validates every lesson, side-line, and all 1,600 puzzles
npm run lint     # oxlint
npm run build    # tsc -b + vite build (GitHub Pages PWA)
```

## Credits

- Chess engine: [Stockfish 19 Lite](https://stockfishchess.org/) single-threaded WASM (GPL-3.0).
- Puzzles: [Lichess open puzzle database](https://database.lichess.org/#puzzles) (CC0).
- Book source: José Raúl Capablanca, *Chess Fundamentals* (1921, public domain, Project Gutenberg #33870).
- Chess piece SVGs: [cburnett](https://commons.wikimedia.org/wiki/Category:SVG_chess_pieces) via `lichess-org/lila` (CC BY-SA 3.0).
