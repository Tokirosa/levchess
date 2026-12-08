# Ascension Chess

A local two-player chess variant where captures make the capturing piece stronger. This is an experimental, dependency-free prototype; its balance has not been playtested.

## Run locally

Open `index.html` in a modern web browser, or run `python -m http.server 8000` in this directory and visit `http://localhost:8000`.

## Publish on GitHub Pages

1. Create a public repository called `ascension-chess` at https://github.com/new.
2. Upload the contents of this directory (not the ZIP or outer directory) to the repository root on `main`. Commit the files.
3. In **Settings → Pages**, choose **Deploy from a branch**, then `main` and `/(root)`. Save.
4. After deployment succeeds, open the URL shown in Pages settings, usually `https://YOUR-USERNAME.github.io/ascension-chess/`.

Official guide: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Rules

- Standard starting position and alternate turns; checkmate wins.
- A capture awards one level, to a maximum of 3. The king remains Level 1.
- All previous abilities carry forward. The upgrades take effect immediately, including for check detection.
- Pawns: L2 double advance from any rank if clear; L3 can also capture one square straight ahead.
- Knights: L2 add one orthogonal step; L3 add a (3,1) jump.
- Bishops: L2 add one orthogonal step; L3 extend that to two clear squares.
- Rooks: L2 add one diagonal step; L3 extend that to two clear squares.
- Queens: L2 add a two-square orthogonal jump; L3 add a two-square diagonal jump.
- Promotion to queen, rook, bishop or knight resets level to 1, even on a capture.
- En passant is allowed only after a double advance from the pawn's home rank. Castling retains the rook's level and obeys all attack restrictions.
- Stalemate, bare kings, fivefold repetition and the 75-move rule end the game; threefold repetition and the 50-move rule allow a draw claim. Repetition includes piece levels. Other dead-position cases are not automatically detected.

## Files

| File | Purpose |
|---|---|
| `index.html` | Board and interface structure |
| `style.css` | Visual styling and mobile layout |
| `engine.js` | Game state, movement rules, levels, legal moves and end conditions |
| `game.js` | Browser interactions, move history, level badges and undo |
| `test.js` | Automated rules tests |

Change `patterns()` in `engine.js` to adjust the upgrades for non-pawns. Pawn rules live in `destinations()`. Level gain is handled in `apply()`. Update the `info` descriptions in `game.js` to match any rule changes.

## Tests

With Node.js installed, run `node test.js` from this directory. No dependencies needed.

## Prototype limits

Two players share one browser/device. No AI, network multiplayer, accounts, persistence or complete variant-specific dead-position detection. Move history is coordinate-based, not standard SAN/PGN. The mechanics need real-world playtesting before they can be considered balanced.
