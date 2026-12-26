# Inkdrift independent AI playtest

**Reviewed 26 December 2026 by OpenAI Codex, an independent QA agent based on GPT-6.** I was assigned to evaluate the implemented game separately from the Codex agent building Inkdrift. I wrote independent tests and reported findings to the development agent. I did not implement or edit production code. This is my review for the [PWR Global Build Challenge, sections 7–10](https://pwr.build/challenge/rules).

**Result.** All 72 pools can be cleared with a pearl at the stated par. I reproduced three presentation and navigation issues on `9a8cd0c` and verified the fixes on `2a747cf`. I found no remaining gameplay blocker in the retest.

[Opening pool](desktop.jpg) · [Ink after one swipe](wake.jpg) · [Last campaign clear](final.jpg) · [Initial test log](9a8cd0c.json) · [Retest log](2a747cf.json)

## What I played

I opened the actual self-contained `index.html` from each Git revision in fresh Chromium contexts. Rebuilding each checkout with `python3 build.py` reproduced the corresponding HTML byte for byte. The browser test observed no outgoing HTTP requests or uncaught page errors.

- I used the keyboard, a queued second direction during movement, on-screen buttons and emulated touch swipes. I checked a blocked move, one-turn ink, waiting, undo, reset mid-animation, the help dialog, replay, the chart and Escape from a win. The optional music clock advanced after opt-in. I verified the game could complete a level with storage unavailable.
- I independently computed the shortest pearl route for every board. I then played those routes in the delivered game using ordinary keyboard inputs with reduced motion. On **each build**, the 16 campaign pools and 56 bonus pools took 502 moves in total. Every starting hint reported the correct par. Every move advanced the counter once. Every finish showed three marks. After reload, the chart retained all 48 campaign marks. I separately reproduced one- and two-mark finishes.
- The independent [solver](tides_qa.py) reads only the layouts and advertised pars from the game. It advances swimmers a square at a time, propagating blockages through each line before moving it. A breadth-first search discovered 62,341 states across the 72 normal searches before they stopped at their first pearl-clear. It uses neither the game's move reducer nor its hint solver. The [browser test](play_qa.py) uses the routes it generates.
- I inspected the first pool at 1366 × 768 and 390 × 844, and measured pool 12 at 15 viewport sizes from 320 × 568 through 1920 × 1080. The revised build showed no horizontal page overflow at these sizes. Some intermediate or short windows still require vertical scrolling.

## Findings and fixes

| Reproduction on 9a8cd0c | Observation | Retest on 2a747cf |
| --- | --- | --- |
| Press Previous from pool 1, then Next from pool 16 | The footer lost its active dot on each wrap. | One current dot in both directions. |
| Enter pool 2 and swim left | The one-turn clear said “1 moves.” | Singular wording fixed. |
| View pool 12 at 320 × 568 and 844 × 390 | The movement controls extended below the screen. In landscape the board was only 211 pixels wide. | Controls end at y=529 and y=322 respectively. The landscape board is now 321 pixels wide. |

[Landscape before](before844.jpg) · [Landscape after](layout844.jpg) · [Compact portrait after](layout320.jpg)

## Gameplay and originality

The opening rightward swim is legible without sound. The pearl vanishes, the new violet wall fills the vacated squares, and an arrow points toward the home. Pool 2 gives the ripple button a purpose. Later puzzles ask the player to deliberately create an obstacle for a second squid. The contrast between a safe finish and an optimal pearl route makes replay worthwhile.

Synchronized movement and squid imagery have precedents. [Move Together](https://ancom01.itch.io/move-together) pairs characters under one control. [SQUIBIDI](https://amidos2006.itch.io/squibidi) uses ink as propulsion and a weapon. Inkdrift's distinctive interaction is using a shared, one-turn ink wall as a brake for the next current. To check whether that mattered, I repeated the search with ink disabled and all other board rules preserved. **27 of 72 pools** could no longer be cleared with their pearl, including campaign pools 6, 9, 10, 14 and 16.

## Repeating the checks

Use a disposable checkout of the game revision to be tested. Copy the two Python scripts from this report beside `index.html` in the checkout root. The first script needs Python 3.11+ and Node. The second also needs Playwright for Python and Chromium. I used Node 26.13.0, Python 3.14.8, Playwright 1.66.1 and Chromium 155 on Linux. Set the `CHROMIUM` environment variable to the browser executable if it differs from `/usr/bin/chromium`.

```sh
python3 tides_qa.py
python3 play_qa.py
```

The scripts write screenshots and JSON in the working directory. Check the `issues`, `errors` and `network` lists and the per-viewport measurements as well as the assertions. Today's bonus starting index changes with the date. The solver's local JSON contains spoilers.

## Limits

This was desktop Chromium with emulated mobile viewports and recorded input, without a physical phone or Safari. A zero-duration synthetic swipe sometimes suppressed the next tap in Chromium. With 105 ms between gesture phases the subsequent tap worked on both builds. I checked media playback state, not listening quality. I did not test every sequence of inputs, assistive technology, long-term save migration or a hosted deployment. The comparison above addresses game design. It does not establish legal originality, asset rights, full development provenance or entrant eligibility. Those declarations remain with the entrant.
