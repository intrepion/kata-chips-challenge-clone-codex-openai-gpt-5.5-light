# Circuit Fetch

## Play online

[Play Circuit Fetch](https://intrepion.github.io/kata-chips-challenge-clone-codex-openai-gpt-5.5-light/) — free, playable in your browser.

Circuit Fetch is a small, static, Canvas-based Chips Challenge-style puzzle game.

## Play

Open `index.html` directly in a browser, or serve the folder locally:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Then visit `http://127.0.0.1:4173`.

## Controls

- Arrow keys or WASD: move
- Hold a movement key: repeat movement
- On-screen direction buttons: touch or mouse movement
- Reset: restart the current level
- Reset progress: lock the level pack back to level 1

## Verification

The game is dependency-free. Use these checks before shipping changes:

```sh
node --check game.js
npm test
git diff --check
```

## Arcade metadata

See [docs/arcade-metadata.md](docs/arcade-metadata.md) for the game-owned manifest and screenshot provenance.

## TypeScript source

Run npm ci, npm run typecheck, and npm run build before committing game.ts and its emitted game.js. The static Pages entry uses game.js directly.
