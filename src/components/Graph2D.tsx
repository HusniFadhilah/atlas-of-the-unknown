import { useMemo, useRef, useState } from 'react';
import type { Edge, Question } from '../data/schema';
import { STATUS_META, useLang } from '../i18n';
import { domainInfo } from '../data';
import type { Positions } from '../lib/graph';
import { shapePath } from './ui';
import type { MapProps } from './Galaxy3D';

export default function Graph2D({ nodes, edges, positions, selected, onSelect, size, opacity, color, path, label }: MapProps & { positions: Positions; nodes: Question[]; edges: Edge[] }) {
  const { x, tr } = useLang();
  const [view, setView] = useState({ k: 1, tx: 0, ty: 0 });
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const moved = useRef(0);
  const svg = useRef<SVGSVGElement>(null);
  const near = useMemo(() => new Set(selected ? edges.flatMap(e => (e.source === selected ? [e.target] : e.target === selected ? [e.source] : [])) : []), [edges, selected]);
  const onPath = new Set(path);
  const W = 520;
  const zoom = (f: number) => setView(v => { const k = Math.min(8, Math.max(0.6, v.k * f)); return { k, tx: (v.tx * k) / v.k, ty: (v.ty * k) / v.k }; });
  const unit = () => W / Math.min(svg.current!.clientWidth, svg.current!.clientHeight);

  const domains = [...new Set(nodes.map(n => n.domain))].map(d => {
    const pts = nodes.filter(n => n.domain === d).map(n => positions[n.id]).filter(Boolean);
    return { d, x: pts.reduce((s, p) => s + p[0], 0) / pts.length, y: Math.min(...pts.map(p => p[1])) - 14 };
  });

  return (
    <div className="graph2d">
      <svg ref={svg} viewBox={`${-W / 2} ${-W / 2} ${W} ${W}`} role="group" aria-label={label}
        onPointerDown={e => { pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved.current = 0; }}
        onPointerMove={e => {
          const prev = pointers.current.get(e.pointerId);
          if (!prev) return;
          const next = { x: e.clientX, y: e.clientY };
          const others = [...pointers.current].filter(([id]) => id !== e.pointerId);
          if (others.length) {
            const o = others[0][1];
            zoom(Math.hypot(next.x - o.x, next.y - o.y) / (Math.hypot(prev.x - o.x, prev.y - o.y) || 1));
          } else {
            moved.current += Math.abs(next.x - prev.x) + Math.abs(next.y - prev.y);
            if (moved.current > 4) { const u = unit(); setView(v => ({ ...v, tx: v.tx + (next.x - prev.x) * u, ty: v.ty + (next.y - prev.y) * u })); }
          }
          pointers.current.set(e.pointerId, next);
        }}
        onPointerUp={e => pointers.current.delete(e.pointerId)}
        onPointerCancel={e => pointers.current.delete(e.pointerId)}
        onPointerLeave={e => pointers.current.delete(e.pointerId)}>
        <g transform={`translate(${view.tx} ${view.ty}) scale(${view.k})`}>
          {edges.map((e, i) => {
            const a = positions[e.source], b = positions[e.target];
            if (!a || !b) return null;
            const hot = selected && (e.source === selected || e.target === selected);
            const route = onPath.has(e.source) && onPath.has(e.target) && Math.abs(path!.indexOf(e.source) - path!.indexOf(e.target)) === 1;
            return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={route ? '#FBBF24' : hot ? '#22D3EE' : '#3B4A72'} strokeWidth={route ? 2.4 : hot ? 1.4 : 0.7}
              strokeDasharray={e.status === 'documented' ? undefined : e.status === 'plausible' ? '4 3' : '1 3'} opacity={selected && !hot && !route ? 0.25 : 0.8} />;
          })}
          {nodes.map(n => {
            const p = positions[n.id];
            if (!p) return null;
            const s = size(n) / 8;
            const c = color(n);
            const dim = selected && selected !== n.id && !near.has(n.id) && !onPath.has(n.id);
            return (
              <g key={n.id} transform={`translate(${p[0]} ${p[1]})`} className="node" role="button" tabIndex={0} aria-label={`${x(n.title)}. ${x(STATUS_META[n.statuses[0]].label)}`} aria-pressed={selected === n.id}
                onClick={() => moved.current <= 4 && onSelect(n.id)}
                onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(n.id); } }}>
                <circle r={Math.max(9, s * 9)} fill="transparent" />
                <path d={shapePath[STATUS_META[n.statuses[0]].shape]} transform={`scale(${s}) translate(-8 -8)`} fill={c} fillRule="evenodd" opacity={dim ? 0.18 : opacity(n)} />
                {selected === n.id && <circle r={s * 11} fill="none" stroke="#F8FAFC" strokeWidth={1.2} />}
                {(selected === n.id || (near.has(n.id) && view.k > 1.3)) && <text y={s * 8 + 11} textAnchor="middle" className="glabel" style={{ fontSize: 11 / Math.sqrt(view.k) }}>{x(n.title).length > 44 ? `${x(n.title).slice(0, 42)}…` : x(n.title)}</text>}
              </g>
            );
          })}
          {domains.map(d => <text key={d.d} x={d.x} y={d.y} textAnchor="middle" className="glabel domain" style={{ fontSize: 12 / Math.sqrt(view.k) }} aria-hidden="true">{x(domainInfo[d.d].name)}</text>)}
        </g>
      </svg>
      <div className="zoom">
        <button type="button" className="btn ghost" onClick={() => zoom(1.4)} aria-label={tr('Zoom in', 'Perbesar')}>+</button>
        <button type="button" className="btn ghost" onClick={() => zoom(1 / 1.4)} aria-label={tr('Zoom out', 'Perkecil')}>−</button>
        <button type="button" className="btn ghost" onClick={() => setView({ k: 1, tx: 0, ty: 0 })}>{tr('Reset', 'Atur ulang')}</button>
      </div>
    </div>
  );
}
