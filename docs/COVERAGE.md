# Inkdrift · Coverage report

Run date 26 December 2026. Playable build revision `2a747cf`. No network resources or hosted backend are involved. The two measures below have different denominators.

## Node test runner

```sh
node --test --experimental-test-coverage --test-coverage-include='src/*.mjs' tests/*.test.mjs
```

Node.js 26.13.0 ran 80 tests. All passed. The browser-only files are not imported by the Node unit suite. V8 reports the following for the modules it loaded.

| File | Line | Branch | Function |
| --- | ---: | ---: | ---: |
| src/rules.mjs | 100% | 100% | 100% |
| src/pools.mjs | 100% | 100% | 100% |

The unit suite covers collisions, waiting, malformed layouts, pearl pickup in transit, dock closure, unsolvable positions, search limits and equivalent state signatures. The atlas suite checks 16 campaign and 56 bonus pools with a second model using simultaneous one-square steps and sets of coordinates. That model recomputes every par via breadth-first search and checks all five directions at each state on the production solution route. On 13 of the campaign boards, removing ink makes par unattainable.

## Chromium integration

```sh
CHROMIUM=/usr/bin/chromium AXE=node_modules/axe-core/axe.min.js node tests/browser.mjs
```

Chromium 155.0.8059.84, Playwright Core 1.66.1 and axe-core 4.14.1. The integration suite loaded the offline HTML and recorded **32,294 of 34,496 UTF-16 code units executed (93.62%)** across the embedded production JavaScript, including the scene and controls. It uses V8 script ranges, applying broad ranges first, then nested overrides, then combining the resulting masks across pages. This is a range-based estimate, not line or branch coverage. It excludes styles, markup and the compressed soundtrack.

- Finished all 72 boards through their direction buttons at par and checked saved marks after reload.
- Checked arrow keys, WASD, wait, a blocked move, undo, a queued move, reset, chart wrap, hints and score playback.
- Exercised touch swipes and taps with emulated touch input. Checked the horizontal extent at a 320 px viewport.
- No unexpected HTTP requests or runtime exceptions were observed. Five automated axe checks returned no violations across desktop, phone and three open dialogs.

No physical phone, screen reader or non-Chromium browser was used in these checks. Automatic checks cannot judge the legibility of every moving element or the quality of the gameplay.
