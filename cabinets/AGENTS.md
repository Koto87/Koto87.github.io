# Instructions for coding agents

This folder is a finished, working app: plain HTML and JavaScript, no build step and no framework. It is served by GitHub Pages at /cabinets/. Keep it that way unless the owner asks for something else.

## Rules
- Do not change anything outside this `cabinets` folder. The rest of the repository is the owner's portfolio.
- `engine.js` and `tables.js` decide the size of real wood parts. After any change to either, run `node tools/test-engine.js` and `node tools/test-tables.js`. Do not weaken a test to make it pass.
- After changing any file, run `python3 tools/stamp.py`, or devices keep the old offline copy. A new file must also be added to `FILES` in `sw.js`.
- Load nothing from other sites. The app must work offline.
- Saved jobs must keep opening. New fields need defaults in `fix()` in `app.js` or `upgrade()` in `engine.js`.
- Never commit saved jobs, keys or tokens. The repository is public.
- Every size is stored in inches. Show sizes with `fmt()`, fill input boxes with `val()`, read them with `parse()`, and never write a size straight into text, so the in/mm switch keeps working. Layout and shop units are remembered separately in `cabunits` on each device.
- Escape names and other typed text with `esc()` before putting it in HTML.

## Where things are
- `engine.js`: materials, cabinets, drawers, U-shaped drawers around plumbing, pull-outs, inset fronts (`fit: 'inset'`), corners (`corner: 'blind'` or `'ell'`, with `side`), desks and tables (`oh` is how far the top runs past the front, `ohEnd` past each end), legs, worktops, sheet and board layouts, the first library entries
- `tables.js`: solid wood tables and benches. A table is a `desk` record with `tbl` set to a base from `BASES`, plus `shape`, `wood`, `paint` and the sizes `spec()` fills in. `buildTable()` returns the parts, warnings, seats and knee room. Part shapes that are not boxes carry `.s` (`loft`, `x`, `z` or `lathe`), which the 3D view and `flat()` both draw from. Older saved tables have no `tbl` and still use `buildDesk` in `engine.js`, so keep it.
- Tables stand in one group at the end of `job.walls`, marked `free: true`. It is made when the first table is added and removed when it is empty. New walls go before it.
- `prices.js`: store prices, where each came from and the date. To refresh, look them up again (never guess), change `paid` and `date`, and add the replaced price to `was`. Name only the retailer, never the owner's town or ZIP.
- `shopping.js`: the shopping list, by store and in whole packs, from the cut list. Pack sizes and prices come from `prices.js`. Ticks are saved in `job.got`.
- `library.js`: most of the library (`LIB`), whole walls (`SETS`) and, in `SHELF`, the room and section every build belongs in and the order they show. Add a new build's name to `SHELF` or the tests fail. The first place a name is listed is its home; it can be listed in other rooms too. The tests build every entry in every style and fail on any warning, and check that each whole wall fills its walls. `tip` stays with a placed cabinet and prints on its build sheet.
- `app.js`: screens, drawings, 3D view, PDF and CSV, backup and restore
- `standalone.js`: saving in the browser, and optional Gist sync

## How the owner builds
Table saw, not CNC. Face frame and frameless. Butt joints with Festool Dominos. 1/4 deep dadoes for bottoms, fixed shelves and dividers. 1/4 backs slid into a groove, or glued on and flush trimmed. Side-mount slides, 1/2 clearance per side. Uses a lot of melamine. Lays out in feet and inches, and likes millimeters for cabinet sizes and cutting.

## Not done yet
- Gist sync was tested only against a stand-in, not the real GitHub service
- No undermount slides, crown or trim
- A back too big for one sheet is cut as pieces with seams on dividers (`seams()` in `engine.js`, `units.seam`). Other oversized parts are only priced as pieces, not split in the cut list
- Corner cabinets are blind or L-shaped only. No diagonal corners, and no drawers in a corner
- Mixer lifts are a reminder only, not counted
- Top stretchers and backs are not notched for sinks or pipes
