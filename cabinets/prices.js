// Prices looked up at real stores. Nothing here is a guess. To refresh: look each one up again, change `paid` and the date,
// and add the price it replaces to `was`, so saved jobs that never had their own price move to the new one.
(function () {
const HD = 'Home Depot', LO = 'Lowe’s', TP = 'Toledo Plywood, online', { DEF } = Cab;
// Boards are counted by real width, so a 1x6x8 is 5.5 x 96 / 144 board feet
const BF = 5.5 * 96 / 144;
// id: [paid, how many that buys, store, what it is, earlier prices this app shipped with]
const LIB = {
  birch34: [105, 1, HD, 'PureBond birch', [75]], maple34: [90.68, 1, LO, 'CorryCabinet maple', [85]], shop34: [49.77, 1, HD, 'Cabinet-grade plywood', [45]],
  mel34: [49.62, 1, HD, 'White melamine panel', [45]], mel58: [35.95, 1, TP, 'White both sides. Not found at the two local stores', [38]], melb34: [49.95, 1, TP, 'Black both sides. Not found at the two local stores', [55]], mdf34: [49.98, 1, HD, 'UltraStock MDF', [42]],
  birch12: [80.38, 1, HD, 'PureBond birch', [55]], mdf12: [45, 1, HD, 'UltraStock MDF', [32]],
  birch14: [50.38, 1, HD, 'PureBond birch', [32]], maple14: [37.48, 1, LO, 'CorryCabinet maple', [38]], mdf14: [23.78, 1, 'Discount Builders Supply, online', 'MDF panel. Not found at the two local stores', [20]], hb14: [29.95, 1, TP, 'White melamine panel, both sides. Not found at the two local stores', [22]],
  hard: [31.15, BF, HD, 'Poplar board. Maple and red oak cost about twice as much', [7]], pine34: [13.58, BF, HD, 'Premium whitewood board', [3.5]],
  p2x4: [4.25, 1, LO, 'Kiln-dried stud. Home Depot was the same', [4]], p2x6: [9.52, 1, LO, 'Kiln-dried southern yellow pine', [7]], p2x8: [10.52, 1, LO, 'Kiln-dried southern yellow pine', []]
};
// Hardwood for tables, by the board foot: [4/4, 6/4, 8/4]. All surfaced on two sides, in random widths. Shipping is extra.
const WS = 'Woodworkers Source, online', BFT = { ro: [5.99, 6.49, 6.99], wo: [9.99, 12.99, 16.99], hm: [8.99, 9.99, 11.99], ch: [8.99, 9.49, 9.99], wa: [18.99, 19.99, 21.99], po: [4.99, 5.99, 6.99] };
for (const w in BFT) [4, 6, 8].forEach((t, i) => LIB[w + t] = [BFT[w][i], 1, WS, `${t}/4, surfaced two sides, random widths, by the board foot`, []]);
const HW = {
  pHinge: [34.82, 10, HD, 'Everbilt concealed, 10 in a pack', [4]], pSlide: [56.2, 4, HD, 'Everbilt full extension, 4 pairs in a pack. One pair alone is $21', [18]], pPull: [25.15, 10, LO, 'Franklin Brass bar pulls, 10 in a pack, lowest-priced finish', [5]],
  pPin: [5.98, 20, LO, 'Hillman, 20 in a pack', [.1]], pDom: [25, 190, 'Hartville Hardware, online', 'Festool beech 6 × 40, 190 in a pack', [.15]], pClip: [4.99, 8, 'Rockler, online', 'Tabletop fasteners, 8 in a pack, regular price', [.6]],
  pRod: [35.48, 8, LO, 'Project Source metal rod', [2.5]], pCup: [4.98, 1, LO, 'Project Source supports, 2 in a pack', [4]], pHook: [3.98, 1, LO, 'Reliabilt wall hook', [4]],
  pCaster: [25.32, 4, 'Lowe’s, online only', 'Spacelead locking, 4 in a set, on sale', [8]], pFile: [6.16, 1, 'Woodworker’s Hardware, online', 'Two aluminum file bars. Brackets are extra', [10]], pBand: [10.98, 25, LO, 'Project Source iron-on roll', [.3]],
  pLeaf: [5.99, 1, 'Woodcraft, online', 'JG Edelen steel drop leaf hinges, one pair with screws', []], pSup: [13.99, 1, 'Woodcraft, online', 'Wood Technology 8 inch spring supports, one pair with screws', []], pHair: [66.99, 1, 'Woodcraft, online', 'WoodRiver two-rod steel legs, 28 inch, black, set of four', []]
};
const each = ([paid, n]) => Math.round(paid / n * 100) / 100, PRICES = { date: '2026-12-26', lib: {}, hw: {} };
for (const [to, from] of [['lib', LIB], ['hw', HW]]) for (const k in from) PRICES[to][k] = { price: each(from[k]), paid: from[k][0], per: from[k][1], store: from[k][2], what: from[k][3], was: from[k][4] };
// Other sizes seen at the same store: one pair of slides alone, and a pair of 32 inch file bars
PRICES.hw.pSlide.single = 21; PRICES.hw.pFile.long = 7.94;
const names = {}; DEF.lib.forEach(m => { names[m.id] = m.name; m.price = PRICES.lib[m.id].price; });
for (const k in HW) DEF[k] = PRICES.hw[k].price;
DEF.priced = PRICES.date;
// The store price behind a material, unless it was renamed into something else
const storeOf = m => names[m.id] === m.name ? PRICES.lib[m.id] : undefined;
// Every price in these settings that has a store price: [store entry, price now, set it]
const priced = S => [...S.lib.map(m => [storeOf(m), m.price, v => m.price = v]), ...Object.keys(HW).map(k => [PRICES.hw[k], S[k], v => S[k] = v])].filter(a => a[0]);
// Move prices nobody changed to the current ones. `from` is the price date the job was saved with.
function freshPrices(S, from) { if (from !== PRICES.date) priced(S).forEach(([p, now, set]) => { if (p.was.includes(now)) set(p.price); }); S.priced = PRICES.date; }
const ownPrices = S => priced(S).filter(([p, now]) => p.price !== now), useStore = S => ownPrices(S).forEach(([p, , set]) => set(p.price));
Object.assign(Cab, { PRICES, storeOf, freshPrices, ownPrices, useStore });
})();
