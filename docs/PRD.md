# Inkdrift · Product requirements

**Promise.** A family of little squid writes temporary walls as it swims. Draw a brake for another squid, then escape the ink you left behind. Play a complete miniature puzzle in under a minute.

### Interaction contract

- Start directly in a tide pool. Allow arrows, WASD, a one-finger swipe anywhere on the pool and visible directional controls. Always support undo and restart. No timer, sign-in, network access, ads or purchases.
- One current moves every active squid in the same cardinal direction as far as possible. A squid entering an open anemone settles there, closing that home. Reefs, closed homes and ink stop a squid. Resolve the leading squid first to keep lines together.
- Every vacated square glows with dark ink for exactly one following successful current. A bump that moves nothing costs nothing. A deliberate wait washes all ink away and costs a turn. The ink never covers a resting squid.
- Settle the entire group to clear the pool. Swimming through an optional golden pearl earns a second mark. A route that collects the pearl within its minimum turn count earns the third. Permit a retry after a clear.
- Reveal the next action on a shortest pearl route when asked. If the player has already made the pearl impossible, help them finish or suggest undoing. A dead end should never require reloading the page.

### Feel

A glass-bottom view of an illustrated sea with floating particles, swaying reeds, coral-headed squid and soft anemone homes. The trajectories, spent ink and impact timings must be readable without sound. Use shape as well as color for every object. Design for a 390 px portrait phone and a 1366 × 768 desktop. Honor reduced motion. No mandatory music.

### Content

A short introductory run leads to two and three squid in four visually distinct reefs. The suggested launch scope is sixteen campaign pools and a repeatable series of additional dives generated from tested layouts. An unlocked navigation chart lets visitors try advanced puzzles immediately. Persist accomplishments locally where storage is available.

### Acceptance

Each official layout is solvable with its pearl. An exhaustive shortest-route check must support each par. Test the core state reducer independently, then verify the real rendered build on phone and desktop viewports. An independent AI reviewer should play the completed build, document findings, and distinguish fixed defects from unresolved limitations.
