// MUTCD 11th Edition with Revision 1 (December 2025), Section 4I.06, paragraphs 4, 7, 10, 11 and 14
(function (root) {
  const V = { clear: 3.5, total: 3 }, BACK = 6, WALK = 7, BUFFER = 2, BUFFER_MAX = 8; // a yellow and red clearance longer than this is unusual
  const up = x => Math.ceil(x - 1e-9);
  // L feet, walk / flash / solid seconds. solid = null when nobody has timed it
  function check(L, walk, flash, solid, v = V.clear) {
    const need = { clear: up(L / v), total: up((L + BACK) / Math.min(V.total, v)) }, b = solid == null ? BUFFER : solid;
    const have = { clear: flash + b, total: walk + flash + b }, r = {};
    for (const k of ['clear', 'total']) r[k] = have[k] >= need[k] ? 'ok' : solid == null && have[k] - BUFFER + BUFFER_MAX >= need[k] ? 'depends' : have[k] >= need[k] - 1 ? 'edge' : 'short';
    const order = ['short', 'depends', 'edge', 'ok'], worst = order.find(x => r.clear === x || r.total === x);
    return { need, have, parts: r, verdict: worst, solidNeeded: Math.max(need.clear - flash, need.total - walk - flash) };
  }
  root.US = { V, BACK, WALK, BUFFER, check };
  if (typeof module !== 'undefined') module.exports = root.US;
})(typeof window !== 'undefined' ? window : globalThis);
