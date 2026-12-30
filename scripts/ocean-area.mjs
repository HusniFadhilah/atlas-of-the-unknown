// Share of ocean area deeper than each Natural Earth contour, from the unsimplified GeoJSON.
// Uses the shoelace formula in a cylindrical equal-area projection (x = longitude, y = sin latitude).
// Usage: node scripts/ocean-area.mjs <dir with ne_*.geojson> <out file>
import { readFileSync, writeFileSync } from 'node:fs';
const [dir, out] = process.argv.slice(2);
const R = Math.PI / 180;
const ring = r => { let a = 0; for (let i = 0; i < r.length - 1; i++) { const x1 = r[i][0] * R, y1 = Math.sin(r[i][1] * R), x2 = r[i + 1][0] * R, y2 = Math.sin(r[i + 1][1] * R); a += x1 * y2 - x2 * y1; } return Math.abs(a / 2); };
const poly = p => ring(p[0]) - p.slice(1).reduce((s, h) => s + ring(h), 0);
const area = f => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')).features.reduce((s, { geometry: g }) => s + (!g ? 0 : g.type === 'Polygon' ? poly(g.coordinates) : g.coordinates.reduce((t, p) => t + poly(p), 0)), 0);
const sphere = 4 * Math.PI;
const ocean = sphere - area('ne_110m_land.geojson');
const layers = [[200, 'K_200'], [1000, 'J_1000'], [3000, 'H_3000'], [5000, 'F_5000'], [6000, 'E_6000']];
const rows = layers.map(([depth, k]) => ({ depth, share: Math.round((area(`ne_10m_bathymetry_${k}.geojson`) / ocean) * 1000) / 1000 }));
writeFileSync(out, JSON.stringify(rows));
console.log(rows, 'ocean share of globe', ocean / sphere);
