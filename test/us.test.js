const test = require('node:test'), a = require('node:assert'), U = require('../us.js');
test('CDOT rounds 28.23 seconds up to 29', () => a.equal(U.check(28.23 * 3.5, 7, 20, 3).need.clear, 29));
test('the two MUTCD checks: 70 ft needs 20 s to clear and 26 s in all', () => { const r = U.check(70, 7, 17, 3); a.deepEqual(r.need, { clear: 20, total: 26 }); a.equal(r.verdict, 'ok'); });
test('enough to clear but not enough from the push button', () => { const r = U.check(105, 4, 27, 3); a.equal(r.parts.clear, 'ok'); a.equal(r.parts.total, 'short'); a.equal(r.verdict, 'short'); });
test('an untimed solid hand never gives a flat "short" when a usual one could fix it', () => {
  for (let L = 20; L <= 200; L += 3) for (let f = 3; f <= 50; f++) { const r = U.check(L, 7, f, null);
    if (r.verdict === 'short') a.equal(U.check(L, 7, f, 7).verdict === 'ok', false);
    if (r.verdict === 'depends') { a.ok(r.solidNeeded > 2); a.equal(U.check(L, 7, f, r.solidNeeded).verdict, 'ok'); a.notEqual(U.check(L, 7, f, r.solidNeeded - 1).verdict, 'ok'); } } });
test('a slower design speed always asks for at least as much time', () => { for (let L = 20; L <= 200; L += 7) { const x = U.check(L, 7, 20, 3).need, y = U.check(L, 7, 20, 3, 3).need, z = U.check(L, 7, 20, 3, 2.5).need; a.ok(y.clear >= x.clear && y.total >= x.total && z.clear >= y.clear && z.total >= y.total); } });
