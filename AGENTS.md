# Codex project guidance — A Little Universe

This repository contains a static birthday gift website for Laiba. The target reveal is **2027-03-21 00:00 Asia/Kolkata**.

## Non-negotiable requirements
- Keep the site deployable as **static files on GitHub Pages**; no paid hosting, required API keys, or backend.
- Preserve the cinematic night-sky aesthetic, gentle original ambient tracks, responsive desktop/mobile layout and accessible controls.
- Keep the countdown, entrance, six constellation memory stars, two mini-games, letter, garden and hidden 18-star finale functional.
- Preserve the original personal details in `content.js`. Never invent dialogue, exact screenshots, dates, college enrollment outcomes, or personal experiences.
- **The sixth memory, `The Next Chapter`, must remain entirely in English.** It describes a hope of attending the same college, not a certainty.
- The letter is explicitly a SAMPLE and must not be presented as finished personal writing. Ask the creator before replacing it.
- Do not add Minecraft or other copyrighted music. The six tracks in `assets/audio/` are original.
- Do not commit private photographs without the creator's approval. All files become public if the repository is made public for free GitHub Pages.
- Do not enable public Pages hosting or change repo visibility without explicit instruction.
- The `?preview=1` URL parameter is intended for the creator to test before the birthday. It is **not secure access control**; avoid claiming otherwise.

## Files
- `content.js`: names, memories, letter, wishes and finale copy; edit carefully.
- `app.js`: interaction logic, countdown, sound and games.
- `index.html`, `styles.css`: layout and styling.
- `assets/audio/*.mp3`: original synthesized audio loops.
- `tools/smoke_test.py`: Playwright-based desktop/mobile interaction test; may require local Chromium and Python Playwright setup.

## Testing
1. Serve `index.html` from repo root (e.g., `python -m http.server 8000`).
2. Check the countdown at `/` and preview at `/?preview=1`.
3. Check each star, both games, audio toggle, letter, garden, the finale after all four worlds are explored, and mobile overflow.
4. Simulate the fixed IST unlock at 2027-03-21 00:00 to verify the automatic transition.

Create focused, reviewable changes. Don't replace the whole project with a generic template.
