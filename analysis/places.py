"""기록에서 초록불이 기준의 가장 짧은 시간(길이+4초)보다 짧게 적힌 곳을 시군구별로 모아 places.js에 적는다.
  python places.py 받은파일.json"""
import collections, json, math, re, sys
def num(x):
    try: return float(x)
    except (TypeError, ValueError): return None
D = json.load(open(sys.argv[1], encoding='utf8')); D = D['records'] if isinstance(D, dict) else D
out, date, all_, seen, bad = collections.defaultdict(list), {}, collections.Counter(), set(), collections.Counter()
for r in D:
    L, g, a, o = (num(r.get(k)) for k in ('횡단보도연장', '녹색신호시간', '위도', '경도'))
    if r.get('보행자신호등유무') != 'Y' or not L or not g or not 4 <= L <= 45 or not 8 <= g <= 120: continue
    c, k = r['제공기관명'], (r['제공기관명'], r['위도'], r['경도'], L, g)
    if k in seen: continue
    seen.add(k); all_[c] += 1; date[c] = max(date.get(c, ''), r['데이터기준일자'])
    if g + 1 >= L + 4: continue  # 1초 안쪽의 차이는 넣지 않는다
    if not a or not o or not (33 < a < 39 and 124 < o < 132): bad[c] += 1; continue
    where = re.sub(r'\s+', ' ', (r.get('소재지도로명주소') or r.get('소재지지번주소') or r.get('도로명') or '').strip())
    where = re.sub(r'^.*?' + re.escape(c.split()[-1]) + r'\s*', '', where) or (r.get('도로명') or '').strip() or '주소 없음'
    out[c].append([where, round(a, 5), round(o, 5), round(L, 1), round(g)])
for v in out.values(): v.sort(key=lambda p: p[4] - p[3])
skip = [c for c in out if len(out[c]) > all_[c] / 2]  # 절반 넘게 짧으면 다르게 적은 것으로 보고 싣지 않는다
js = {c: {'d': date[c], 'n': all_[c], 'p': out[c]} for c in sorted(all_) if out[c] and c not in skip}
open('places.js', 'w', encoding='utf8', newline='\n').write('const PLACES=' + json.dumps(js, ensure_ascii=False, separators=(',', ':')) + ';\nif(typeof module!=="undefined")module.exports=PLACES;\n')
sys.stdout.reconfigure(encoding='utf8')
print('뺀 곳', skip, '모두', sum(len(v['p']) for v in js.values()))
for c, v in js.items(): print(c, v['d'], v['n'], len(v['p']), '좌표 없음', bad[c], v['p'][:2])
