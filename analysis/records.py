"""전국횡단보도표준데이터(공공데이터포털 15028201)에서 길이와 초록불 시간이 함께 적힌 곳을 편람의 식과 견준다.
  python records.py 받은파일.json   (포털의 JSON 내려받기. 화면에서 받는 것은 5만 건까지)"""
import collections, json, statistics, sys
def num(x):
    try: return float(x)
    except (TypeError, ValueError): return None
D = json.load(open(sys.argv[1], encoding='utf8')); D = D['records'] if isinstance(D, dict) else D
seen, W = set(), collections.defaultdict(list); both = 0
for r in D:
    L, g = num(r.get('횡단보도연장')), num(r.get('녹색신호시간'))
    if r.get('보행자신호등유무') != 'Y' or not L or not g: continue
    both += 1; k = (r['제공기관명'], r['위도'], r['경도'], L, g)
    if k in seen or not 4 <= L <= 45 or not 8 <= g <= 120: continue  # 겹친 줄과 적은 값이 이상한 줄
    seen.add(k); W[r['제공기관명']].append((L, g))
EXACT = [c for c, x in W.items() if len(x) >= 100 and sum(abs(g - L - 7) <= .5 for L, g in x) / len(x) > .5]
ODD = [c for c, x in W.items() if sum(g + .5 < L + 4 for L, g in x) / len(x) > .5]
def line(name, x):
    n = len(x); print(f'{name}\t{n}\t{sum(g + .5 < L + 4 for L, g in x) / n:.1%}\t{sum(g + .5 < L / .7 + 4 for L, g in x) / n:.1%}\t{statistics.median(g - L for L, g in x):.1f}')
sys.stdout.reconfigure(encoding='utf8')
print(f'{len(D)}줄, 길이와 시간이 함께 있는 {both}줄, 추린 뒤 {sum(map(len, W.values()))}곳, 시군구 {len(W)}곳')
print('식(길이+7초)과 거의 모두 같아 재어 적은 값인지 알 수 없는 곳:', *(f'{c} {len(W[c])}곳' for c in EXACT))
print('절반 넘게 짧아 깜빡이는 시간을 빼는 등 다르게 적은 것으로 보이는 곳:', *(f'{c} {len(W[c])}곳' for c in ODD))
print('이름\t곳\t길이+4초보다 짧음\t1초에 0.7m로는 모자람\t초록불-길이(가운데값)')
X = [p for c, x in W.items() if c not in EXACT + ODD for p in x]; line('모두', [p for x in W.values() for p in x]); line('위의 곳을 뺀 것', X)
for a, b in ((4, 10), (10, 15), (15, 20), (20, 25), (25, 30), (30, 46)): line(f'{a}~{b}m', [p for p in X if a <= p[0] < b])
med = lambda n: statistics.median(L for r in D if num(r.get('차로수')) == n and (L := num(r.get('횡단보도연장'))) and 3 <= L <= 60)
print('차로 수마다 길이의 가운데값:', {n: med(n) for n in range(2, 11)})
