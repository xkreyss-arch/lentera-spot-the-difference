# LENTERA — spot the difference

![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)
![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/xkreyss-arch/lentera-spot-the-difference/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/xkreyss-arch/lentera-spot-the-difference/reward.svg)

An entry for the [make.fun spot-the-difference bounty](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

Hunt 64 fair differences across 8 hand-drawn scenes — a night market, a
greenhouse, a harbor, a clock square, a bakery, a workshop, a camp and a
reef. Every scene is drawn twice, side by side, from the same code; the
right panel quietly changes eight details. Click a difference to mark it,
use the magnifier to inspect a detail up close, spend a hint when you are
stuck, keep a streak alive for bonus points, and beat the ticking clock
before it runs out. Wrong clicks cost time, so look before you tap.

## Play

Serve the `game/` folder with any static HTTP server and open
`game/index.html` in desktop Chrome. The game is plain HTML, CSS and
JavaScript with no build step and no network requests: every scene is
drawn on canvas at runtime.

## Layout

- `game/` — the playable game (static files)
- `screenshots/` — four screenshots of the game, cover first
- `main.ts` — builds the entry dossier into `$MAKEFUN_OUTPUT_DIR`
- `vendor/makefun-game.ts` — the make.fun dossier helper
- `tools/capture-and-test.mjs` — screenshot capture and self-test tooling

## License

MIT — see `LICENSE`.
