"""Build a compact exoplanet snapshot from the Open Exoplanet Catalogue CSV table (MIT-licensed).
Usage: python3 -I scripts/exoplanets.py <input.csv> <output.json>"""
import csv, json, sys
from collections import Counter

def num(v):
    try:
        x = float(v)
        return x if x > 0 else None
    except (TypeError, ValueError):
        return None

def build(rows):
    methods, years, points, total = Counter(), Counter(), [], 0
    for r in rows:
        if not r.get('list', '').startswith('Confirmed planets'):
            continue
        total += 1
        m = (r.get('discoverymethod') or 'unknown').strip() or 'unknown'
        m = {'RV': 'radial velocity'}.get(m, m)
        methods[m] += 1
        y = num(r.get('discoveryyear'))
        if y:
            years[int(y)] += 1
        a, mass = num(r.get('semimajoraxis')), num(r.get('mass'))
        if a and mass:
            points.append([round(a, 4), round(mass, 5), m])
    step = max(1, len(points) // 900)
    return {'total': total, 'methods': dict(methods.most_common()), 'years': dict(sorted(years.items())),
            'withAxisAndMass': len(points), 'points': points[::step]}

if __name__ == '__main__':
    with open(sys.argv[1], newline='', encoding='utf-8') as f:
        out = build(csv.DictReader(f))
    with open(sys.argv[2], 'w') as f:
        json.dump(out, f, separators=(',', ':'))
    print(out['total'], out['methods'], out['withAxisAndMass'], len(out['points']))
