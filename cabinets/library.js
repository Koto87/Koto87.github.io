// Ready-made builds. Every size here is a starting point the owner can change after placing it.
// tip: a reminder that stays with the cabinet and prints on its build sheet. Never write a size into a note, a tip or a name.
(function (Cab) {
const { dr, fa, dn, op, pull, one, bay, P2, desk } = Cab.mk, LIB = Cab.LIB;
const TIP = {
  hooks: 'Screw the coat hooks into solid wood, not just the thin back.',
  oven: 'Set the opening from your oven’s spec sheet, and check the support and wiring it needs.', micro: 'Check the opening against your microwave’s spec sheet.', cook: 'Check your cooktop’s spec sheet for how far it hangs down before you build the top row.',
  trash: 'Measure your bins first, then set the width to suit.', roll: 'Use locking casters rated for the full load. They add their own height, so lower the cabinet to suit.', load: 'Lay out the shelves for the heaviest thing you plan to store, and keep the weight low.',
  table: 'Round over the edges and corners, and use a finish made for tabletops that get wet.', top: 'Use a food-safe oil on the top, and oil it again when it looks dry.',
  file: 'Try one of your folders against the drawer sizes before you cut.', seat: 'This top is a seat. Screw it down well and add a cushion if you like.', hood: 'Check the clearance your range and hood call for.', light: 'Plan any lights and wiring before you glue the back on.'
};
// add(category, type, default height, default depth) gives a short function for each group
const group = (cat, type, H0, D0) => (name, W, bays, o = {}) => LIB.push({ cat, name, type, W, H: H0, D: D0, bays, note: '', ...o });
const cols = (n, ...rows) => Array.from({ length: n }, () => bay(0, ...rows.map(r => ({ ...r })))), D3 = [dr(6), dr(), dr()], file = h => ({ ...dr(h), file: 1 }), rod = r => ({ ...r, rod: 1 });

// ---------- kitchen ----------
const base = group('Base', 'base', 34.5, 24);
base('Single full door', 15, one(dn(1, 0, 1)));
base('Two drawers over a door', 18, one(dr(6), dr(6), dn(1)));
base('Two drawers over doors', 30, one(dr(6), dr(6), dn(2)));
base('Three doors, three drawers', 54, cols(3, dr(6), dn(1, 0, 1)));
base('Doors both sides of drawers', 60, [bay(0, dr(6), dn(1, 0, 1)), bay(24, ...D3), bay(0, dr(6), dn(1, 0, 1))]);
base('Drawer over open shelves', 24, one(dr(6), op(0, 1)));
base('Open shelves beside doors', 42, [bay(12, op(0, 2)), bay(0, dr(6), dn(2, 0, 1))]);
base('Cookbook end shelves', 12, one(op(0, 2)), { D: 12 });
base('Tray and baking sheet slots', 18, cols(2, op()), { note: 'Tall slots for trays, boards and pans.' });
base('Tray slots behind a door', 12, one(dn(1)));
base('Drawer over tray slots', 18, one(dr(6), dn(1)));
base('Trash pull-out', 18, one(pull(0)), { tip: TIP.trash });
base('Trash pull-out under a drawer', 18, one(dr(6), pull(0)), { tip: TIP.trash });
base('Two-bin recycling center', 36, cols(2, pull(0)), { tip: TIP.trash });
base('Pull-out beside doors', 42, [bay(9, pull(2)), bay(0, dr(6), dn(2, 0, 1))]);
base('Pull-outs both sides of the range', 12, one(dr(6), pull(1)), { note: 'Make two, one for each side.' });
base('Pull-out pantry shelves', 18, one(pull(2)));
base('Mixer base', 24, one(dn(1, 0, 1)), { tip: 'Add a mixer lift if you want one, and use its spec sheet to set the inside width.' });
base('Cooktop over drawers', 36, one(fa(6), dr(), dr()), { tip: TIP.cook });
base('Cooktop over doors', 36, one(fa(6), dn(2, 0, 1)), { tip: TIP.cook });
base('Microwave over two drawers', 30, one(op(17), dr(5), dr()), { tip: TIP.micro, H: 36 });
base('Wine cubbies', 24, cols(3, op(0, 3)));
base('Wine cubbies over doors', 30, [bay(0, op(14, 1), dn(1)), bay(0, op(14, 1), dn(1))]);
base('Shallow base, two doors', 30, one(dn(2, 0, 1, 1)), { D: 12, note: 'For a walkway or the back of an island.' });
base('Shallow base, drawers', 30, one(...D3), { D: 16 });
base('Bread and snack drawers', 24, one(dr(8), dr(8), dr()));
base('Baking center', 48, [bay(18, dn(1, 0, 0)), bay(0, dr(5), dr(8), dr())], { note: 'Tall space for a mixer beside flour and pan drawers.' });
const draw = group('Drawers', 'base', 34.5, 24);
draw('Five drawers', 18, one(dr(5), dr(5), dr(), dr(), dr()));
draw('Four drawers, wide', 30, one(dr(6), dr(), dr(), dr()));
draw('Three drawers, extra wide', 42, one(...D3));
draw('Narrow drawer stack', 12, one(dr(6), dr(), dr(), dr()));
draw('Two shallow, two deep', 30, one(dr(5), dr(5), dr(), dr()));
draw('Utensils over pots', 36, [bay(0, dr(6), dr(), dr()), bay(0, dr(6), dr(6), dr())]);
draw('Triple drawer stack', 54, cols(3, ...D3));
draw('Drawers around an open space', 42, [bay(0, ...D3), bay(0, dr(6), op(0, 1))]);
const sink = group('Sink', 'base', 34.5, 24);
sink('Small sink base', 24, one(fa(6), dn(1)));
sink('Extra-wide sink base', 42, one(fa(6), dn(2)));
sink('Sink with drawers both sides', 72, [bay(15, ...D3), bay(0, fa(6), dn(2)), bay(15, ...D3)]);
sink('Sink with trash pull-out', 54, [bay(0, fa(6), dn(2)), bay(15, dr(6), pull(0))], { tip: TIP.trash });
sink('Sink with side door', 48, [bay(0, fa(6), dn(2)), bay(12, dr(6), dn(1, 0, 1))]);
sink('Apron sink base', 36, one(dn(2)), { H: 25, note: 'Shorter, so the sink sits on top of it.', tip: 'Set the height from your own sink so its rim lands at worktop level, and add solid cleats under it. A full sink is heavy.' });
sink('Bar sink base', 21, one(fa(6), dn(1)), { D: 21 });
const isl = group('Island', 'base', 34.5, 24);
isl('Island, drawers and doors', 60, [bay(0, dr(6), dn(2, 0, 1)), bay(24, ...D3)]);
isl('Island, all drawers', 72, cols(3, ...D3));
isl('Island, shelves on one end', 60, [bay(12, op(0, 2)), bay(0, dr(6), dn(2, 0, 1)), bay(15, ...D3)]);
isl('Island, trash and drawers', 48, [bay(15, dr(6), pull(0)), bay(0, ...D3)], { tip: TIP.trash });
isl('Island, microwave and drawers', 54, [bay(27, op(17), dr()), bay(0, ...D3)], { tip: TIP.micro });
isl('Island sink and drawers', 66, [bay(0, fa(6), dn(2)), bay(24, ...D3)]);
isl('Island cooktop', 60, [bay(0, fa(6), dr(), dr()), bay(18, ...D3)], { tip: TIP.cook });
isl('Island back shelves', 48, cols(2, op(0, 1, 1)), { D: 12, note: 'Goes back to back with a deeper island cabinet.' });
isl('Island back cabinets', 60, cols(2, dn(2, 0, 1)), { D: 12, note: 'Goes back to back with a deeper island cabinet.' });
isl('Rolling island', 42, [bay(0, dr(6), dn(1, 0, 1)), bay(0, dr(6), op(0, 1))], { toeH: 0, H: 30, casters: 4, tip: TIP.roll });
const wall = group('Wall', 'upper', 30, 12);
wall('Single door, taller', 15, one(dn(1, 0, 1, 2)), { H: 42 });
wall('Two doors, medium height', 30, one(dn(2, 0, 0, 2)), { H: 36 });
wall('Three doors', 45, [bay(13.5, dn(1, 0, 0, 2)), bay(0, dn(2, 0, 0, 2))]);
wall('Four doors', 60, cols(2, dn(2, 0, 0, 2)));
wall('Doors with open middle', 60, [bay(0, dn(1, 0, 0, 2)), bay(0, op(0, 2)), bay(0, dn(1, 0, 0, 2))]);
wall('Open end shelves', 9, one(op(0, 2)));
wall('Microwave shelf under doors', 30, one(dn(2), op(17)), { H: 36, D: 16, tip: TIP.micro });
wall('Doors over spice drawers', 30, one(dn(2, 0, 0, 1), dr(6)), { H: 36, D: 14 });
wall('Doors over two open shelves', 30, one(dn(2, 0, 0, 1), op(16, 1)), { H: 42 });
wall('Glass-style stacked doors', 36, one(dn(2, 14), dn(2, 0, 0, 2)), { H: 42, tip: 'For glass in the top doors, rout the panel groove open at the back and leave those panels off the cut list.' });
wall('Plate rack', 36, cols(5, op()), { H: 18, note: 'Upright slots for plates and platters.' });
wall('Wine cubbies, wall', 24, cols(3, op(0, 3)));
wall('Cubbies over doors', 36, [bay(0, op(8), dn(1, 0, 0, 1)), bay(0, op(8), dn(1, 0, 0, 1)), bay(0, op(8), dn(1, 0, 0, 1))], { H: 36 });
wall('Spice cabinet', 12, one(dn(1, 0, 0, 3)), { D: 6 });
wall('Mug and coffee shelves', 30, one(op(0, 0, 2)), { D: 10 });
wall('Over the range with side doors', 54, [bay(10.5, dn(1, 0, 0, 1)), bay(0, dn(2)), bay(10.5, dn(1, 0, 0, 1))], { H: 24, tip: TIP.hood });
wall('Over the fridge, two pairs', 48, cols(2, dn(2)), { H: 18, D: 24 });
wall('Long box shelf', 48, cols(2, op()), { H: 12, D: 10 });
const tall = group('Tall', 'tall', 84, 24);
tall('Pantry, four wide doors', 48, cols(2, dn(2, 48, 1, 3), dn(2, 0, 0, 1)));
tall('Pantry with pull-out below', 24, one(dn(2, 36, 0, 2), pull(2)));
tall('Narrow pull-out pantry', 15, one(dn(1, 24), pull(4)));
tall('Pantry, shallow', 36, one(dn(2, 48, 1, 3), dn(2, 0, 0, 1)), { D: 14 });
tall('Pantry, open top', 30, one(op(0, 1, 2), dn(2, 30, 0, 1)));
tall('Pantry with counter space', 36, one(dn(2, 30, 0, 1), op(18), dr(6), dn(2)), { note: 'An open shelf at counter height for a toaster or coffee maker.' });
tall('Double oven tower', 33, one(dn(2, 0), op(50), dr(10)), { tip: TIP.oven });
tall('Oven and microwave tower', 33, one(dn(2, 0), op(18), op(28), dr(10)), { tip: TIP.oven });
tall('Small appliance tower', 30, one(dn(2, 0), op(17), op(17), dr(8), dr(10)));
tall('Broom closet with shelves', 30, [bay(10.5, dn(1)), bay(0, dn(1, 0, 2, 2))]);
tall('Utility cabinet', 24, one(dn(2, 0, 1, 3)));
tall('China cabinet', 36, one(dn(2, 0, 0, 3), dr(6), dn(2, 26, 0, 1)), { D: 16 });
tall('Coffee tower', 30, one(dn(2, 24, 0, 1), op(20), dr(6), dn(2, 0, 0, 1)), { note: 'Open space at counter height for the machine.' });
tall('Wine and glass tower', 24, [bay(0, dn(1, 24, 0, 1), op(0, 5), dn(1, 18)), bay(0, dn(1, 24, 0, 1), op(0, 5), dn(1, 18))]);
const corner = (name, type, W, H, D, rows, o) => LIB.push({ cat: 'Corner', name, type, W, H, D, bays: one(...rows), side: 'right', note: '', ...o });
corner('L-shaped corner base, open', 'base', 36, 34.5, 24, [op(0, 1)], { corner: 'ell', W2: 36 });
corner('L-shaped corner wall, taller', 'upper', 24, 42, 12, [dn(1, 0, 3)], { corner: 'ell', W2: 24 });
corner('L-shaped corner wall, open', 'upper', 24, 30, 12, [op(0, 2)], { corner: 'ell', W2: 24 });
corner('L-shaped corner pantry', 'tall', 36, 84, 24, [dn(1, 0, 4)], { corner: 'ell', W2: 36 });
corner('L-shaped corner bookcase', 'tall', 30, 84, 12, [op(0, 5)], { corner: 'ell', W2: 30 });
corner('Blind corner wall, taller', 'upper', 30, 42, 12, [dn(1, 0, 1, 2)], { corner: 'blind', nb: 12, fill: 3 });

// ---------- bath and laundry ----------
const bath = group('Vanity', 'base', 33, 21);
bath('Powder room vanity', 18, one(fa(6), dn(1)), { D: 16 });
bath('Vanity, one door and drawers', 30, [bay(0, fa(6), dn(1)), bay(10.5, ...D3)]);
bath('Vanity, drawers both sides', 60, [bay(13.5, ...D3), bay(0, fa(6), dn(2)), bay(13.5, ...D3)]);
bath('Vanity with open shelf', 36, one(fa(7), op(0, 1)));
bath('Vanity, doors over a drawer', 30, one(fa(6), dn(2), dr(8)));
bath('Double vanity, center tower base', 84, [bay(0, fa(6), dn(2)), bay(18, ...D3), bay(0, fa(6), dn(2))]);
bath('Makeup counter drawers', 16, one(dr(5), dr(), dr()), { H: 28.5, note: 'Make two and leave knee space between them.' });
bath('Hamper pull-out', 18, one(pull(0)), { tip: 'Measure your hamper first, then set the width to suit.' });
bath('Accessible-height vanity', 36, one(fa(6), dn(2)), { H: 30 });
P2('Vanity, two U drawers', 30, 33, 21, one(fa(7), dr(), dr()));
P2('Double vanity, all drawers', 72, 33, 21, [bay(0, dr(12), dr(), dr()), bay(12, ...D3), bay(0, dr(12), dr(), dr())], { x: 14, x2: 58 });
P2('Vanity, U drawers and side stack', 54, 33, 21, [bay(0, dr(12), dr(), dr()), bay(15, ...D3)], { x: 18.5 });
const bathT = group('Vanity', 'tall', 84, 18), bathW = group('Vanity', 'upper', 30, 8);
bathT('Linen tower, two doors', 24, one(dn(2, 44, 0, 3), dn(2, 0, 0, 1)));
bathT('Linen tower, open middle', 18, one(dn(1, 26, 0, 1), op(0, 1), dr(8), dr(10)));
bathT('Linen tower with hamper', 20, one(dn(1, 0, 0, 3), pull(0)).map(q => ({ ...q, rows: [q.rows[0], { ...q.rows[1], h: 28 }] })), { tip: 'Measure your hamper first, then set the width to suit.' });
bathT('Counter tower', 16, one(dn(1, 0, 0, 2), dr(6)), { H: 48, D: 13, toeH: 0, note: 'Sits on the vanity top between two sinks.' });
bathW('Over the toilet', 24, one(dn(2, 0, 0, 1), op(8)));
bathW('Bath wall cubbies', 24, one(op(0, 3)));
bathW('Medicine cabinet', 18, one(dn(1, 0, 0, 3)), { H: 28, D: 6, tip: 'This hangs on the wall. To set it into the wall, check for pipes and wires, and size it to fit between the studs.' });
const lau = group('Laundry', 'base', 34.5, 24), lauW = group('Laundry', 'upper', 24, 14), lauT = group('Laundry', 'tall', 84, 24);
lau('Laundry sink base', 30, one(fa(6), dn(2)));
lau('Hamper sorter, two pull-outs', 36, cols(2, pull(0)), { tip: 'Measure your baskets first, then set the width to suit.' });
lau('Hamper sorter, three pull-outs', 54, cols(3, pull(0)), { tip: 'Measure your baskets first, then set the width to suit.' });
lau('Folding counter, drawers and doors', 60, [bay(0, dr(6), dn(2, 0, 1)), bay(24, ...D3)]);
lau('Basket shelves, low', 48, cols(2, op(0, 2)));
lauW('Over the washer and dryer', 54, cols(2, dn(2, 0, 0, 1)), { note: 'Check how far the lids and doors swing up.' });
lauW('Laundry wall, doors over a rod', 36, one(dn(2, 0, 0, 1), rod(op(12))), { H: 36 });
lauW('Laundry open shelf box', 54, cols(3, op()), { H: 14 });
lauT('Basket tower', 27, one(op(0, 4)));
lauT('Laundry supply tower', 24, one(dn(2, 0, 0, 3), dr(8), pull(0)).map(q => ({ ...q, rows: [q.rows[0], q.rows[1], { ...q.rows[2], h: 26 }] })));
lauT('Cleaning closet', 36, [bay(12, dn(1)), bay(0, dn(1, 0, 2, 2))]);
lauT('Hanging and folding tower', 36, one(rod(op(44)), op(0, 2)));

// ---------- entry and closet ----------
const mud = group('Mudroom', 'tall', 84, 18), mudW = group('Mudroom', 'upper', 14, 14), lock = [op(12), op(), op(14)];
mud('One locker', 20, one(...lock), { hooks: 2, tip: TIP.hooks });
mud('Two lockers', 40, cols(2, ...lock), { hooks: 4, tip: TIP.hooks });
mud('Three lockers', 60, cols(3, ...lock), { hooks: 6, tip: TIP.hooks });
mud('Four lockers', 78, cols(4, ...lock), { hooks: 8, tip: TIP.hooks });
mud('Three lockers with drawers', 60, cols(3, op(12), op(), dr(12)), { hooks: 6, tip: TIP.hooks });
mud('Lockers with doors', 40, cols(2, dn(1, 14), dn(1, 0, 0, 0), dr(12)), { hooks: 4, tip: TIP.hooks });
mud('Coat closet', 36, one(dn(2, 16), rod(dn(2))), { D: 24 });
mud('Shoe cabinet', 30, one(dn(2, 0, 1, 3)), { H: 42, D: 14 });
mud('Shoe cubbies', 40, cols(4, op(0, 5)), { H: 48, D: 13 });
mud('Backpack cubbies', 48, cols(3, op(0, 2)), { H: 54, D: 16 });
mud('Shoe bench', 42, cols(2, op(0, 1)), { H: 18, D: 16, toeH: 3, tip: TIP.seat });
mud('Bench with cubbies', 54, cols(3, op()), { H: 18, D: 18, toeH: 3, tip: TIP.seat });
mud('Bench with drawers', 54, cols(2, dr()), { H: 18, D: 18, toeH: 3, tip: TIP.seat });
mud('Boot and glove bench', 60, [bay(0, op()), bay(0, dr()), bay(0, op())], { H: 18, D: 18, toeH: 3, tip: TIP.seat });
mudW('Hat and glove cubbies', 60, cols(3, op()));
mudW('Cubbies with doors', 60, cols(3, dn(1)), { H: 16 });
mudW('Mail and key cubbies', 30, [bay(0, op(0, 2)), bay(0, dn(1, 0, 0, 1))], { H: 24, D: 8 });
const clo = group('Closet', 'tall', 84, 16);
clo('Double hang', 36, one(rod(op(40)), rod(op())));
clo('Long hang', 30, one(op(12), rod(op())));
clo('Long hang over drawers', 30, one(rod(op()), dr(9), dr(9)), { D: 20 });
clo('Double hang and shelves', 60, [bay(0, rod(op(40)), rod(op())), bay(21, op(0, 1, 4))]);
clo('Shelves over drawers', 24, one(op(0, 1, 2), dr(7), dr(7), dr(9), dr(9)));
clo('Closet shelves', 24, one(op(0, 1, 4)));
clo('Shoe tower', 26, one(op(0, 2, 7)), { D: 13 });
clo('Purse and hat cubbies', 30, cols(2, op(0, 5)));
clo('Drawer tower', 24, one(op(14), op(14), dr(6), dr(6), dr(), dr(), dr()), { D: 20 });
clo('Closet center unit', 72, [bay(0, rod(op(40)), rod(op())), bay(24, op(0, 1, 1), dr(7), dr(7), dr(9), dr(9)), bay(0, rod(op(40)), rod(op()))], { D: 18 });
clo('Kids closet', 48, [bay(0, rod(op(38)), rod(op())), bay(18, op(0, 1, 1), dr(8), dr(8), dr(8))]);
clo('Wardrobe, two doors', 36, one(rod(dn(2))), { D: 24 });
clo('Wardrobe over drawer', 36, one(rod(dn(2)), dr(11)), { D: 24 });
clo('Wardrobe, hang and shelves', 54, [bay(0, rod(dn(2))), bay(16.5, dn(1, 0, 2, 3))], { D: 24 });
clo('Wardrobe, four doors', 72, cols(2, rod(dn(2, 0)), dr(10)), { D: 24 });
clo('Closet island, drawers', 48, cols(2, dr(6), dr(), dr(), dr()), { H: 36, D: 24 });
clo('Closet island, drawers and shoes', 48, [bay(0, dr(6), dr(), dr(), dr()), bay(0, op(0, 3))], { H: 36, D: 18 });

// ---------- living and bedroom ----------
const book = group('Bookcases', 'tall', 84, 12);
book('Low bookcase', 36, one(op(0, 0, 2)), { H: 36 });
book('Narrow bookcase', 18, one(op(0, 1, 4)), { H: 72 });
book('Wide bookcase', 60, cols(2, op(0, 1, 4)));
book('Three-wide bookcase', 90, cols(3, op(0, 1, 4)));
book('Bookcase over drawers', 36, one(op(0, 1, 3), dr(9), dr(9)), { D: 16 });
book('Two-wide over doors', 60, cols(2, op(0, 1, 2), dn(2, 26, 0, 1)), { D: 15 });
book('Three-wide over doors', 90, cols(3, op(0, 1, 2), dn(2, 26, 0, 1)), { D: 15 });
book('Bookcase, doors and drawer', 36, one(op(0, 1, 2), dr(6), dn(2, 22)), { D: 16 });
book('Cube shelves, two by two', 30, cols(2, op(0, 1)), { H: 31, D: 15, toeH: 3 });
book('Cube shelves, three by three', 44, cols(3, op(0, 2)), { H: 45, D: 15, toeH: 3 });
book('Cube shelves, four by two', 58, cols(4, op(0, 1)), { H: 31, D: 15, toeH: 3 });
book('Cube shelves, four by four', 58, cols(4, op(0, 3)), { H: 59, D: 15, toeH: 3 });
book('Cube shelves, five by five', 72, cols(5, op(0, 4)), { H: 73, D: 15, toeH: 3 });
book('Staggered shelves', 54, [bay(0, op(20), op(14), op()), bay(0, op(12), op(26), op()), bay(0, op(26), op(16), op())], { H: 72 });
book('Paperback shelves', 30, one(op(0, 2, 5)), { D: 8 });
book('Display cabinet', 36, one(dn(2, 0, 0, 3), dn(2, 24, 0, 1)), { D: 15, tip: TIP.light });
const live = group('Living room', 'tall', 24, 18);
live('TV console, drawers and open', 72, [bay(0, dr(), dr()), bay(0, op(0, 1)), bay(0, dr(), dr())]);
live('TV console, four doors', 72, cols(2, dn(2, 0, 0, 1)));
live('TV console, long and low', 84, [bay(18, dn(1)), bay(0, op()), bay(0, op()), bay(18, dn(1))], { H: 18, toeH: 3 });
live('TV console, tall', 60, [bay(0, dn(1, 0, 0, 2)), bay(0, op(0, 2)), bay(0, dn(1, 0, 0, 2))], { H: 34.5 });
live('Stereo and media tower', 26, one(op(0, 1, 3), dr(8)), { H: 60, D: 20, tip: 'Cut holes in the back for cables and air.' });
live('Record console', 48, cols(3, op(), dn(1, 14)), { H: 34.5 });
live('Record cubes', 46, cols(3, op(0, 1)), { H: 34.5, D: 16 });
live('Sideboard', 60, [bay(0, dr(6), dn(1, 0, 0, 1)), bay(0, dr(6), dn(2, 0, 0, 1)), bay(0, dr(6), dn(1, 0, 0, 1))], { H: 34.5 });
live('Buffet with center drawers', 66, [bay(0, dn(1, 0, 0, 2)), bay(24, dr(6), dr(), dr()), bay(0, dn(1, 0, 0, 2))], { H: 34.5, D: 20 });
live('Bar cabinet', 42, [bay(0, dr(6), dn(1, 0, 0, 1)), bay(12, op(0, 4)), bay(0, dr(6), dn(1, 0, 0, 1))], { H: 42 });
live('Fireplace side cabinet', 36, one(dn(2, 0, 0, 1)), { H: 34.5, D: 15 });
live('End table', 20, one(dr(6), op()), { H: 24, D: 20 });
live('Hall console', 48, cols(2, dr(6), dn(1, 0, 0, 1)), { H: 34.5, D: 14 });
live('Game and puzzle cabinet', 36, one(dn(2, 0, 1, 4)), { H: 60 });
live('Window seat, drawers', 60, cols(2, dr()), { H: 18, D: 20, toeH: 3, tip: TIP.seat });
live('Window seat, doors', 72, cols(2, dn(2)), { H: 18, D: 20, toeH: 3, tip: TIP.seat });
live('Window seat, open cubbies', 60, cols(3, op()), { H: 18, D: 20, toeH: 3, tip: TIP.seat });
const bed = group('Bedroom', 'tall', 34.5, 20);
bed('Tall dresser', 36, one(dr(7), dr(), dr(), dr(), dr()), { H: 52 });
bed('Narrow chest, six drawers', 20, one(dr(6), dr(6), dr(), dr(), dr(), dr()), { H: 52, D: 18 });
bed('Nine-drawer dresser', 72, cols(3, ...D3));
bed('Dresser, small drawers on top', 60, cols(2, dr(6), dr(6), dr(), dr()), { H: 40 });
bed('Dresser with doors', 66, [bay(0, dn(1, 0, 0, 2)), bay(27, dr(7), dr(), dr()), bay(0, dn(1, 0, 0, 2))]);
bed('Changing table dresser', 42, [bay(0, dr(8), dr(), dr()), bay(12, op(0, 2))], { H: 36, tip: 'Add a raised edge or a strapped changing pad on top, and anchor it to the wall.' });
bed('Nightstand, two drawers', 22, one(dr(), dr()), { H: 25, D: 17 });
bed('Nightstand, three drawers', 24, one(dr(6), dr(), dr()), { H: 28, D: 18 });
bed('Nightstand with door', 20, one(dr(6), dn(1)), { H: 26, D: 17 });
bed('Bedside tower', 20, one(dn(1, 30, 0, 2), op(), dr(7), dr(9)), { H: 84, D: 16 });
bed('Bed base drawers', 75, cols(3, dr()), { H: 15, D: 20, toeH: 3, tip: 'Make one for each side of the bed, add a center support, and lay a plywood deck across them.' });
bed('Blanket shelves', 36, one(op(0, 2)), { H: 48, D: 18 });
bed('Headboard shelves', 64, cols(4, op(12), op()), { H: 44, D: 10 });
const kid = group('Kids', 'tall', 30, 15);
kid('Toy cubbies', 48, cols(3, op(0, 1)));
kid('Toy cubbies, tall', 48, cols(3, op(0, 3)), { H: 54 });
kid('Toy cubbies over drawers', 54, cols(3, op(), dr(11)), { H: 36, D: 16 });
kid('Toy cabinet with doors', 48, cols(2, op(12), dn(1, 0, 0, 1)), { H: 42 });
kid('Kids bookcase', 36, one(op(0, 1, 1)), { H: 42, D: 12 });
kid('Kids wardrobe', 36, one(rod(dn(2)), dr(9)), { H: 60, D: 22 });
kid('Art supply drawers', 30, one(dr(4), dr(4), dr(4), dr(), dr()), { H: 34.5, D: 20 });
kid('Dress-up closet', 48, [bay(0, rod(op())), bay(18, op(0, 3))], { H: 48 });
kid('Classroom cubbies', 74, cols(5, op(0, 2)), { H: 42 });
kid('Reading bench', 48, cols(2, op()), { H: 16, D: 16, toeH: 3, tip: TIP.seat });

// ---------- office, garage and shop ----------
const off = group('Office', 'base', 28.5, 22), offT = group('Office', 'tall', 84, 15), offW = group('Office', 'upper', 30, 12);
off('Desk pedestal, three drawers', 16, one(dr(4), dr(), dr(10)));
off('Desk pedestal, file drawer', 18, one(dr(), file(13)), { tip: TIP.file });
off('Desk pedestal, door', 18, one(dr(5), dn(1, 0, 0, 1)));
off('File cabinet, two drawers', 18, one(file(), file()), { H: 31, D: 24, tip: TIP.file });
off('Lateral file', 36, one(file(), file()), { H: 31, tip: TIP.file });
off('Printer cabinet', 24, one(op(13), dr()), { note: 'Check the size of your printer and its trays.' });
off('Paper and supply drawers', 24, one(dr(4), dr(4), dr(4), dr()));
off('Computer tower cubby', 12, one(op()));
offT('Office storage wall unit', 72, cols(2, op(0, 1, 2), dn(2, 28, 0, 1)));
offT('Supply cabinet', 36, one(dn(2, 0, 1, 4)), { H: 72, D: 18 });
offT('Credenza', 72, [bay(0, dn(1, 0, 0, 1)), bay(24, dr(), dr()), bay(0, dn(1, 0, 0, 1))], { H: 29, D: 20 });
offT('Files over doors', 36, one(op(0, 0, 2), file(12), file(12)), { D: 20, tip: TIP.file });
offW('Office hutch', 60, [bay(0, dn(1, 0, 0, 2)), bay(0, op(0, 2)), bay(0, dn(1, 0, 0, 2))], { H: 36 });
offW('Mail sorter', 36, cols(4, op(0, 2)), { H: 24 });
const shop = group('Garage and shop', 'base', 34.5, 24), shopT = group('Garage and shop', 'tall', 84, 24), shopW = group('Garage and shop', 'upper', 30, 14);
shop('Tool drawers, wide', 36, one(dr(4), dr(4), dr(5), dr(), dr()));
shop('Tool drawers, two stacks', 54, cols(2, dr(4), dr(4), dr(5), dr(), dr()));
shop('Bench cabinet, drawers and doors', 60, [bay(0, dr(5), dn(2, 0, 1)), bay(24, dr(4), dr(5), dr(), dr())]);
shop('Miter saw side cabinet', 48, [bay(0, dr(6), dn(1, 0, 1)), bay(0, dr(6), dr(), dr())]);
shop('Router table cabinet', 32, [bay(8, dr(5), dr(), dr(), dr()), bay(0, op()), bay(8, dr(5), dr(), dr(), dr())], { tip: 'Size the center for your router and lift, and cut the top stretchers to clear them.' });
shop('Outfeed cabinet', 48, cols(2, op(), dr(10)), { H: 33, tip: 'Set the height a hair below your table saw’s top.' });
shop('Drill press cabinet', 20, one(dr(4), dr(4), dr(), dr()), { H: 30, D: 20 });
shop('Scrap and cutoff bins', 36, cols(3, op()), { toeH: 0, casters: 4, tip: TIP.roll });
shop('Tote shelf base', 54, cols(2, op(0, 1)));
const cart = (name, W, H, D, bays) => shopT(name, W, bays, { H, D, toeH: 0, casters: 4, tip: TIP.roll });
cart('Rolling tool stand', 24, 24, 22, one(op(), dr(9)));
cart('Rolling drawer cart', 24, 32, 20, one(dr(5), dr(5), dr(), dr()));
cart('Rolling shop cart', 30, 32, 20, one(dr(5), op(0, 1)));
shopT('Garage cabinet, four doors', 72, cols(2, dn(2, 0, 1, 3)), { tip: TIP.load });
shopT('Garage cabinet, shallow', 36, one(dn(2, 0, 1, 4)), { D: 14 });
shopT('Tote shelves', 54, cols(2, op(0, 4)), { note: 'Measure your totes and set the width to suit.', tip: TIP.load });
shopT('Yard tool closet', 36, [bay(0, dn(1)), bay(12, dn(1, 0, 2, 2))]);
shopT('Paint and finish cabinet', 30, one(dn(2, 0, 2, 4)), { H: 72, D: 12, tip: 'Keep solvents and oily rags in a proper metal fire cabinet, not in this one.' });
shopT('Sports gear cabinet', 48, [bay(0, op(14), op(), op(16)), bay(0, dn(1, 0, 1, 2))]);
shopW('Garage wall cabinet', 36, one(dn(2, 0, 0, 2)));
shopW('Garage wall cabinet, wide', 72, cols(2, dn(2, 0, 0, 1)), { D: 16 });
shopW('Cordless tool station', 36, [bay(0, op(12, 1), op()), bay(0, op(12, 1), op()), bay(0, op(12, 1), op())], { D: 12, note: 'Chargers and batteries on top, drills below.' });
shopW('Hardware bins', 36, cols(4, op(0, 4)), { D: 8 });
shopW('Clamp and jig cabinet', 36, one(dn(2)), { H: 42, D: 10 });

// ---------- desks and tables ----------
const ply = { topMat: 'birch34', topB: 'ply', mat: { case: 'birch34', solid: 'hard', back: 'birch14' }, edgeBack: true };
desk('Small desk', 42, 30, 22, {});
desk('Kids desk', 42, 25, 22, {});
desk('Standing-height desk', 60, 42, 26, { leg: 'hframe' });
desk('Long wall desk', 96, 30, 24, { tower: true });
desk('Desk with shelves on the left', 66, 30, 26, { tower: true, towerPos: 'left', towerW: 18 });
desk('Panel-leg desk', 60, 30, 26, { leg: 'panel' });
desk('Three-person desk', 144, 30, 26, { tower: true, towerW: 24 });
desk('Craft table', 60, 36, 36, { leg: 'hframe', edgeBack: true });
desk('Sewing table', 60, 30, 24, { tower: true, towerPos: 'right', towerW: 20, tShelves: 3 });
desk('Potting bench', 48, 36, 24, { leg: 'hframe', topB: 'ply' });
desk('Heavy workbench', 96, 35, 30, { leg: 'hframe', blank: 'p2x6', topB: 'ply', tower: true });
desk('Outfeed table', 48, 34, 36, { leg: 'post', blank: 'p2x6', topB: 'ply', edgeBack: true, note: 'Set the height a hair below your table saw’s top.' });
desk('Console table', 54, 32, 14, { ...ply });
desk('Coffee table', 48, 18, 24, { ...ply });
desk('Side table', 22, 24, 22, { ...ply });
desk('Bench seat', 48, 18, 15, { ...ply, tip: TIP.seat });
// Kitchen tables: solid wood tops on real table bases (tables.js). Name, base, length, width, then anything that differs from the usual size.
const table = (name, tbl, W, D, o = {}) => LIB.push({ cat: 'Kitchen', name, type: 'desk', tbl, W, H: 30, D, wood: 'pine', tip: TIP.table, note: '', ...o }), seat = (name, tbl, W, o) => table(name, tbl, W, 14, { H: 18, tip: TIP.seat, ...o });
const FARM = { fin: 'medium', paint: 'white' }, round = { shape: 'round' };
table('Round pedestal table', 'pedestal', 48, 48, { ...round, ...FARM, wood: 'ro', base: 'po', note: 'The classic breakfast nook table. No legs in the way.' });
table('Bistro table for two', 'pedestal', 30, 30, { ...round, wood: 'hm', base: 'po', paint: 'black', note: 'Small enough for a corner.' });
table('Small round pedestal table', 'pedestal', 36, 36, { ...round, wood: 'wo', edge: 'bevel', col: 'square', note: 'A square post with a thin-looking edge.' });
table('Large round pedestal table', 'pedestal', 60, 60, { ...round, wood: 'ch', topT: 8, note: 'Everyone can see each other.' });
table('Round table with tapered legs', 'taper', 44, 44, { ...round, wood: 'ch', note: 'Light and simple, in the Shaker style.' });
table('Round mid-century table', 'splay', 42, 42, { ...round, wood: 'wa', edge: 'bevel', note: 'Legs angle outward under a beveled edge.' });
table('Oval double pedestal table', 'double', 78, 42, { shape: 'oval', wood: 'wo', note: 'Two posts, so chairs fit anywhere around it.' });
table('Oval farmhouse table', 'turned', 72, 44, { shape: 'oval', ...FARM, wood: 'ro', base: 'po', paint: 'sage', note: 'Turned legs under a soft oval top.' });
table('Farmhouse table', 'turned', 72, 38, { ...FARM, bread: true, note: 'Turned legs, a painted base and breadboard ends.' });
table('Large farmhouse table', 'turned', 96, 42, { ...FARM, bread: true, legS: 4.125, note: 'The same table for a big family.' });
table('Farmhouse table with square legs', 'square', 72, 38, { bread: true, fin: 'dark', paint: 'white', low: 'h', note: 'Chunky legs with a low rail down the middle.' });
table('X-base farmhouse table', 'xbase', 84, 40, { fin: 'medium', paint: 'medium', bread: true, note: 'Crossed legs at each end. All from the lumber aisle.' });
table('Harvest table with drop leaves', 'turned', 72, 42, { wood: 'ro', base: 'po', fin: 'light', paint: 'sage', leaf: 10, note: 'Fold the leaves down and it hugs the wall.' });
table('Wedged trestle table', 'trestle', 84, 40, { wood: 'wo', note: 'Wedges lock the long rail, so it comes apart to move.' });
table('Farmhouse trestle table', 'trestle', 90, 40, { fin: 'dark', paint: 'dark', bread: true, posts: 2, note: 'Two posts at each end, built from pine.' });
table('Banquette trestle table', 'trestle', 60, 34, { wood: 'hm', shape: 'soft', note: 'Easy to slide in along a bench.' });
table('Shaker table', 'taper', 60, 36, { wood: 'ch', note: 'Slim tapered legs and a plain apron.' });
table('Shaker table for six', 'taper', 74, 38, { wood: 'hm', fin: '', base: 'po', paint: 'navy', note: 'A clear maple top on a painted base.' });
table('Parsons table', 'square', 66, 36, { wood: 'wo', oh: 0, ohEnd: 0, legS: 3, note: 'Square legs flush with the edges of the top.' });
table('Mid-century table', 'splay', 72, 36, { wood: 'wa', shape: 'soft', edge: 'bevel', note: 'Angled legs under a beveled edge.' });
table('Rounded-end table', 'double', 84, 40, { shape: 'race', wood: 'wo', edge: 'bevel', col: 'square', note: 'No corners to bump into.' });
table('Slab-end table', 'slab', 72, 36, { wood: 'wo', note: 'Wide solid ends in place of legs.' });
table('Hairpin-leg table', 'hairpin', 60, 32, { wood: 'hm', H: 29.25, note: 'A solid top on steel legs you buy. The quickest one to build.' });
table('Drop-leaf table', 'taper', 40, 40, { wood: 'ch', leaf: 11, note: 'Folds down to a narrow table against a wall.' });
table('Square table for four', 'taper', 38, 38, { wood: 'hm', note: 'One seat on each side.' });
table('Narrow kitchen table', 'splay', 54, 27, { wood: 'hm', shape: 'soft', note: 'For a galley or a tight eat-in kitchen.' });
table('Wall-side breakfast table', 'taper', 54, 18, { wood: 'hm', base: 'po', paint: 'black', legS: 2, note: 'Sits against a wall, with seats along the front.' });
table('Counter-height farmhouse table', 'square', 60, 34, { H: 36, bread: true, fin: 'medium', paint: 'black', low: 'box', note: 'Same height as the counters. Low rails make a place for feet.' });
table('Counter-height round table', 'pedestal', 42, 42, { H: 36, ...round, wood: 'ro', base: 'po', fin: 'medium', paint: 'black', note: 'Use counter stools.' });
table('Bar-height trestle table', 'trestle', 66, 28, { H: 42, fin: 'dark', paint: 'dark', note: 'Use bar stools.' });
table('Kitchen work table', 'square', 54, 28, { H: 36, wood: 'hm', topT: 8, base: 'po', paint: 'white', low: 'shelf', work: 1, oh: 1, ohEnd: 3, tip: TIP.top, note: 'A thick maple top with a slatted shelf for pots and baskets.' });
seat('Farmhouse bench', 'turned', 58, { ...FARM, note: 'Goes with the farmhouse table.' });
seat('X-base bench', 'xbase', 66, { fin: 'medium', paint: 'medium', note: 'Goes with the X-base table.' });
seat('Trestle bench', 'trestle', 66, { wood: 'wo', note: 'Goes with the wedged trestle table.' });
seat('Shaker bench', 'taper', 52, { wood: 'ch', note: 'Goes with the Shaker table.' });
seat('Mid-century bench', 'splay', 56, { wood: 'wa', shape: 'soft', edge: 'bevel', note: 'Goes with the mid-century table.' });
seat('Slab-end bench', 'slab', 54, { wood: 'wo', note: 'Goes with the slab-end table.' });
seat('Counter-height bench', 'square', 48, { H: 24, fin: 'medium', paint: 'black', low: 'box', note: 'For a counter-height table or an island.' });
table('Kids table', 'taper', 36, 24, { H: 22, wood: 'hm', shape: 'soft', base: 'po', paint: 'sage', legS: 2, note: 'For crafts, snacks and games.' });
table('Round kids table', 'splay', 36, 36, { ...round, H: 21, wood: 'hm', note: 'Rounded edges and sturdy angled legs.' });
live('Banquette bench, drawers', 48, cols(2, dr()), { H: 18, D: 20, toeH: 3, tip: TIP.seat, note: 'Bench seating along a kitchen wall.' });
live('Banquette bench, doors', 48, cols(2, dn(1)), { H: 18, D: 20, toeH: 3, tip: TIP.seat });
live('Banquette bench, open cubbies', 60, cols(3, op()), { H: 18, D: 20, toeH: 3, tip: TIP.seat });

// ---------- whole walls ----------
// Each item: [library name, changes, wall]. Changes can set W, gap (space to its left) and over (the worktop crosses that space).
const set = (cat, name, w, items, o = {}) => Cab.SETS.push({ cat, name, w: [].concat(w), items, top: false, note: '', ...o }), many = (n, ...it) => Array.from({ length: n }, () => it);
set('Kitchen', 'Kitchen wall with range', 126, [['Two drawers, two doors'], ['Three drawers'], ['Drawer over two doors', { gap: 30, W: 30 }], ['Three drawers', { W: 12 }], ['Two doors', { W: 27 }], ['Two doors', { W: 27 }], ['Over the range'], ['Two doors', { W: 27 }], ['Single door']], { top: true, note: 'Leaves a space for the range.' });
set('Kitchen', 'Sink wall with dishwasher', 120, [['Three drawers'], ['Sink base'], ['Trash pull-out under a drawer', { gap: 24, over: true }], ['Drawer over two doors', { W: 24 }], ['Two doors', { W: 30 }], ['Two doors', { W: 30, gap: 30 }], ['Two doors', { W: 30 }]], { top: true, note: 'The worktop runs over the dishwasher. Leaves space for a window.' });
set('Kitchen', 'Fridge and pantry wall', 132, [['Pantry, two sections'], ['Three drawers', { gap: 37 }], ['Drawer over two doors'], ['Drawer over door', { W: 23 }], ['Over the fridge', { W: 37 }], ['Two doors', { W: 35.5 }], ['Two doors', { W: 35.5 }]], { top: true, note: 'Check your fridge’s width and the air space it needs.' });
set('Kitchen', 'L-shaped kitchen', [120, 132], [['Pots and pans'], ['Drawer over door', { gap: 30 }], ['L-shaped corner base'], ['Two doors', { W: 36 }], ['Over the range'], ['Two doors'], ['L-shaped corner wall'], ['Sink base', {}, 1], ['Pots and pans', { gap: 24, over: true }, 1], ['Single door', {}, 1], ['Two doors', { W: 28.5, gap: 36 }, 1], ['Two doors', { W: 28.5 }, 1]], { top: true, note: 'Fills two walls that meet in a corner, with spaces for a range and a dishwasher.' });
set('Kitchen', 'L-shaped kitchen, blind corner', [120, 120], [['Three drawers', { W: 21 }], ['Two drawers, two doors'], ['Drawer over door'], ['Blind corner base'], ['Two doors'], ['Two doors'], ['Two doors'], ['Blind corner wall'], ['Three drawers', {}, 1], ['Sink base', {}, 1], ['Two drawers, two doors', { W: 39 }, 1], ['Two doors', { W: 34.5 }, 1], ['Two doors', { W: 34.5, gap: 36 }, 1]], { top: true, note: 'Fills two walls that meet in a corner.' });
set('Kitchen', 'Galley side, all drawers', 108, [['Three drawers'], ['Pots and pans'], ['Pots and pans'], ['Three drawers'], ['Two doors', { W: 36 }], ['Open wall shelves', { W: 36 }], ['Two doors', { W: 36 }]], { top: true });
set('Kitchen', 'Coffee bar', 60, [['Three drawers'], ['Two drawers, two doors', { W: 42 }], ['Mug and coffee shelves'], ['Two doors']], { top: true });
set('Kitchen', 'Wet bar', 72, [['Wine cubbies'], ['Bar sink base', { D: 24 }], ['Three drawers', { W: 27 }], ['Two doors', { W: 24 }], ['Open wall shelves'], ['Two doors', { W: 24 }]], { top: true });
set('Kitchen', 'Butler’s pantry', 96, [['Two drawers, two doors'], ['Wine cubbies'], ['Two drawers, two doors'], ['Glass-style stacked doors', { W: 36 }], ['Open wall shelves', { H: 42 }], ['Glass-style stacked doors', { W: 36 }]], { top: true });
set('Kitchen', 'Pantry wall', 120, [['Pantry, two sections', { W: 30 }], ['Pantry with drawers', { W: 30 }], ['Pantry with drawers', { W: 30 }], ['Pantry, two sections', { W: 30 }]]);
set('Kitchen', 'Oven and pantry wall', 105, [['Pantry, two sections', { W: 36 }], ['Oven and microwave tower'], ['Pantry with drawers', { W: 36 }]]);
set('Kitchen', 'Island front', 84, [['Island, trash and drawers'], ['Drawer over two doors', { W: 36 }]], { top: true, note: 'The working side of an island.' });
set('Bathroom', 'Vanity between linen towers', 96, [['Linen tower'], ['Double vanity', { W: 60 }], ['Linen tower']], { top: true });
set('Bathroom', 'Vanity and linen tower', 66, [['Vanity, drawers one side', { W: 48 }], ['Linen tower']], { top: true });
set('Bathroom', 'Vanity with makeup counter', 102, [['Vanity sink', { W: 36 }], ['Three drawers', { H: 33, D: 21 }], ['Three drawers', { gap: 30, over: true, H: 33, D: 21 }]], { top: true, note: 'The top runs over a knee space.' });
set('Laundry', 'Laundry wall', 120, [['Laundry sink base', { W: 36 }], ['Laundry supply tower', { gap: 60 }], ['Two doors', { W: 36 }], ['Over the washer and dryer', { W: 60 }]], { top: true, note: 'Leaves space for a washer and dryer side by side.' });
set('Laundry', 'Laundry with folding counter', 144, [['Basket tower'], ['Hamper sorter, two pull-outs', { gap: 57 }], ['Three drawers', { W: 24 }], ['Over the washer and dryer', { W: 57 }], ['Two doors'], ['Two doors']], { top: true, note: 'Leaves space for a washer and dryer side by side.' });
set('Mudroom and entry', 'Hall tree', 60, [['Bench with cubbies', { W: 60 }], ['Hat and glove cubbies', { hooks: 6, board: true }]], { note: 'A bench with cubbies up high, and a board of hooks between them.' });
set('Mudroom and entry', 'Bench between lockers', 114, [['One locker', { W: 24 }], ['Bench with drawers', { W: 66 }], ['One locker', { W: 24 }], ['Hat and glove cubbies', { W: 66 }]]);
set('Mudroom and entry', 'Mudroom wall', 120, [['Coat closet'], ['Three lockers'], ['Broom closet', { W: 24 }]]);
set('Mudroom and entry', 'Drop zone', 66, [['Two drawers, two doors'], ['Shoe cabinet', { H: 34.5, W: 30, type: 'base' }], ['Mail and key cubbies', { W: 36 }], ['Open wall shelves', { W: 30, H: 24 }]], { top: true });
set('Closet', 'Reach-in closet', 96, [['Double hang'], ['Shelves over drawers'], ['Double hang']]);
set('Closet', 'Reach-in closet, long and short', 96, [['Long hang'], ['Shelves over drawers', { W: 30 }], ['Double hang']]);
set('Closet', 'Walk-in, main wall', 144, [['Double hang'], ['Shoe tower', { W: 30, D: 16 }], ['Shelves over drawers', { W: 36 }], ['Long hang', { W: 42 }]]);
set('Closet', 'Walk-in, two walls', [96, 90], [['Long hang'], ['Shelves over drawers', { W: 30, D: 16 }], ['L-shaped corner bookcase', { W: 36, W2: 36, D: 16, name: 'Corner closet shelves' }], ['Double hang', {}, 1], ['Closet shelves', { W: 18 }, 1]], { note: 'Fills two walls that meet in a corner.' });
set('Closet', 'Wardrobe wall', 108, [['Wardrobe over drawer'], ['Wardrobe, two doors'], ['Wardrobe over drawer']]);
set('Living room', 'Fireplace built-ins', 138, [['Bookcase with doors'], ['Bookcase with doors', { gap: 66 }]], { note: 'One on each side of the fireplace. Check the clearance your fireplace calls for.' });
set('Living room', 'Fireplace side cabinets', 138, [['Fireplace side cabinet'], ['Fireplace side cabinet', { gap: 66 }], ['Long box shelf', { W: 36 }], ['Long box shelf', { W: 36, gap: 66 }]], { note: 'Low cabinets with box shelves above. Check the clearance your fireplace calls for.' });
set('Living room', 'Entertainment wall', 138, [['Bookcase with doors', { W: 33 }], ['TV console, drawers and open', { D: 14 }], ['Bookcase with doors', { W: 33 }]], { note: 'Bookcases on both sides, with room for a TV in the middle.' });
set('Living room', 'Entertainment wall with bridge', 138, [['Bookcase with doors', { W: 33 }], ['TV console, four doors'], ['Bookcase with doors', { W: 33 }], ['Long box shelf', { W: 72, H: 14, D: 14 }]], { note: 'A row of open boxes joins the bookcases over the TV.' });
set('Living room', 'Window seat with bookcases', 126, [['Bookcase with doors', { W: 30, D: 18 }], ['Window seat, drawers', { W: 66, D: 18 }], ['Bookcase with doors', { W: 30, D: 18 }]]);
set('Living room', 'Library wall', 144, [['Two-wide over doors', { W: 54 }], ['Bookcase, doors and drawer', { D: 15 }], ['Two-wide over doors', { W: 54 }]]);
set('Living room', 'Open bookcase wall', 144, many(4, 'Bookcase', { W: 36, H: 84 }));
set('Bedroom', 'Bed surround', 108, [['Bedside tower'], ['Bedside tower', { gap: 68 }], ['Over the fridge, two pairs', { W: 68, D: 16, name: 'Over the bed', tip: 'Hang this into studs along its whole length. People sleep under it.' }]], { note: 'Towers on both sides with cabinets over the bed. Set the space to your own bed.' });
set('Bedroom', 'Wardrobes and dresser', 132, [['Wardrobe over drawer'], ['Dresser', { D: 24 }], ['Wardrobe over drawer']]);
set('Office', 'Built-in desk', 72, [['Desk pedestal, three drawers', { W: 18 }], ['Desk pedestal, file drawer', { gap: 36, over: true }], ['Two doors', { W: 24 }], ['Open wall shelves'], ['Two doors', { W: 24 }]], { top: true, note: 'The top runs over a knee space.' });
set('Office', 'Built-in desk for two', 126, [['Desk pedestal, three drawers', { W: 18 }], ['Desk pedestal, file drawer', { gap: 36, over: true }], ['Desk pedestal, three drawers', { gap: 36, over: true, W: 18 }], ['Two doors', { W: 31.5 }], ['Open wall shelves', { W: 31.5 }], ['Open wall shelves', { W: 31.5 }], ['Two doors', { W: 31.5 }]], { top: true, note: 'Two knee spaces under one top.' });
set('Office', 'Office wall', 144, [['Supply cabinet', { H: 84 }], ['Desk pedestal, file drawer'], ['Desk pedestal, file drawer', { gap: 36, over: true }], ['Files over doors'], ['Office hutch', { W: 72 }]], { top: true });
set('Kids', 'Homework wall', 102, [['Kids bookcase', { W: 30, H: 60 }], ['Desk pedestal, door', { H: 26 }], ['Desk pedestal, door', { gap: 36, over: true, H: 26 }], ['Mail sorter', { W: 72 }]], { top: true, note: 'A lower desk between cabinets, with a bookcase beside it.' });
set('Kids', 'Playroom wall', 126, [['Toy cubbies, tall', { W: 42 }], ['Reading bench', { W: 42 }], ['Toy cubbies, tall', { W: 42 }]]);
set('Garage and shop', 'Garage storage wall', 144, many(4, 'Garage cabinet', {}));
set('Garage and shop', 'Garage wall with bench', 132, [['Garage cabinet'], ['Bench cabinet, drawers and doors'], ['Garage cabinet'], ['Garage wall cabinet', { W: 30 }], ['Garage wall cabinet', { W: 30 }]], { top: true });
set('Garage and shop', 'Shop wall', 132, [['Tool drawers, wide'], ['Bench cabinet, drawers and doors'], ['Tool drawers, wide'], ['Garage wall cabinet', { W: 30 }], ['Cordless tool station'], ['Hardware bins'], ['Garage wall cabinet', { W: 30 }]], { top: true });
set('Garage and shop', 'Miter saw station', 132, [['Miter saw side cabinet'], ['Miter saw side cabinet', { gap: 36 }], ['Garage wall cabinet, wide', { W: 48 }], ['Garage wall cabinet, wide', { W: 48, gap: 36 }]], { top: true, note: 'The saw sits lower, in the middle, so its table lines up with the tops.' });

// The cabinets of a whole wall, ready to go into a job. from is the first wall it uses.
Cab.expand = (s, look, from) => s.items.map(([n, o, w]) => { const { cat, sec, note, ...l } = LIB.find(x => x.name === n); return JSON.parse(JSON.stringify({ back: 'flat', qty: 1, gap: 0, ...look, ...l, ...o, wall: (from | 0) + (w | 0) })); });
// Cabinets placed before rods, hooks, casters, file rails and hook boards were counted have a reminder in their place. Swap it for the real thing.
const old = Cab.upgrade, shape = c => JSON.stringify((c.bays || []).map(q => q.rows.map(r => r.t)));
Cab.upgrade = c => {
  old(c); if (/board is not in the cut list/.test(c.tip || '') && c.type === 'upper') { c.board = true; delete c.tip; return c; }
  if (!/not in the hardware list|^Add hanging file rails/.test(c.tip || '')) return c; const l = LIB.find(x => x.name === c.name && shape(x) === shape(c)); if (!l) return c;
  l.bays.forEach((q, i) => q.rows.forEach((r, n) => { ['rod', 'file'].forEach(k => { if (r[k]) c.bays[i].rows[n][k] = 1; }); })); if (l.hooks) c.hooks = l.hooks; if (l.casters) c.casters = l.casters; if (l.tip) c.tip = l.tip; else delete c.tip; return c;
};
// Where every build belongs: room, then section, in the order they show. The first place a name is listed is its home.
// A build can be listed again in another room where someone would look for it. The tests fail if one is missing or misspelled.
const SHELF = {
  Kitchen: {
    'Base cabinets': 'Drawer over door|Drawer over two doors|Two drawers, two doors|Three doors, three drawers|Two drawers over a door|Two drawers over doors|Single full door|Full-height doors|Doors beside drawers|Doors both sides of drawers|Shallow base, two doors|Mixer base|Baking center',
    'Drawer bases': 'Three drawers|Four drawers|Five drawers|Narrow drawer stack|Pots and pans|Two deep drawers|Utensils over pots|Four drawers, wide|Three drawers, extra wide|Two shallow, two deep|Double drawer stack|Triple drawer stack|Drawers around an open space|Bread and snack drawers|Shallow base, drawers',
    'Sink bases': 'Sink base|Sink base, full doors|Small sink base|Bar sink base|Extra-wide sink base|Apron sink base|Sink with side door|Sink with drawer stack|Sink with trash pull-out|Sink with drawers both sides',
    'Cooktop and microwave': 'Cooktop over drawers|Cooktop over doors|Pull-outs both sides of the range|Microwave base|Microwave over two drawers',
    'Trash and pull-outs': 'Trash pull-out|Trash pull-out under a drawer|Two-bin recycling center|Narrow pull-out|Pull-out pantry shelves|Pull-out beside doors',
    'Open shelves, trays and wine': 'Open shelves|Drawer over open shelves|Open shelves beside doors|Cookbook end shelves|Tray and baking sheet slots|Tray slots behind a door|Drawer over tray slots|Wine cubbies|Wine cubbies over doors',
    'Islands': 'Island, drawers and doors|Island, all drawers|Island, trash and drawers|Island, microwave and drawers|Island, shelves on one end|Island sink and drawers|Island cooktop|Island back shelves|Island back cabinets|Rolling island',
    'Wall cabinets': 'Single door|Two doors|Two doors, medium height|Single door, taller|Two doors, 42 tall|Three doors|Four doors|Stacked doors|Glass-style stacked doors|Over the range|Over the range with side doors|Over the fridge|Over the fridge, two pairs|Microwave shelf under doors|Doors over spice drawers|Spice cabinet',
    'Open wall shelves': 'Open wall shelves|Open end shelves|Long box shelf|Mug and coffee shelves|Doors over open cubby|Doors over two open shelves|Doors with open middle|Cubbies over doors|Plate rack|Wine cubbies, wall',
    'Pantries and tall cabinets': 'Pantry, two sections|Pantry with drawers|Pantry with pull-out below|Narrow pull-out pantry|Pantry, four wide doors|Pantry, shallow|Pantry, open top|Pantry with counter space|Oven tower|Double oven tower|Oven and microwave tower|Small appliance tower|Coffee tower|Wine and glass tower|Broom closet|Broom closet with shelves',
    'Corner cabinets': 'L-shaped corner base|L-shaped corner base, open|Blind corner base|L-shaped corner wall|L-shaped corner wall, taller|L-shaped corner wall, open|Blind corner wall|Blind corner wall, taller|L-shaped corner pantry',
    'Round and oval tables': 'Round pedestal table|Bistro table for two|Small round pedestal table|Large round pedestal table|Round table with tapered legs|Round mid-century table|Oval double pedestal table|Oval farmhouse table',
    'Farmhouse and trestle tables': 'Farmhouse table|Large farmhouse table|Farmhouse table with square legs|X-base farmhouse table|Harvest table with drop leaves|Wedged trestle table|Farmhouse trestle table|Banquette trestle table',
    'Shaker and modern tables': 'Shaker table|Shaker table for six|Parsons table|Mid-century table|Rounded-end table|Slab-end table|Hairpin-leg table',
    'Small kitchen tables': 'Drop-leaf table|Square table for four|Narrow kitchen table|Wall-side breakfast table',
    'Counter-height and work tables': 'Counter-height farmhouse table|Counter-height round table|Bar-height trestle table|Kitchen work table',
    'Benches and banquettes': 'Farmhouse bench|X-base bench|Trestle bench|Shaker bench|Mid-century bench|Slab-end bench|Counter-height bench|Banquette bench, drawers|Banquette bench, doors|Banquette bench, open cubbies'
  },
  'Dining room': {
    'Dining tables': 'Large farmhouse table|Farmhouse table|Farmhouse trestle table|X-base farmhouse table|Wedged trestle table|Harvest table with drop leaves|Oval double pedestal table|Rounded-end table|Large round pedestal table|Round pedestal table|Shaker table for six|Mid-century table|Parsons table|Slab-end table',
    'Dining benches': 'Farmhouse bench|X-base bench|Trestle bench|Shaker bench|Mid-century bench|Slab-end bench',
    'Sideboards and cabinets': 'Sideboard|Buffet with center drawers|China cabinet|Bar cabinet|Wine and glass tower|Display cabinet'
  },
  Bathroom: {
    'Vanities': 'Vanity sink|Powder room vanity|Vanity, one door and drawers|Vanity, false front and drawers|Vanity, drawers one side|Vanity, drawers both sides|Vanity, doors over a drawer|Vanity with open shelf|Accessible-height vanity|Vessel sink vanity|Vessel sink vanity, open shelf',
    'Vanities with U-shaped drawers': 'Vanity, all drawers|Vanity, two U drawers|Vanity, all drawers, wide|Vanity, U drawers and side stack',
    'Double vanities': 'Double vanity|Double vanity, all drawers|Double vanity, center tower base',
    'Beside the vanity': 'Narrow vanity pull-out|Hamper pull-out|Makeup counter drawers|Counter tower',
    'Linen towers': 'Linen tower|Linen tower, two doors|Linen tower, open middle|Linen tower with hamper',
    'On the wall': 'Medicine cabinet|Over the toilet|Bath wall cubbies'
  },
  Laundry: {
    'Base cabinets': 'Laundry sink base|Hamper sorter, two pull-outs|Hamper sorter, three pull-outs|Folding counter, drawers and doors|Basket shelves, low',
    'Wall cabinets': 'Over the washer and dryer|Laundry wall, doors over a rod|Laundry open shelf box',
    'Tall cabinets': 'Laundry supply tower|Basket tower|Hanging and folding tower|Utility cabinet|Cleaning closet|Broom closet|Broom closet with shelves'
  },
  'Mudroom and entry': {
    'Lockers': 'One locker|Two lockers|Three lockers|Four lockers|Three lockers with drawers|Lockers with doors|Coat closet',
    'Benches': 'Shoe bench|Bench with cubbies|Bench with drawers|Boot and glove bench|Bench seat',
    'Shoes and bags': 'Shoe cabinet|Shoe cubbies|Backpack cubbies',
    'On the wall and in the hall': 'Hat and glove cubbies|Cubbies with doors|Mail and key cubbies|Hall console|Console table'
  },
  Closet: {
    'Closet systems': 'Double hang|Long hang|Double hang and shelves|Long hang over drawers|Shelves over drawers|Closet shelves|Drawer tower|Shoe tower|Purse and hat cubbies|Closet center unit|Kids closet',
    'Wardrobes': 'Wardrobe, two doors|Wardrobe over drawer|Wardrobe, hang and shelves|Wardrobe, four doors',
    'Closet islands': 'Closet island, drawers|Closet island, drawers and shoes'
  },
  'Living room': {
    'TV and media': 'TV console|TV console, drawers and open|TV console, four doors|TV console, long and low|TV console, tall|Stereo and media tower|Record console|Record cubes',
    'Bookcases': 'Low bookcase|Narrow bookcase|Bookcase|Wide bookcase|Three-wide bookcase|Paperback shelves|Staggered shelves|Bookcase with doors|Bookcase, doors and drawer|Bookcase over drawers|Two-wide over doors|Three-wide over doors|L-shaped corner bookcase|Display cabinet',
    'Cube shelves': 'Cube shelves, two by two|Cube shelves, four by two|Cube shelves, three by three|Cube shelves, four by four|Cube shelves, five by five',
    'Coffee and side tables': 'Coffee table|Side table|End table|Console table',
    'Window seats and cabinets': 'Window seat, drawers|Window seat, doors|Window seat, open cubbies|Fireplace side cabinet|Game and puzzle cabinet'
  },
  Bedroom: {
    'Dressers and chests': 'Dresser|Nine-drawer dresser|Dresser, small drawers on top|Dresser with doors|Tall dresser|Narrow chest, six drawers',
    'Nightstands': 'Nightstand|Nightstand, two drawers|Nightstand, three drawers|Nightstand with door|Bedside tower',
    'Beds and blankets': 'Bed base drawers|Headboard shelves|Blanket shelves',
    'Wardrobes': 'Wardrobe, two doors|Wardrobe over drawer|Wardrobe, hang and shelves|Wardrobe, four doors'
  },
  Kids: {
    'Toys and play': 'Toy cubbies|Toy cubbies, tall|Toy cubbies over drawers|Toy cabinet with doors|Classroom cubbies|Kids table|Round kids table|Art supply drawers',
    'Books and homework': 'Kids bookcase|Reading bench|Kids desk',
    'Clothes and nursery': 'Kids wardrobe|Kids closet|Dress-up closet|Changing table dresser'
  },
  Office: {
    'Desks': 'Simple desk|Small desk|H-frame desk|Panel-leg desk|Desk with side shelves|Desk with shelves on the left|Long wall desk|Standing-height desk|Two-player desk, loop legs|Two-player desk, panel legs|Three-person desk|Kids desk',
    'Craft and sewing tables': 'Craft table|Sewing table|Trestle table',
    'Desk pedestals': 'Desk pedestal, three drawers|Desk pedestal, file drawer|Desk pedestal, door|Computer tower cubby',
    'Files and supplies': 'File cabinet, two drawers|Lateral file|Files over doors|Printer cabinet|Paper and supply drawers|Supply cabinet|Credenza',
    'Wall units and hutches': 'Office storage wall unit|Office hutch|Mail sorter'
  },
  'Garage and shop': {
    'Workbenches and shop tables': 'Workbench|Heavy workbench|Assembly table|Outfeed table|Potting bench',
    'Tool cabinets': 'Shop drawer cabinet|Tool drawers, wide|Tool drawers, two stacks|Bench cabinet, drawers and doors|Miter saw side cabinet|Router table cabinet|Outfeed cabinet|Drill press cabinet|Scrap and cutoff bins',
    'Rolling carts': 'Rolling tool stand|Rolling drawer cart|Rolling shop cart',
    'Tall garage storage': 'Garage cabinet|Garage cabinet, four doors|Garage cabinet, shallow|Yard tool closet|Sports gear cabinet|Paint and finish cabinet|Tote shelves|Tote shelf base',
    'On the wall': 'Garage wall cabinet|Garage wall cabinet, wide|Cordless tool station|Hardware bins|Clamp and jig cabinet'
  }
};
// Cab.SHELF: [{ room, name, items }]. Every build also gets its home room and section, and the library is put in that order.
Cab.SHELF = []; Cab.CATS = Object.keys(SHELF);
for (const room of Cab.CATS) for (const name in SHELF[room]) Cab.SHELF.push({ room, name, items: SHELF[room][name].split('|').map(n => {
  const l = LIB.find(x => x.name === n); if (!l) throw Error('The library has no ' + n); if (!l.sec) { l.cat = room; l.sec = name; } return l; }) });
{ const at = new Map(Cab.SHELF.flatMap(s => s.items).reverse().map((l, i, a) => [l, a.length - i])); LIB.sort((a, b) => (at.get(a) || 1e9) - (at.get(b) || 1e9)); }
})(typeof window === 'undefined' ? globalThis.Cab : window.Cab);
