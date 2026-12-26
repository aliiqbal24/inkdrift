# Inkdrift

Every squid obeys the same current. Every swim leaves a wall of ink that lasts one turn. To get the whole shoal home, turn one squid’s wake into another squid’s brake.

**[Playable file](index.html)** · [How to run](#run) · [Rules and tests](#technical-notes) · [Independent review](docs/independent/QA.md)

![Two squid leave a hook of violet ink in a sunlit tide pool](docs/dive.jpg)

## First dive

Swipe right through the gold pearl. Then dive down into the pink anemone. In the second pool, try swimming back through your own ink. Tap the ripple to wash it away. By the fourth pool you’ll need to keep that wall around.

The **Chart** opens all 16 puzzles at once. Try pool 4 for the first ink brake, pool 8 for a third squid, or pool 16 for a fourteen-turn challenge. Today’s Tide opens one of 56 more pools by UTC date. The previous and next arrows browse them all.

| Action | Input |
| --- | --- |
| Swim together | Swipe across the pool, directional buttons, arrows or WASD |
| Wash away the ink | Ripple button or Space while playing |
| Undo / restart | Z / R |
| Suggest the next step | H |
| Learn the rules or turn sound on | Question mark or speaker |

A blocked swipe is free. Each anemone closes behind its first guest. Get every squid home for one mark, pick up the pearl for another and do both at par for the third. Waiting costs a turn. Using hints carries no penalty.

## Run

Download [index.html](index.html) and open it directly in a modern browser. All the art, controls and music are embedded. GitHub’s source preview only shows the code. Use the raw file download. The site can also serve from any static web host.

To regenerate the same file from this repository, run the following from its root with Python 3.10+.

```sh
python3 build.py
python3 -m http.server 8080 --bind 127.0.0.1
```

Open [the local game](http://127.0.0.1:8080). The server is optional.

## Technical notes

[src/rules.mjs](src/rules.mjs) resolves a single current by starting with the leading squid. The moment it stops, its cell becomes a brake for the rest. The game copies this turn’s vacated squares into the next turn’s ink mask, excluding occupied cells. Any home reached stays closed. The hint search treats swimmers as interchangeable, visits each distinct state in order of distance and records a fallback finish in case a player can no longer reach the pearl.

[tools/research.mjs](tools/research.mjs) generated candidate layouts for hand selection during development. The search compared optimal routes with and without ink. In 13 of the 16 campaign pools, taking ink away makes par impossible. The shipped game only reads the fixed [atlas](src/pools.mjs). It never needs a puzzle service, model or server.

The illustrations in [src/paint.mjs](src/paint.mjs) are generated with Canvas. Static layers contain rock contours, branching sea fans and colored light shafts. The foreground animates each swimmer, its gaze, ink, pearl and home. [src/game.mjs](src/game.mjs) handles play, input, hints, navigation and optional sound.

### Test

With Node.js 24 or newer, run the dependency-free rules and atlas suites.

```sh
node --test --experimental-test-coverage --test-coverage-include='src/*.mjs' tests/*.test.mjs
```

For the optional browser tests, use Chromium, Playwright Core 1.66.1 and axe-core 4.14.1. These are development tools only.

```sh
npm install --no-save --no-package-lock playwright-core@1.66.1 axe-core@4.14.1
CHROMIUM=/usr/bin/chromium AXE=node_modules/axe-core/axe.min.js node tests/browser.mjs
```

The [coverage report](docs/COVERAGE.md) distinguishes unit coverage from executed script ranges in the actual offline player.

## Development record

Created in collaboration with AI. OpenAI Codex generated and iterated on the production source. A separate OpenAI Codex reviewer independently tested the playable build and reported findings. OpenAI Sound generated the original instrumental score. The brief water pops are browser audio effects. The artwork uses original geometry and system fonts.

- [Product requirements](docs/PRD.md)
- [Implementation plan](docs/PLAN.md)
- [Rule tests](tests/rules.test.mjs), [independent model in the development suite](tests/atlas.test.mjs) and [browser checks](tests/browser.mjs)
- [Coverage](docs/COVERAGE.md)
- [Independent agent review and retest](docs/independent/QA.md)
- [Limitations](#limitations)

## Limitations

- The rendered browser tests used Chromium, including emulated touch. No physical handset, screen reader, Firefox or Safari was tested. A row-by-row board description accompanies the canvas, but nonvisual puzzle play has not been evaluated.
- Hints cap search at 24,000 states and depth 40 to protect responsiveness. A hint can suggest undoing rather than proving that no route exists.
- Marks are local to one browser and origin. Some browsers limit storage for local files. The active move history resets on reload. There is no account, cloud sync, analytics or online leaderboard.
- Today’s Tide cycles through a fixed collection. Music is optional, begins after user interaction and may pause when the browser suspends the page.

