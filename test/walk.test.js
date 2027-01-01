const test = require('node:test'), a = require('node:assert'), W = require('../walk.js');
test('편람 113쪽의 20m 보기: 일반 27초, 교통약자 36초', () => { a.equal(W.need(20, 1, 7), 27); a.equal(W.need(20, .7, 7), 36); });
test('국토교통부 고시의 보기: 18m에 30초는 1.20, 31m에 35초는 0.92', () => {
  a.equal((30 / W.need(18, 1, 7)).toFixed(2), '1.20'); a.equal((35 / W.need(31, 1, 7)).toFixed(2), '0.92'); });
test('진입 4초로 보면 30m는 34초', () => a.equal(W.need(30, 1, 4), 34));
test('판정이 시간에 따라 한 방향으로만 바뀐다', () => {
  const rank = { short: 0, edge: 1, low: 2, ok: 3 };
  for (const p of ['general', 'zone']) for (let L = 3; L <= 60; L += .5) { let b = 0;
    for (let g = 5; g <= 120; g += .5) { const r = rank[W.judge(L, g, p).verdict]; a.ok(r >= b, `${p} ${L} ${g}`); b = r; } a.equal(b, 3); } });
test('짧다고 하면 편람의 가장 짧은 값보다 정말 짧다', () => {
  for (let L = 3; L <= 60; L += .7) for (let g = 5; g <= 120; g++) for (const [p, v] of [['general', 1], ['zone', .7]])
    if (W.judge(L, g, p).verdict === 'short') a.ok(g < L / v + 4); });
test('필요한 빠르기로 걸으면 꼭 맞게 닿는다', () => {
  for (const [L, g] of [[20, 24], [31, 35], [12.5, 15]]) { const v = W.pace(L, g); a.ok(Math.abs(W.reach(L, g, v).left) < 1e-9); a.ok(W.reach(L, g, v * .9).left > 0); }
  a.equal(W.pace(20, 4), Infinity); a.equal(W.reach(20, 3, 1).at, 0); });
const P = require('../places.js'), fs = require('node:fs'), path = require('node:path');
const page = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), readme = fs.readFileSync(path.join(__dirname, '..', 'README.md'), 'utf8');
test('재 볼 만한 곳은 모두 기준보다 1초 넘게 짧고 우리나라 안에 있다', () => { let n = 0;
  for (const [k, t] of Object.entries(P)) { a.ok(t.p.length <= t.n / 2, k); for (const [w, la, lo, L, g] of t.p) { n++; a.ok(w && g < L + 3.1, `${k} ${w}`); a.ok(la > 33 && la < 39 && lo > 124 && lo < 132); } }
  a.ok(readme.includes(`${n}곳`)); });
test('페이지와 README의 표가 같다', () => {
  const r = [...readme.matchAll(/^\| (\d+\S*m(?: 이상)?) \| ([\d,]+) \| ([\d.]+)% \| ([\d.]+)% \|$/gm)], h = [...page.matchAll(/<tr><td>(\d[^<]*)<\/td><td>([\d,]+)<\/td><td>([\d.]+)%<\/td><td>(\d+)%<\/td>/g)];
  a.equal(r.length, 6); a.equal(h.length, 6);
  r.forEach((x, i) => { a.equal(x[1], h[i][1]); a.equal(x[2], h[i][2]); a.ok(Math.abs(x[3] - h[i][3]) <= .51); a.ok(Math.abs(x[4] - h[i][4]) <= .51); });
  a.equal(r.reduce((s, x) => s + +x[2].replace(',', ''), 0), 5400); });
