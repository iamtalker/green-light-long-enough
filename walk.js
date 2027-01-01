// 경찰청 「교통신호기 설치·운영 업무편람」(2023) 112쪽: 보행 신호시간 = 초기진입시간(4~7초) + 횡단거리 ÷ 보행속도
(function (root) {
  const SPEED = { general: 1.0, zone: 0.7 }, ENTRY = { min: 4, usual: 7 };
  // 한국ITS학회논문지 19권 4호(2020)에서 잰 걸음. 느린 쪽은 하위 15% 값
  const WALKERS = [
    { name: '65세 미만, 보통', v: 1.28 }, { name: '65세 이상, 보통', v: 1.12 },
    { name: '65세 이상, 느린 편', v: 0.85 }, { name: '지팡이나 휠체어, 느린 편', v: 0.70 }];
  const up = x => Math.ceil(x - 1e-9);
  const need = (L, v, t) => up(t + L / v);
  // 손으로 잰 시간은 1초쯤 어긋날 수 있으므로 아래 끝에서 1초 안이면 '걸침'으로 둔다
  function judge(L, g, place) {
    const v = place === 'zone' ? SPEED.zone : SPEED.general, lo = need(L, v, ENTRY.min), hi = need(L, v, ENTRY.usual);
    return { v, lo, hi, verdict: g < lo - 1 ? 'short' : g < lo + 1 && g < hi ? 'edge' : g < hi ? 'low' : 'ok' };
  }
  // 초록불이 켜지고 t초 뒤에 들어선 사람이 빨간불이 될 때까지 간 거리와 남은 거리
  function reach(L, g, v, t = ENTRY.min) { const d = Math.min(L, Math.max(0, (g - t) * v)); return { at: d, left: L - d }; }
  const pace = (L, g, t = ENTRY.min) => g > t ? L / (g - t) : Infinity;
  root.Walk = { SPEED, ENTRY, WALKERS, need, judge, reach, pace };
  if (typeof module !== 'undefined') module.exports = root.Walk;
})(typeof window !== 'undefined' ? window : globalThis);
