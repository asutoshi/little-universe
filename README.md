# A Little Universe ✦

An interactive, cinematic birthday website for Laiba. Private development repository; birthday reveal **21 March 2027 at 12:00 AM India Standard Time**.

## Features
- Animated countdown that switches to the welcome screen on her birthday (IST).
- Six personalized constellation memory stars: Labdi Days, confession by text (25 Oct 2024), birthday walk after school (11 Nov 2024), late-night study VC (Feb 2025), LibiChibi personality and an English-only wish about attending the same college.
- Heart Catcher and Memory Match mini-games.
- Animated letter, interactive wish garden, hidden 18-star finale.
- Six original cozy ambient soundtracks (not Minecraft audio).
- Works on phones and desktop browsers; no build step or paid hosting required.

## Preview locally

Open `index.html` or run `python -m http.server 8000` in this folder and visit `http://localhost:8000/`. The default screen before 21 March 2027 is the countdown. **Creator preview:** visit `http://localhost:8000/?preview=1` to test all worlds. Don't send Laiba the preview link.

Music starts only after a user gesture, due to browser autoplay restrictions.

## Where to personalize

Edit `content.js`: `memories`, `letter`, `wishes`, and `finaleMessage`. Optional photographs can go in `assets/photos/`, referenced by each memory's `photo` field. Only add photos you are comfortable sharing publicly when the site is published.

## GitHub/Codex workflow

Keep this repository private while developing. Connect the repository to Codex Cloud and have it make changes for review. See `AGENTS.md` for creative and technical constraints. `tools/smoke_test.py` contains browser regression checks; it may require installation of Playwright and Chromium.

**Before publishing:** GitHub Pages on GitHub Free generally requires making the repository **public**. A public GitHub Pages website exposes the client-side assets and content even before the countdown expires. `?preview=1` also bypasses the visual gate. We are using the countdown for the reveal experience, not for secure protection. Keep sensitive materials out of the public site.

Do not activate GitHub Pages or change repository visibility until you're ready for the link to be accessible. For now, develop privately.

## Launch checklist
- [ ] Review wishes/finale.
- [ ] Add approved photos and captions if wanted.
- [ ] Test on a physical phone and laptop with sound on/off.
- [ ] Check the countdown and the 21 March 2027 00:00 IST unlock.
- [ ] Decide when to make the code public for free Pages hosting.
- [ ] Test the final published link before sending it to Laiba.

## The One Photograph (pending image upload)

The hidden Polaroid in **The Last Star** becomes available only after the eighteen-star finale completes. The exact caption is set in `content.js`.

**Before merging the photo feature**, upload the *approved naturally enhanced original* as `assets/photos/our-one-photograph.jpg` to the `feature/one-photograph` branch. Do not upload the earlier AI-recreated picture. The test suite intentionally fails if this approved JPG is absent.

The repository is private now, but a future public GitHub Pages deployment will expose the JPG to visitors who know its URL. Only publish when the owner is comfortable with that.
