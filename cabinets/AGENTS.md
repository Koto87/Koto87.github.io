# Instructions for coding agents

This folder is a finished, working app: plain HTML and JavaScript, no build step and no framework. It is served by GitHub Pages at /cabinets/. Keep it that way unless the owner asks for something else.

## Rules
- Do not change anything outside this `cabinets` folder. The rest of the repository is the owner's portfolio.
- `engine.js` decides the size of real wood parts. After any change to it, run `node tools/test-engine.js`. Do not weaken a test to make it pass.
- After changing any file, run `python3 tools/stamp.py`, or devices keep the old offline copy. A new file must also be added to `FILES` in `sw.js`.
- Load nothing from other sites. The app must work offline.
- Saved jobs must keep opening. New fields need defaults in `fix()` in `app.js` or `upgrade()` in `engine.js`.
- Never commit saved jobs, keys or tokens. The repository is public.
- Escape names and other typed text with `esc()` before putting it in HTML.

## Where things are
- `engine.js`: materials, cabinets, drawers, U-shaped drawers around plumbing, pull-outs, desks, legs, worktops, sheet and board layouts, library
- `app.js`: screens, drawings, 3D view, PDF and CSV, backup and restore
- `standalone.js`: saving in the browser, and optional Gist sync

## How the owner builds
Table saw, not CNC. Face frame and frameless. Butt joints with Festool Dominos. 1/4 deep dadoes for bottoms, fixed shelves and dividers. 1/4 backs slid into a groove, or glued on and flush trimmed. Side-mount slides, 1/2 clearance per side. Uses a lot of melamine. All sizes in inches and fractions.

## Not done yet
- Gist sync was tested only against a stand-in, not the real GitHub service
- No inset doors, corner cabinets, undermount slides, crown or trim
- Top stretchers and backs are not notched for sinks or pipes
