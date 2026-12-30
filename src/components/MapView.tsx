import { Component, lazy, Suspense, useRef, useState, type ReactNode } from 'react';
import type { Edge, Question } from '../data/schema';
import { useLang, STATUS_META } from '../i18n';
import { hasWebGL, useReducedMotion } from './useEnv';
import { positions, nodeSize, nodeOpacity } from './graphData';
import Graph2D from './Graph2D';
import { Segmented, Glyph } from './ui';
import { saveFile } from '../lib/export';

const Galaxy3D = lazy(() => import('./Galaxy3D'));

class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

export interface MapViewProps {
  nodes: Question[]; edges: Edge[]; selected: string | null; onSelect: (id: string) => void;
  color?: (q: Question) => string; path?: string[]; ambient?: boolean;
}

export default function MapView({ nodes, edges, selected, onSelect, color = q => STATUS_META[q.statuses[0]].color, path, ambient }: MapViewProps) {
  const { tr } = useLang();
  const reduced = useReducedMotion();
  const webgl = hasWebGL();
  const [mode, setMode] = useState<'3d' | '2d'>(webgl ? '3d' : '2d');
  const [full, setFull] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const label = tr(`Map of ${nodes.length} questions and their relationships. Use the question list view for a text alternative.`, `Peta ${nodes.length} pertanyaan dan hubungannya. Gunakan tampilan daftar sebagai alternatif teks.`);
  const shared = { nodes, edges, selected, onSelect, color, path, label, size: nodeSize, opacity: nodeOpacity };
  const flat = <Graph2D {...shared} positions={positions(2)} />;

  const fullscreen = () => {
    const el = box.current!;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void el.requestFullscreen().catch(() => setFull(f => !f));
    if (!el.requestFullscreen) setFull(f => !f);
  };
  const snapshot = () => {
    const svg = box.current?.querySelector('.graph2d svg');
    if (!svg) return;
    const copy = svg.cloneNode(true) as SVGSVGElement;
    copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    copy.setAttribute('width', '1600'); copy.setAttribute('height', '1600');
    const vb = copy.getAttribute('viewBox')!.split(' ');
    copy.insertAdjacentHTML('afterbegin', `<style>.glabel{fill:#F8FAFC;font-family:sans-serif}.domain{fill:#9AA7C2}</style><rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="#050816"/>`);
    void saveFile('atlas-network.svg', new XMLSerializer().serializeToString(copy));
  };

  if (ambient) {
    return (
      <div className="map ambient">
        {webgl ? <Boundary fallback={flat}><Suspense fallback={<p className="empty">{tr('Loading the galaxy…', 'Memuat galaksi…')}</p>}><Galaxy3D {...shared} positions={positions(3)} reduced={reduced} ambient /></Suspense></Boundary> : flat}
      </div>
    );
  }
  return (
    <div className={full ? 'mapwrap full' : 'mapwrap'} ref={box}>
      <div className="toolbar">
        {webgl && <Segmented label={tr('View', 'Tampilan')} value={mode} options={[['3d', '3D'], ['2d', '2D']]} onChange={setMode} />}
        <button type="button" className="btn ghost" onClick={fullscreen}>{full ? tr('Exit full screen', 'Keluar layar penuh') : tr('Full screen', 'Layar penuh')}</button>
        {mode === '2d' && <button type="button" className="btn ghost" onClick={snapshot}>{tr('Save snapshot (SVG)', 'Simpan cuplikan (SVG)')}</button>}
      </div>
      {!webgl && <p className="small muted">{tr('WebGL is unavailable, so the 2D map is shown.', 'WebGL tidak tersedia, jadi peta 2D ditampilkan.')}</p>}
      <div className="map">
        {mode === '3d' ? <Boundary fallback={flat}><Suspense fallback={<p className="empty">{tr('Loading the galaxy…', 'Memuat galaksi…')}</p>}><Galaxy3D {...shared} positions={positions(3)} reduced={reduced} /></Suspense></Boundary> : flat}
      </div>
      <p className="small muted">{mode === '3d' ? tr('Drag to orbit, pinch or scroll to zoom, two-finger or right drag to pan.', 'Seret untuk memutar, cubit atau gulir untuk zoom, seret dua jari atau klik kanan untuk menggeser.') : tr('Drag to pan, pinch or use the buttons to zoom. Solid links are documented, dashed plausible, dotted speculative.', 'Seret untuk menggeser, cubit atau pakai tombol untuk zoom. Garis utuh terdokumentasi, putus-putus masuk akal, titik-titik spekulatif.')}</p>
    </div>
  );
}

export function Legend({ statuses }: { statuses: Question['statuses'] }) {
  const { x, tr } = useLang();
  return (
    <div className="maplegend">
      <ul className="legend">{statuses.map(s => <li key={s}><Glyph status={s} />{x(STATUS_META[s].label)}</li>)}</ul>
      <p className="small muted">{tr('Colour and shape show the first listed status. Size shows the number of linked publications in this atlas. Opacity shows how many record sections are filled in. None of these measure importance or how much is known.', 'Warna dan bentuk menunjukkan status pertama yang tercantum. Ukuran menunjukkan jumlah publikasi tertaut di atlas ini. Keburaman menunjukkan banyaknya bagian catatan yang terisi. Tak satu pun mengukur pentingnya atau seberapa banyak yang diketahui.')}</p>
    </div>
  );
}
