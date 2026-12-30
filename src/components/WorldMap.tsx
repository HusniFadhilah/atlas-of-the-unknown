import { useMemo, useState, type ReactNode } from 'react';
import { geoEqualEarth, geoOrthographic, geoPath, geoGraticule10, type GeoPermissibleObjects } from 'd3-geo';
import land from '../data/geo/land.json';
import { useLang } from '../i18n';
import { Segmented } from './ui';

export interface Marker { name: string; lat: number; lon: number; color: string; shape: 'circle' | 'square' | 'triangle'; detail: string }
export interface Layer { data: GeoPermissibleObjects; fill: string }

type View = 'world' | 'atlantic' | 'pacific' | 'indian' | 'antarctic';
const ROT: Record<Exclude<View, 'world'>, [number, number]> = { atlantic: [30, -20], pacific: [155, -5], indian: [-75, 15], antarctic: [0, 90] };

export default function WorldMap({ layers = [], markers = [], label, children }: { layers?: Layer[]; markers?: Marker[]; label: string; children?: ReactNode }) {
  const { tr } = useLang();
  const [view, setView] = useState<View>('world');
  const [pick, setPick] = useState<string | null>(null);
  const W = 640, H = view === 'world' ? 320 : 520;
  const projection = useMemo(() => (view === 'world'
    ? geoEqualEarth().fitExtent([[6, 6], [W - 6, H - 6]], { type: 'Sphere' })
    : geoOrthographic().rotate(ROT[view]).fitExtent([[6, 6], [W - 6, H - 6]], { type: 'Sphere' })), [view, H]);
  const path = geoPath(projection);
  const visible = (m: Marker) => path({ type: 'Point', coordinates: [m.lon, m.lat] }) !== null;
  const chosen = markers.find(m => m.name === pick);
  return (
    <div className="worldmap">
      <Segmented label={tr('Map region', 'Wilayah peta')} value={view} onChange={setView} options={[['world', tr('World', 'Dunia')], ['atlantic', tr('Atlantic', 'Atlantik')], ['pacific', tr('Pacific', 'Pasifik')], ['indian', tr('Indian', 'Hindia')], ['antarctic', tr('Antarctic', 'Antarktika')]]} />
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label={label}>
        <path d={path({ type: 'Sphere' })!} fill="#1b4b86" />
        {layers.map((l, i) => <path key={i} d={path(l.data) ?? ''} fill={l.fill} />)}
        <path d={path(geoGraticule10())!} fill="none" stroke="#ffffff14" />
        <path d={path(land as unknown as GeoPermissibleObjects)!} fill="#27324F" stroke="#8796B8" strokeWidth={0.4} />
        <path d={path({ type: 'Sphere' })!} fill="none" stroke="#8796B8" />
        {markers.filter(visible).map(m => {
          const p = projection([m.lon, m.lat])!;
          const s = pick === m.name ? 8 : 5;
          return (
            <g key={m.name} transform={`translate(${p[0]} ${p[1]})`} className="node" role="button" tabIndex={0} aria-label={`${m.name}. ${m.detail}`}
              onClick={() => setPick(m.name)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setPick(m.name); } }}>
              <circle r={10} fill="transparent" />
              {m.shape === 'circle' && <circle r={s} fill={m.color} stroke="#050816" />}
              {m.shape === 'square' && <rect x={-s} y={-s} width={2 * s} height={2 * s} fill={m.color} stroke="#050816" />}
              {m.shape === 'triangle' && <path d={`M0 ${-s * 1.3}L${s * 1.2} ${s}H${-s * 1.2}Z`} fill={m.color} stroke="#050816" />}
            </g>
          );
        })}
      </svg>
      <p className="note" aria-live="polite">{chosen ? <><b>{chosen.name}</b>. {chosen.detail} <span className="num">{Math.abs(chosen.lat).toFixed(0)}°{chosen.lat >= 0 ? 'N' : 'S'} {Math.abs(chosen.lon).toFixed(0)}°{chosen.lon >= 0 ? 'E' : 'W'}</span> ({tr('approximate', 'perkiraan')})</> : tr('Tap a marker to identify it.', 'Ketuk penanda untuk mengenalinya.')}</p>
      {children}
    </div>
  );
}
