import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import type { GeoPermissibleObjects } from 'd3-geo';
import d200 from '../data/geo/depth200.json';
import d1000 from '../data/geo/depth1000.json';
import d3000 from '../data/geo/depth3000.json';
import d5000 from '../data/geo/depth5000.json';
import d6000 from '../data/geo/depth6000.json';
import areas from '../data/geo/area.json';
import exo from '../data/geo/exoplanets.json';
import { vents, researchSites, seabedMapped, coverageStates } from '../data/geo/sites';
import { byId, questions } from '../data';
import { useLang } from '../i18n';
import { PageHead, QuestionRow, Refs, Segmented } from '../components/ui';
import WorldMap, { type Marker, type Layer } from '../components/WorldMap';
import { Bars, DataTable } from '../components/Charts';
import Viz, { DepthColumn } from '../components/Viz';

const DEPTHS = [
  { depth: 200, data: d200, fill: '#163f74' }, { depth: 1000, data: d1000, fill: '#123463' }, { depth: 3000, data: d3000, fill: '#0e2850' },
  { depth: 5000, data: d5000, fill: '#091b3a' }, { depth: 6000, data: d6000, fill: '#050f26' },
];
const depthLayers: Layer[] = DEPTHS.map(d => ({ data: d.data as unknown as GeoPermissibleObjects, fill: d.fill }));

function useMarkers(show: { vents: boolean; sites: boolean }): Marker[] {
  const { tr } = useLang();
  return [
    ...(show.vents ? vents.map(([name, lat, lon]): Marker => ({ name, lat, lon, color: '#FBBF24', shape: 'triangle', detail: tr('Hydrothermal vent field or region.', 'Lapangan atau wilayah ventilasi hidrotermal.') })) : []),
    ...(show.sites ? researchSites.map((s): Marker => ({ name: s.name, lat: s.lat, lon: s.lon, color: s.kind === 'station' ? '#22D3EE' : s.kind === 'timeseries' ? '#34D399' : '#FB7185', shape: s.kind === 'institute' ? 'square' : 'circle', detail: s.kind === 'station' ? tr('Antarctic research station.', 'Stasiun riset Antarktika.') : s.kind === 'timeseries' ? tr('Long-term ocean observing site.', 'Lokasi pengamatan laut jangka panjang.') : tr('Ocean research institute.', 'Lembaga riset kelautan.') })) : []),
  ];
}

const Toggle = ({ on, set, label }: { on: boolean; set: (v: boolean) => void; label: string }) => <label className="check"><input type="checkbox" checked={on} onChange={e => set(e.target.checked)} />{label}</label>;

function Related({ ids }: { ids: string[] }) {
  return <ul className="qlist">{ids.map(i => byId.get(i)).filter(q => !!q).map(q => <QuestionRow key={q.id} q={q} />)}</ul>;
}

export function Geography() {
  const { tr, x } = useLang();
  const [v, setV] = useState(true), [s, setS] = useState(true), [b, setB] = useState(true);
  const markers = useMarkers({ vents: v, sites: s });
  const state = (id: string) => x(coverageStates.find(c => c.id === id)!.name);
  const rows: [string, string, string][] = [
    [tr('Deep seafloor, seen directly', 'Dasar laut dalam yang dilihat langsung'), state('unobserved'), tr('Almost all of it. One 2025 estimate puts visual coverage near 0.001%.', 'Hampir seluruhnya. Satu taksiran 2025 menempatkan cakupan visual sekitar 0,001%.')],
    [tr('Seafloor depth', 'Kedalaman dasar laut'), state('lowres'), tr('28.7% mapped to modern standards (April 2026); the rest is coarser or predicted.', '28,7% dipetakan dengan standar modern (April 2026); sisanya lebih kasar atau hasil prediksi.')],
    [tr('Cell-by-cell mapping coverage', 'Cakupan pemetaan per sel'), state('unavailable'), tr('Seabed 2030 publishes it; this atlas does not include the grid, so no coverage shading is drawn.', 'Seabed 2030 menerbitkannya; atlas ini tidak menyertakan grid, sehingga tidak digambar.')],
    [tr('Antarctic subglacial lakes', 'Danau subglasial Antarktika'), state('insufficient'), tr('Many are known from remote sensing; very few have been sampled directly.', 'Banyak diketahui lewat penginderaan jauh; sangat sedikit yang diambil sampelnya.')],
    [tr('Archaeological site locations', 'Lokasi situs arkeologi'), state('restricted'), tr('Deliberately not mapped here, to avoid aiding looting or disturbance.', 'Sengaja tidak dipetakan, agar tidak membantu penjarahan atau gangguan.')],
  ];
  return (
    <>
      <PageHead title={tr('Geographic frontiers', 'Garis depan geografis')}>{tr('Where on Earth observation thins out, and what kind of gap each one is.', 'Di mana pengamatan Bumi menipis, dan jenis celah apa masing-masing.')}</PageHead>
      <div className="checks"><Toggle on={v} set={setV} label={tr('Vent fields (triangles)', 'Ventilasi (segitiga)')} /><Toggle on={s} set={setS} label={tr('Research sites (circles, squares)', 'Lokasi riset (lingkaran, persegi)')} /><Toggle on={b} set={setB} label={tr('Depth shading', 'Bayangan kedalaman')} /></div>
      <WorldMap label={tr('World map of selected research locations', 'Peta dunia lokasi riset terpilih')} markers={markers} layers={b ? depthLayers : []}>
        <p className="small muted">{tr('Coastlines and depth contours: Natural Earth, simplified. Markers are a short curator-chosen list with rounded positions, not an inventory. Where there is no marker, it does not mean there is nothing there.', 'Garis pantai dan kontur: Natural Earth, disederhanakan. Penanda adalah daftar pendek pilihan kurator dengan posisi dibulatkan, bukan inventaris. Tanpa penanda tidak berarti tak ada apa pun di sana.')}</p>
      </WorldMap>
      <DataTable head={[tr('Place', 'Tempat'), tr('Latitude', 'Lintang'), tr('Longitude', 'Bujur')]} rows={markers.map(m => [m.name, m.lat, m.lon])} />
      <section><h2>{tr('Kinds of gap', 'Jenis celah')}</h2>
        <dl className="facts">{coverageStates.map(c => <div key={c.id}><dt>{x(c.name)}</dt><dd>{x(c.text)}</dd></div>)}</dl></section>
      <section><h2>{tr('What this atlas can say about coverage', 'Yang bisa dikatakan atlas ini soal cakupan')}</h2>
        <div className="scroll"><table><thead><tr><th>{tr('Topic', 'Topik')}</th><th>{tr('State', 'Keadaan')}</th><th>{tr('Note', 'Catatan')}</th></tr></thead><tbody>{rows.map(r => <tr key={r[0]}><td>{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td></tr>)}</tbody></table></div>
        <Refs ids={['seabed26', 'bell25', 'subglacial22']} /></section>
      <section><h2>{tr('Related questions', 'Pertanyaan terkait')}</h2><Related ids={['deep-ocean-life', 'seabed-unmapped', 'subglacial-life', 'submerged-landscapes', 'hidden-settlements', 'deep-earth']} /></section>
    </>
  );
}

export function Ocean() {
  const { tr } = useLang();
  const [v, setV] = useState(true), [s, setS] = useState(false);
  const markers = useMarkers({ vents: v, sites: s });
  return (
    <>
      <PageHead title={tr('Ocean unknown', 'Samudra tak dikenal')}>{tr('Most of the planet’s living space is dark water over ground few people have seen.', 'Sebagian besar ruang hidup planet ini adalah air gelap di atas dasar yang jarang dilihat.')}</PageHead>
      <section><h2>{tr('Down through the depth zones', 'Turun menembus zona kedalaman')}</h2><DepthColumn /><p className="small muted">{tr('Conventional zone names and boundaries; authors differ.', 'Nama dan batas zona konvensional; penulis berbeda-beda.')}</p></section>
      <section><h2>{tr('How much ocean is deeper than…', 'Berapa luas laut yang lebih dalam dari…')}</h2>
        <Bars label={tr('Share of ocean area deeper than each contour', 'Porsi luas laut lebih dalam dari tiap kontur')} format={n => `${n}%`} items={areas.map(a => ({ name: `${a.depth.toLocaleString('en')} m`, value: +(a.share * 100).toFixed(1) }))} />
        <p className="small muted">{tr('Computed by this project from Natural Earth’s generalised contours, so expect differences of a few points from precise bathymetry.', 'Dihitung proyek ini dari kontur Natural Earth yang digeneralisasi, jadi bisa berbeda beberapa poin dari batimetri presisi.')}</p></section>
      <section><h2>{tr('Seafloor and vents', 'Dasar laut dan ventilasi')}</h2>
        <div className="checks"><Toggle on={v} set={setV} label={tr('Vent fields', 'Ventilasi')} /><Toggle on={s} set={setS} label={tr('Research sites', 'Lokasi riset')} /></div>
        <WorldMap label={tr('Ocean depth map', 'Peta kedalaman laut')} markers={markers} layers={depthLayers}>
          <ul className="legend">{DEPTHS.map(d => <li key={d.depth}><i className="swatch" style={{ background: d.fill, outline: '1px solid #8796B8' }} />{'>'} {d.depth.toLocaleString('en')} m</li>)}</ul>
          <p className="small muted">{tr('For the full list of 721 known vent fields, use the InterRidge database.', 'Untuk daftar lengkap 721 lapangan ventilasi, gunakan basis data InterRidge.')} <Link to="/datasets?id=vents">InterRidge 3.4</Link></p>
        </WorldMap></section>
      <section><h2>{tr('Mapping progress', 'Kemajuan pemetaan')}</h2>
        <Bars label="Seabed 2030" format={n => `${n}%`} items={seabedMapped.map(m => ({ name: String(m.year), value: m.pct }))} />
        <p className="small muted">{tr('Share of the ocean floor mapped, as reported by Seabed 2030. 2017 is the approximate figure at the project’s launch. “Mapped” means measured depth at modern resolution targets, not seen.', 'Porsi dasar laut yang dipetakan menurut Seabed 2030. Angka 2017 adalah perkiraan saat proyek diluncurkan. “Dipetakan” berarti kedalaman terukur pada target resolusi modern, bukan dilihat.')} <Refs ids={['seabed26']} /></p></section>
      <section><h2>{tr('Ecosystems', 'Ekosistem')}</h2>
        <dl className="facts">
          <div><dt>{tr('Hydrothermal vents', 'Ventilasi hidrotermal')}</dt><dd>{tr('Chemosynthesis supports dense communities.', 'Kemosintesis menopang komunitas padat.')} <Refs ids={['corliss79']} /></dd></div>
          <div><dt>{tr('Seeps, seamounts, plains and trenches', 'Rembesan, gunung bawah laut, dataran, palung')}</dt><dd>{tr('Distinct communities, unevenly sampled.', 'Komunitas berbeda, pengambilan sampelnya tidak merata.')} <Refs ids={['ramirez10']} /></dd></div>
          <div><dt>{tr('Nodule fields', 'Ladang nodul')}</dt><dd>{tr('In the Clarion–Clipperton Zone most recorded animal species appear undescribed; mining is proposed there.', 'Di Zona Clarion–Clipperton sebagian besar spesies hewan tercatat tampaknya belum dideskripsikan; penambangan diusulkan di sana.')} <Refs ids={['rabone23']} /></dd></div>
        </dl></section>
      <section><h2>{tr('Ocean questions', 'Pertanyaan samudra')}</h2><ul className="qlist">{questions.filter(q => q.domain === 'ocean').map(q => <QuestionRow key={q.id} q={q} />)}</ul></section>
    </>
  );
}

const METHOD_COLORS: Record<string, string> = { transit: '#3987e5', 'radial velocity': '#c98500', other: '#9085e9' };

function ExoScatter() {
  const { tr } = useLang();
  const [hover, setHover] = useState<number | null>(null);
  const pts = exo.points as [number, number, string][];
  const W = 560, H = 340, L = 46, B = 34;
  const lx = (a: number) => L + ((Math.log10(a) + 2.2) / 6.2) * (W - L - 30);
  const ly = (m: number) => H - B - ((Math.log10(m) + 3.8) / 5.8) * (H - B - 8);
  const shown = useMemo(() => pts.filter(p => p[0] >= 0.0063 && p[0] <= 10000 && p[1] >= 0.00016 && p[1] <= 100), [pts]);
  const h = hover === null ? null : shown[hover];
  return (
    <figure className="chart">
      <ul className="legend">{Object.entries(METHOD_COLORS).map(([k, c]) => <li key={k}><i className="swatch" style={{ background: c }} />{k === 'other' ? tr('other methods', 'metode lain') : k === 'transit' ? tr('transit', 'transit') : tr('radial velocity', 'kecepatan radial')}</li>)}</ul>
      <span className="axis-title">{tr('Mass (Jupiter = 1), log scale', 'Massa (Jupiter = 1), skala log')}</span>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={tr('Planet mass against orbit size', 'Massa planet terhadap ukuran orbit')}
        onPointerMove={e => { const b = e.currentTarget.getBoundingClientRect(); const u = ((e.clientX - b.left) / b.width) * W, v = ((e.clientY - b.top) / b.height) * H; let best: number | null = null, d = 14 ** 2; shown.forEach((p, i) => { const dd = (lx(p[0]) - u) ** 2 + (ly(p[1]) - v) ** 2; if (dd < d) { d = dd; best = i; } }); setHover(best); }}>
        {[-2, -1, 0, 1, 2, 3, 4].map(e => <g key={e}><line x1={lx(10 ** e)} x2={lx(10 ** e)} y1={8} y2={H - B} className="grid" /><text x={lx(10 ** e)} y={H - 18} textAnchor="middle" className="tick">{10 ** e}</text></g>)}
        {[-3, -2, -1, 0, 1, 2].map(e => <g key={e}><line x1={L} x2={W - 30} y1={ly(10 ** e)} y2={ly(10 ** e)} className="grid" /><text x={L - 6} y={ly(10 ** e) + 4} textAnchor="end" className="tick">{10 ** e}</text></g>)}
        {shown.map((p, i) => <circle key={i} cx={lx(p[0])} cy={ly(p[1])} r={hover === i ? 5 : 2.4} fill={METHOD_COLORS[p[2]] ?? METHOD_COLORS.other} opacity={0.85} />)}
      </svg>
      <span className="axis-title end">{tr('Orbit size in AU, log scale', 'Ukuran orbit dalam AU, skala log')}</span>
      <p className="readout" role="status">{h ? `${h[0]} AU, ${h[1]} Mj, ${h[2]}` : '\u00a0'}</p>
    </figure>
  );
}

export function Cosmos() {
  const { tr } = useLang();
  const [topic, setTopic] = useState<'exo' | 'solar' | 'stars' | 'holes' | 'galaxies' | 'structure' | 'limits'>('exo');
  const planets: [string, number][] = [[tr('Mercury', 'Merkurius'), 0.39], ['Venus', 0.72], [tr('Earth', 'Bumi'), 1], ['Mars', 1.52], ['Jupiter', 5.2], [tr('Saturn', 'Saturnus'), 9.54], ['Uranus', 19.2], [tr('Neptune', 'Neptunus'), 30.1]];
  const years = Object.entries(exo.years as Record<string, number>).filter(([y]) => +y >= 2000);
  const block = (questionsIds: string[], text: string, refs: string[], viz?: string) => <><p>{text} <Refs ids={refs} /></p>{viz && <Viz k={viz} />}<Related ids={questionsIds} /></>;
  return (
    <>
      <PageHead title={tr('Cosmic frontiers', 'Garis depan kosmik')}>{tr('From nearby planets to the edge of what light can carry to us.', 'Dari planet terdekat sampai batas yang bisa dibawa cahaya kepada kita.')}</PageHead>
      <Segmented label={tr('Topic', 'Topik')} value={topic} onChange={setTopic} options={[['exo', tr('Exoplanets', 'Eksoplanet')], ['solar', tr('Solar system', 'Tata Surya')], ['stars', tr('Stars', 'Bintang')], ['holes', tr('Black holes', 'Lubang hitam')], ['galaxies', tr('Galaxies', 'Galaksi')], ['structure', tr('Cosmology', 'Kosmologi')], ['limits', tr('Limits', 'Batas')]]} />
      {topic === 'exo' && <>
        <h2>{tr('A snapshot of known exoplanets', 'Cuplikan eksoplanet yang diketahui')}</h2>
        <p>{tr(`${exo.total.toLocaleString('en')} confirmed-planet entries from the Open Exoplanet Catalogue; latest additions date to October 2023, so it is out of date. NASA’s archive listed 6,488 on 17 December 2026.`, `${exo.total.toLocaleString('id')} entri planet terkonfirmasi dari Open Exoplanet Catalogue; tambahan terakhir Oktober 2023, jadi sudah usang. Arsip NASA mencantumkan 6.488 pada 17 Desember 2026.`)} <Refs ids={['nasa_ea']} /></p>
        <ExoScatter />
        <p className="small muted">{tr(`${exo.withAxisAndMass.toLocaleString('en')} entries have both values; every other one is drawn. Empty regions mostly reflect what each method can detect, not an absence of planets.`, `${exo.withAxisAndMass.toLocaleString('id')} entri punya kedua nilai; digambar berselang satu. Daerah kosong terutama mencerminkan kemampuan deteksi metode, bukan tak adanya planet.`)}</p>
        <h3>{tr('Discovery method', 'Metode penemuan')}</h3>
        <Bars label={tr('Entries per method', 'Entri per metode')} format={n => n.toLocaleString('en')} items={Object.entries(exo.methods as Record<string, number>).map(([name, value]) => ({ name, value }))} />
        <h3>{tr('Discoveries per year since 2000', 'Penemuan per tahun sejak 2000')}</h3>
        <Bars label={tr('Entries per year', 'Entri per tahun')} format={n => `${n}`} items={years.map(([name, value]) => ({ name, value }))} />
        <Related ids={['habitability', 'planet-formation']} />
      </>}
      {topic === 'solar' && <>
        <h2>{tr('Distances are lopsided', 'Jaraknya sangat timpang')}</h2>
        <Bars label={tr('Mean distance from the Sun in AU', 'Jarak rata-rata dari Matahari dalam AU')} format={n => `${n} AU`} items={planets.map(([name, value]) => ({ name, value }))} />
        <p className="small muted">{tr('Rounded textbook values, linear scale. 1 AU is the Earth–Sun distance.', 'Nilai buku teks dibulatkan, skala linear. 1 AU adalah jarak Bumi–Matahari.')}</p>
        <Related ids={['planet-formation', 'habitability']} />
      </>}
      {topic === 'stars' && block(['first-stars'], tr('Stellar evolution is well modelled for many stars; the very first stars, made almost only of hydrogen and helium, have not been directly confirmed.', 'Evolusi bintang dimodelkan dengan baik untuk banyak bintang; bintang pertama, yang hampir hanya hidrogen dan helium, belum dikonfirmasi langsung.'), ['payne25'])}
      {topic === 'holes' && block(['bh-information', 'supermassive-seeds', 'quantum-gravity'], tr('Mergers are now observed through gravitational waves; what happens to information, and how giant black holes grew so early, remain open.', 'Penggabungan kini teramati lewat gelombang gravitasi; nasib informasi dan cara lubang hitam raksasa tumbuh begitu dini masih terbuka.'), ['ligo16', 'almheiri21'], 'pagecurve')}
      {topic === 'galaxies' && block(['dark-matter', 'first-stars'], tr('Galaxies behave as if embedded in far more mass than we see.', 'Galaksi berperilaku seolah tertanam dalam massa jauh lebih banyak dari yang terlihat.'), ['rubin70', 'bertone18'], 'rotation')}
      {topic === 'structure' && block(['dark-energy', 'hubble-tension', 'cosmic-inflation', 'baryon-asymmetry'], tr('A six-parameter model fits the cosmic microwave background well, while dark energy and the Hubble disagreement remain unsettled.', 'Model enam parameter cocok dengan latar gelombang mikro, sementara energi gelap dan ketidaksepakatan Hubble belum tuntas.'), ['planck18', 'desi25', 'hubble21'], 'expansion')}
      {topic === 'limits' && <>
        <h2>{tr('Where observation stops', 'Di mana pengamatan berhenti')}</h2>
        <dl className="facts">
          <div><dt>{tr('Light', 'Cahaya')}</dt><dd>{tr('The cosmic microwave background is the earliest light: before then the universe was opaque.', 'Latar gelombang mikro kosmik adalah cahaya tertua: sebelumnya alam semesta tak tembus cahaya.')}</dd></div>
          <div><dt>{tr('Horizon', 'Horizon')}</dt><dd>{tr('Signals travel at finite speed, so only a finite region can have reached us.', 'Sinyal merambat dengan laju terbatas, jadi hanya wilayah terbatas yang dapat mencapai kita.')}</dd></div>
          <div><dt>{tr('One sample', 'Satu sampel')}</dt><dd>{tr('There is one observable universe, which limits precision on the largest scales.', 'Hanya ada satu alam semesta teramati, sehingga presisi pada skala terbesar terbatas.')}</dd></div>
        </dl>
        <Viz k="scales" />
        <Related ids={['cosmic-inflation', 'quantum-gravity']} />
      </>}
    </>
  );
}


