import { useState } from 'react';
import { useLang } from '../i18n';

/* Validated for colour-vision deficiency and contrast on #0B1328. Assigned in fixed order. */
export const SERIES = ['#3987e5', '#c98500', '#9085e9'];

const fmt = (v: number) => (Math.abs(v) >= 1000 ? `${+(v / 1000).toFixed(1)}k` : `${+v.toFixed(Math.abs(v) < 1 ? 2 : 1)}`);

function ticks(max: number, n = 4) {
  if (max <= 0) return [0, 1];
  const raw = max / n, mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map(m => m * mag).find(s => s >= raw)!;
  return Array.from({ length: Math.ceil(max / step - 1e-9) + 1 }, (_, i) => +(i * step).toFixed(10));
}

export interface Series { name: string; values: number[]; dashed?: boolean }

export function DataTable({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  const { tr } = useLang();
  return (
    <details className="datatable">
      <summary>{tr('Show as table', 'Tampilkan sebagai tabel')}</summary>
      <div className="scroll"><table><thead><tr>{head.map(h => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={typeof c === 'number' ? 'num' : undefined}>{c}</td>)}</tr>)}</tbody></table></div>
    </details>
  );
}

export function LineChart({ x, series, label, xTitle, yTitle, table = true, height = 220 }: { x: (string | number)[]; series: Series[]; label: string; xTitle?: string; yTitle?: string; table?: boolean; height?: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 560, H = height, L = 46, R = 28, T = 10, B = 28;
  const all = series.flatMap(s => s.values);
  const lo = Math.min(0, ...all);
  const yt = ticks(Math.max(...all, 0) - lo);
  const hi = lo + yt[yt.length - 1];
  const px = (i: number) => L + (i / Math.max(1, x.length - 1)) * (W - L - R);
  const py = (v: number) => T + (1 - (v - lo) / (hi - lo || 1)) * (H - T - B);
  const every = Math.ceil(x.length / 6);
  return (
    <figure className="chart">
      {series.length > 1 && <ul className="legend">{series.map((s, i) => <li key={s.name}><i style={{ borderTop: `2px ${s.dashed ? 'dashed' : 'solid'} ${SERIES[i]}` }} />{s.name}</li>)}</ul>}
      {yTitle && <span className="axis-title">{yTitle}</span>}
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} tabIndex={0}
        onPointerMove={e => { const b = e.currentTarget.getBoundingClientRect(); const u = ((e.clientX - b.left) / b.width) * W; setHover(Math.max(0, Math.min(x.length - 1, Math.round(((u - L) / (W - L - R)) * (x.length - 1))))); }}
        onPointerLeave={() => setHover(null)}
        onKeyDown={e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); setHover(h => Math.max(0, Math.min(x.length - 1, (h ?? 0) + (e.key === 'ArrowRight' ? 1 : -1)))); } }}>
        {yt.map(t => <g key={t}><line x1={L} x2={W - R} y1={py(lo + t)} y2={py(lo + t)} className="grid" /><text x={L - 6} y={py(lo + t) + 4} textAnchor="end" className="tick">{fmt(lo + t)}</text></g>)}
        {x.map((v, i) => i % every === 0 && <text key={i} x={px(i)} y={H - 10} textAnchor="middle" className="tick">{v}</text>)}
        {series.map((s, i) => <polyline key={s.name} points={s.values.map((v, j) => `${px(j)},${py(v)}`).join(' ')} fill="none" stroke={SERIES[i]} strokeWidth={2} strokeDasharray={s.dashed ? '6 5' : undefined} />)}
        {hover !== null && <g><line x1={px(hover)} x2={px(hover)} y1={T} y2={H - B} className="cross" />{series.map((s, i) => <circle key={s.name} cx={px(hover)} cy={py(s.values[hover])} r={4} fill={SERIES[i]} stroke="#0B1328" strokeWidth={2} />)}</g>}
      </svg>
      {xTitle && <span className="axis-title end">{xTitle}</span>}
      <p className="readout" role="status">{hover !== null ? `${x[hover]}: ${series.map(s => `${series.length > 1 ? `${s.name} ` : ''}${+s.values[hover].toFixed(3)}`).join(', ')}` : '\u00a0'}</p>
      {table && <DataTable head={[xTitle ?? 'x', ...series.map(s => s.name)]} rows={x.map((v, i) => [v, ...series.map(s => +s.values[i].toFixed(3))])} />}
    </figure>
  );
}

/** Horizontal bars with the value written at the end of each. */
export function Bars({ items, label, format = fmt }: { items: { name: string; value: number; note?: string }[]; label: string; format?: (v: number) => string }) {
  const max = Math.max(...items.map(i => i.value), 1e-9);
  return (
    <ul className="bars" aria-label={label}>
      {items.map(i => (
        <li key={i.name} title={`${i.name}: ${i.value}${i.note ? `. ${i.note}` : ''}`}>
          <span>{i.name}</span>
          <span className="track"><i style={{ width: `${(i.value / max) * 78}%` }} /><b className="num">{format(i.value)}</b></span>
        </li>
      ))}
    </ul>
  );
}

/** Single-hue sequential heat map with the number in each cell. */
export function Heat({ labels, short, matrix, label, onPick, picked }: { labels: string[]; short: string[]; matrix: number[][]; label: string; onPick?: (i: number, j: number) => void; picked?: [number, number] | null }) {
  const max = Math.max(1, ...matrix.flat());
  return (
    <div className="scroll">
      <table className="heat" aria-label={label}>
        <thead><tr><th />{short.map((s, i) => <th key={s} title={labels[i]}>{s}</th>)}</tr></thead>
        <tbody>
          {matrix.map((row, i) => (
            <tr key={labels[i]}><th title={labels[i]}>{short[i]}</th>
              {row.map((v, j) => (
                <td key={j} style={{ background: v ? `rgba(57,135,229,${0.18 + 0.72 * (v / max)})` : 'transparent' }}>
                  <button type="button" aria-label={`${labels[i]} × ${labels[j]}: ${v}`} aria-pressed={!!picked && picked[0] === i && picked[1] === j} onClick={() => onPick?.(i, j)}>{v}</button>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
