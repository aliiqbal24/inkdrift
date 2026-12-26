# Development plan

1. Isolate the deterministic rules in a dependency-free module. Model reefs, moving squid, ink, occupied anemones and a pearl. Test movement ordering, closures and ink decay before painting pixels.
2. Build a small search tool. Explore valid move sequences by breadth first search, discard duplicates, and save layouts with varied solutions. Favor boards that reward using ink. Keep generation reproducible and expensive search out of the animation loop.
3. Paint a layered, responsive Canvas scene. Prepaint stationary rock and sand, animate light and tentacles, and give moving squid a time-ordered route, arrival and wake. Keep the controls and outcome text in the DOM.
4. Join rules and rendering with touch, mouse and keyboard, stored progress, undo, hints, a chapter map, optional original audio and a compact offline distribution.
5. Record automated checks and coverage. Hand a feature-complete build to an independent AI review agent. Preserve review findings, respond to issues in follow-up commits and document remaining constraints.

The development agent is OpenAI Codex. All production code changes are performed by the development agent. Human play and direction are welcome. Keep the original development history, including work prompted by feedback. A separate reviewer will evaluate the implementation.
