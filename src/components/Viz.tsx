import { useState, type ReactNode } from 'react';
import { useLang } from '../i18n';
import { LineChart, Bars } from './Charts';
import { rotation } from '../lib/sims';

function Slider({ label, value, min, max, step, onChange, show }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; show?: string }) {
  return <label className="slider"><span>{label}: <b className="num">{show ?? value}</b></span><input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))} /></label>;
}

function Frame({ caption, children }: { caption: string; children: ReactNode }) {
  const { tr } = useLang();
  return <div className="viz">{children}<p className="small muted">{tr('Illustrative diagram, not measured data.', 'Diagram ilustratif, bukan data pengukuran.')} {caption}</p></div>;
}

function Rotation() {
  const { tr } = useLang();
  const [halo, set] = useState(0.8);
  const c = rotation(6, halo);
  return (
    <Frame caption={tr('A toy disc with and without an added halo, arbitrary units.', 'Model mainan cakram dengan dan tanpa halo, satuan sembarang.')}>
      <Slider label={tr('Halo strength', 'Kekuatan halo')} value={halo} min={0} max={1.4} step={0.1} onChange={set} />
      <LineChart table={false} label={tr('Rotation curves', 'Kurva rotasi')} x={c.map(p => +p.r.toFixed(1))} xTitle={tr('Radius', 'Radius')} yTitle={tr('Orbital speed', 'Laju orbit')}
        series={[{ name: tr('With halo', 'Dengan halo'), values: c.map(p => p.total) }, { name: tr('Visible mass only', 'Hanya materi tampak'), values: c.map(p => p.visible), dashed: true }]} />
    </Frame>
  );
}

/** Flat ΛCDM scale factor: da/dt = a·sqrt(Ωm a^-3 + ΩΛ a^(-3(1+w))). */
export function scaleFactor(om: number, ol: number, w = -1, steps = 40) {
  const out: number[] = [];
  let a = 0.02;
  for (let i = 0; i <= steps; i++) {
    out.push(a);
    for (let k = 0; k < 50; k++) a += (1.6 / (steps * 50)) * a * Math.sqrt(Math.max(0, om / a ** 3 + ol * a ** (-3 * (1 + w))));
  }
  return out;
}

function Expansion() {
  const { tr } = useLang();
  const [w, set] = useState(-1);
  return (
    <Frame caption={tr('Flat universe with matter fraction 0.3. Time is in units of 1/H₀.', 'Alam semesta datar dengan fraksi materi 0,3. Waktu dalam satuan 1/H₀.')}>
      <Slider label={tr('Dark-energy equation of state w', 'Persamaan keadaan energi gelap w')} value={w} min={-1.3} max={-0.7} step={0.1} onChange={set} />
      <LineChart table={false} label={tr('Size of the universe over time', 'Ukuran alam semesta terhadap waktu')} x={Array.from({ length: 41 }, (_, i) => +(i * 0.04).toFixed(2))} xTitle={tr('Time', 'Waktu')} yTitle={tr('Scale factor', 'Faktor skala')}
        series={[{ name: tr('With dark energy', 'Dengan energi gelap'), values: scaleFactor(0.3, 0.7, w) }, { name: tr('Matter only', 'Hanya materi'), values: scaleFactor(1, 0), dashed: true }]} />
    </Frame>
  );
}

function LogLine({ items, from, to, unit }: { items: { name: string; exp: number; probed: boolean }[]; from: number; to: number; unit: string }) {
  const y = (e: number) => 14 + ((from - e) / (from - to)) * 250;
  return (
    <svg viewBox="0 0 420 290" role="img" aria-label={unit}>
      <line x1={70} x2={70} y1={y(from)} y2={y(to)} stroke="#8796B8" />
      {items.map(i => (
        <g key={i.name}>
          <line x1={64} x2={120} y1={y(i.exp)} y2={y(i.exp)} stroke={i.probed ? '#22D3EE' : '#A78BFA'} strokeDasharray={i.probed ? undefined : '4 4'} />
          <text x={58} y={y(i.exp) + 4} textAnchor="end" className="tick">10^{i.exp}</text>
          <text x={126} y={y(i.exp) + 4} className="vlabel">{i.name}</text>
        </g>
      ))}
    </svg>
  );
}

function Scales() {
  const { tr } = useLang();
  return (
    <Frame caption={tr('Length in metres on a logarithmic scale: each step down is ten times smaller. Solid lines have been probed directly; dashed have not.', 'Panjang dalam meter pada skala logaritmik: tiap turun berarti sepuluh kali lebih kecil. Garis utuh sudah diselidiki langsung; putus-putus belum.')}>
      <LogLine from={0} to={-35} unit={tr('Length scales', 'Skala panjang')} items={[
        { name: tr('Person', 'Manusia'), exp: 0, probed: true }, { name: tr('Atom', 'Atom'), exp: -10, probed: true }, { name: tr('Atomic nucleus', 'Inti atom'), exp: -15, probed: true },
        { name: tr('About the reach of the LHC', 'Sekitar jangkauan LHC'), exp: -19, probed: true }, { name: tr('Planck length', 'Panjang Planck'), exp: -35, probed: false }]} />
    </Frame>
  );
}

function PageCurve() {
  const { tr } = useLang();
  const t = Array.from({ length: 21 }, (_, i) => i / 20);
  return (
    <Frame caption={tr('Schematic entropy of the radiation as a black hole evaporates.', 'Skema entropi radiasi saat lubang hitam menguap.')}>
      <LineChart table={false} label={tr('Page curve', 'Kurva Page')} x={t.map(v => v.toFixed(2))} xTitle={tr('Fraction of lifetime', 'Bagian masa hidup')} yTitle={tr('Entropy', 'Entropi')}
        series={[{ name: tr('Unitary (Page curve)', 'Uniter (kurva Page)'), values: t.map(v => Math.min(v * 1.6, (1 - v) * 1.6)) }, { name: tr('Hawking’s original', 'Perhitungan awal Hawking'), values: t.map(v => v * 1.2), dashed: true }]} />
    </Frame>
  );
}

function Asymmetry() {
  const { tr } = useLang();
  return (
    <Frame caption={tr('For roughly every billion matter–antimatter pairs, about one extra matter particle survived. The dots cannot show a billion to scale.', 'Kira-kira untuk tiap satu miliar pasangan materi–antimateri, sekitar satu partikel materi berlebih bertahan. Titik-titik tidak bisa menggambarkan semiliar sesuai skala.')}>
      <svg viewBox="0 0 420 130" role="img" aria-label={tr('Matter excess', 'Kelebihan materi')}>
        {Array.from({ length: 100 }, (_, i) => <circle key={i} cx={20 + (i % 20) * 9} cy={20 + Math.floor(i / 20) * 14} r={3} fill="#60A5FA" />)}
        {Array.from({ length: 100 }, (_, i) => <circle key={i} cx={225 + (i % 20) * 9} cy={20 + Math.floor(i / 20) * 14} r={3} fill="none" stroke="#FB7185" />)}
        <circle cx={200} cy={104} r={5} fill="#FBBF24" />
        <text x={20} y={108} className="vlabel">{tr('Matter', 'Materi')}</text>
        <text x={400} y={108} textAnchor="end" className="vlabel">{tr('Antimatter', 'Antimateri')}</text>
        <text x={200} y={125} textAnchor="middle" className="tick">{tr('The survivor', 'Yang tersisa')}</text>
      </svg>
    </Frame>
  );
}

function Cascade() {
  const { tr } = useLang();
  const k = [1, 2, 4, 8, 16, 32, 64, 128];
  return (
    <Frame caption={tr('Idealised Kolmogorov scaling E(k) ∝ k^(-5/3) in the inertial range, on log axes.', 'Penskalaan Kolmogorov ideal E(k) ∝ k^(-5/3) pada rentang inersial, sumbu logaritmik.')}>
      <LineChart table={false} label={tr('Energy spectrum', 'Spektrum energi')} x={k} xTitle={tr('Wavenumber: large eddies to small', 'Bilangan gelombang: pusaran besar ke kecil')} yTitle={tr('log₁₀ energy', 'log₁₀ energi')}
        series={[{ name: 'E(k)', values: k.map(v => 4 - (5 / 3) * Math.log10(v)) }]} />
    </Frame>
  );
}

function Flow({ steps }: { steps: { name: string; known: boolean }[] }) {
  return <ol className="flow">{steps.map(s => <li key={s.name} className={s.known ? 'known' : 'open'}>{s.name}</li>)}</ol>;
}

function Pathway() {
  const { tr } = useLang();
  return (
    <Frame caption={tr('Solid boxes: shown in some form experimentally or in the geological record. Dashed: the transition has not been demonstrated. The order itself is debated.', 'Kotak utuh: sudah ditunjukkan dalam bentuk tertentu lewat eksperimen atau rekaman geologi. Putus-putus: peralihannya belum dibuktikan. Urutannya pun diperdebatkan.')}>
      <Flow steps={[{ name: tr('Young Earth with water', 'Bumi muda berair'), known: true }, { name: tr('Simple organic molecules', 'Molekul organik sederhana'), known: true }, { name: tr('Building blocks of RNA and proteins', 'Bahan penyusun RNA dan protein'), known: true },
        { name: tr('Long self-copying polymers', 'Polimer panjang yang menyalin diri'), known: false }, { name: tr('Compartments with coupled metabolism', 'Kompartemen dengan metabolisme terpadu'), known: false }, { name: tr('First evolving cells', 'Sel pertama yang berevolusi'), known: false }, { name: tr('Traces of early life', 'Jejak kehidupan awal'), known: true }]} />
    </Frame>
  );
}

function Hallmarks() {
  const { tr } = useLang();
  const groups: [string, string[]][] = [
    [tr('Primary', 'Primer'), [tr('Genomic instability', 'Ketidakstabilan genom'), tr('Telomere attrition', 'Pemendekan telomer'), tr('Epigenetic alterations', 'Perubahan epigenetik'), tr('Loss of proteostasis', 'Hilangnya proteostasis'), tr('Disabled macroautophagy', 'Makroautofagi terganggu')]],
    [tr('Antagonistic', 'Antagonistik'), [tr('Deregulated nutrient sensing', 'Penginderaan nutrisi terganggu'), tr('Mitochondrial dysfunction', 'Disfungsi mitokondria'), tr('Cellular senescence', 'Senesens sel')]],
    [tr('Integrative', 'Integratif'), [tr('Stem cell exhaustion', 'Kelelahan sel punca'), tr('Altered intercellular communication', 'Komunikasi antarsel berubah'), tr('Chronic inflammation', 'Peradangan kronis'), tr('Dysbiosis', 'Disbiosis')]],
  ];
  return (
    <Frame caption={tr('The twelve hallmarks as grouped by López-Otín and colleagues (2023). A framework, not a causal proof.', 'Dua belas ciri menurut pengelompokan López-Otín dkk. (2023). Kerangka, bukan bukti sebab-akibat.')}>
      <div className="cols">{groups.map(([g, items]) => <div key={g}><h4>{g}</h4><ul>{items.map(i => <li key={i}>{i}</li>)}</ul></div>)}</div>
    </Frame>
  );
}

function Theories() {
  const { tr } = useLang();
  const rows = [
    [tr('Global workspace', 'Ruang kerja global'), tr('Content broadcast widely, including prefrontal cortex', 'Isi disiarkan luas, termasuk korteks prefrontal')],
    [tr('Integrated information', 'Informasi terintegrasi'), tr('Integrated causal structure, especially posterior cortex', 'Struktur kausal terintegrasi, terutama korteks posterior')],
    [tr('Higher-order theories', 'Teori tingkat tinggi'), tr('A state represented by another mental state', 'Suatu keadaan direpresentasikan keadaan mental lain')],
    [tr('Recurrent processing', 'Pemrosesan rekuren'), tr('Feedback loops within sensory areas', 'Umpan balik di area sensorik')],
  ];
  return <Frame caption={tr('Simplified statements of what each family emphasises.', 'Pernyataan ringkas penekanan tiap kelompok teori.')}><table><tbody>{rows.map(r => <tr key={r[0]}><th>{r[0]}</th><td>{r[1]}</td></tr>)}</tbody></table></Frame>;
}

export const ZONES = [
  { name: ['Sunlight zone', 'Zona fotik'], from: 0, to: 200, note: ['Photosynthesis possible.', 'Fotosintesis dapat berlangsung.'] },
  { name: ['Twilight zone', 'Zona remang'], from: 200, to: 1000, note: ['Faint light; large daily migrations.', 'Cahaya redup; migrasi harian besar.'] },
  { name: ['Midnight zone', 'Zona gelap'], from: 1000, to: 4000, note: ['No sunlight; vent communities occur at many depths.', 'Tanpa sinar Matahari; komunitas ventilasi ada di berbagai kedalaman.'] },
  { name: ['Abyssal zone', 'Zona abisal'], from: 4000, to: 6000, note: ['Vast sediment plains.', 'Dataran sedimen luas.'] },
  { name: ['Hadal zone', 'Zona hadal'], from: 6000, to: 11000, note: ['Mostly trenches.', 'Sebagian besar palung.'] },
] as const;

export function DepthColumn() {
  const { tr } = useLang();
  const fills = ['#2b6cb0', '#1f4e85', '#163a66', '#10294a', '#0a1a33'];
  return (
    <ol className="zones">
      {ZONES.map((z, i) => <li key={z.from} style={{ background: fills[i], minHeight: 44 + i * 6 }}><b>{tr(...(z.name as unknown as [string, string]))}</b><span className="num">{z.from.toLocaleString('en')}–{z.to.toLocaleString('en')} m</span><span>{tr(...(z.note as unknown as [string, string]))}</span></li>)}
    </ol>
  );
}

function Depth() {
  const { tr } = useLang();
  return <Frame caption={tr('Conventional depth zones; boundaries vary between authors. Heights are not to scale.', 'Zona kedalaman konvensional; batasnya berbeda antarpenulis. Tinggi tidak sesuai skala.')}><DepthColumn /></Frame>;
}

function HabZone() {
  const { tr } = useLang();
  const [lum, set] = useState(1);
  const inner = 0.95 * Math.sqrt(lum), outer = 1.67 * Math.sqrt(lum);
  const px = (au: number) => 20 + Math.min(1, au / 3.2) * 380;
  return (
    <Frame caption={tr('Distance range scaled by the square root of stellar brightness from a commonly quoted solar range (about 0.95–1.67 AU). Real limits also depend on atmosphere and star type.', 'Rentang jarak diskalakan akar kecerlangan bintang dari rentang Matahari yang lazim dikutip (sekitar 0,95–1,67 AU). Batas nyata juga bergantung atmosfer dan jenis bintang.')}>
      <Slider label={tr('Star brightness (Sun = 1)', 'Kecerlangan bintang (Matahari = 1)')} value={lum} min={0.05} max={3} step={0.05} onChange={set} />
      <svg viewBox="0 0 420 90" role="img" aria-label={`${tr('Habitable zone', 'Zona layak huni')}: ${inner.toFixed(2)}–${outer.toFixed(2)} AU`}>
        <line x1={20} x2={400} y1={45} y2={45} stroke="#8796B8" />
        <rect x={px(inner)} y={28} width={px(outer) - px(inner)} height={34} fill="#34D39955" stroke="#34D399" />
        <circle cx={20} cy={45} r={6 + lum * 3} fill="#FBBF24" />
        {[1, 2, 3].map(a => <text key={a} x={px(a)} y={80} textAnchor="middle" className="tick">{a} AU</text>)}
      </svg>
      <p className="num">{inner.toFixed(2)}–{outer.toFixed(2)} AU</p>
    </Frame>
  );
}

function Zeta() {
  const { tr } = useLang();
  const zeros = [14.13, 21.02, 25.01, 30.42, 32.94, 37.59, 40.92, 43.33, 48.01, 49.77];
  const y = (t: number) => 250 - t * 4.6;
  return (
    <Frame caption={tr('The first ten non-trivial zeros (imaginary parts) on the critical line Re s = 1/2. The hypothesis says every non-trivial zero lies on that line.', 'Sepuluh nol taktrivial pertama (bagian imajiner) pada garis kritis Re s = 1/2. Hipotesisnya: semua nol taktrivial ada di garis itu.')}>
      <svg viewBox="0 0 420 270" role="img" aria-label={tr('Critical strip', 'Jalur kritis')}>
        <rect x={110} y={10} width={200} height={240} fill="#A78BFA14" />
        <line x1={110} x2={110} y1={10} y2={250} stroke="#8796B8" /><line x1={310} x2={310} y1={10} y2={250} stroke="#8796B8" />
        <line x1={210} x2={210} y1={10} y2={250} stroke="#22D3EE" strokeDasharray="6 4" />
        {zeros.map(z => <g key={z}><circle cx={210} cy={y(z)} r={4} fill="#FBBF24" /><text x={220} y={y(z) + 4} className="tick">{z}</text></g>)}
        <text x={110} y={265} textAnchor="middle" className="tick">0</text><text x={210} y={265} textAnchor="middle" className="tick">1/2</text><text x={310} y={265} textAnchor="middle" className="tick">1</text>
      </svg>
    </Frame>
  );
}

function Complexity() {
  const { tr } = useLang();
  return (
    <Frame caption={tr('The picture most researchers expect if P ≠ NP. Whether the inner region is strictly smaller is the open question.', 'Gambaran yang diduga kebanyakan peneliti bila P ≠ NP. Apakah wilayah dalam benar-benar lebih kecil adalah pertanyaan terbukanya.')}>
      <svg viewBox="0 0 420 220" role="img" aria-label="P, NP, NP-complete">
        <ellipse cx={210} cy={120} rx={190} ry={92} fill="#A78BFA14" stroke="#A78BFA" />
        <ellipse cx={135} cy={130} rx={80} ry={52} fill="#34D39922" stroke="#34D399" strokeDasharray="6 4" />
        <ellipse cx={305} cy={100} rx={68} ry={40} fill="#FB718522" stroke="#FB7185" />
        <text x={210} y={48} textAnchor="middle" className="vlabel">NP: {tr('answers checkable quickly', 'jawaban cepat diperiksa')}</text>
        <text x={135} y={134} textAnchor="middle" className="vlabel">P: {tr('solvable quickly', 'cepat dipecahkan')}</text>
        <text x={305} y={104} textAnchor="middle" className="vlabel">NP-complete</text>
      </svg>
    </Frame>
  );
}

function Circuit() {
  const { tr } = useLang();
  const [off, set] = useState(false);
  const layers = [[40, 90, 140], [40, 90, 140], [65, 115]];
  const x = [60, 210, 360];
  const hot = new Set(['0-0-1', '0-1-1', '1-1-0']);
  return (
    <Frame caption={tr('A toy “circuit”: interpretability tests whether removing a path changes the behaviour it is claimed to implement.', '“Sirkuit” mainan: interpretabilitas menguji apakah memutus jalur mengubah perilaku yang diklaim dijalankannya.')}>
      <button type="button" className="btn ghost" aria-pressed={off} onClick={() => set(!off)}>{off ? tr('Restore the path', 'Pulihkan jalur') : tr('Ablate the path', 'Putus jalur')}</button>
      <svg viewBox="0 0 420 180" role="img" aria-label={off ? tr('Path removed, output changes', 'Jalur diputus, keluaran berubah') : tr('Path intact', 'Jalur utuh')}>
        {[0, 1].flatMap(l => layers[l].flatMap((a, i) => layers[l + 1].map((b, j) => { const h = hot.has(`${l}-${i}-${j}`); return <line key={`${l}${i}${j}`} x1={x[l]} y1={a} x2={x[l + 1]} y2={b} stroke={h ? '#FBBF24' : '#3B4A72'} strokeWidth={h ? 2.5 : 0.8} strokeDasharray={h && off ? '3 5' : undefined} opacity={h && off ? 0.35 : 1} />; })))}
        {layers.flatMap((col, l) => col.map((y, i) => <circle key={`${l}-${i}`} cx={x[l]} cy={y} r={9} fill={l === 2 && i === 0 ? (off ? '#27324F' : '#FBBF24') : '#60A5FA'} />))}
      </svg>
      <p className="small">{off ? tr('Output unit goes quiet: evidence the path mattered for this input.', 'Unit keluaran padam: bukti jalur itu penting untuk masukan ini.') : tr('Output unit active.', 'Unit keluaran aktif.')}</p>
    </Frame>
  );
}

function Shift() {
  const { tr } = useLang();
  const [d, set] = useState(1);
  const x = Array.from({ length: 41 }, (_, i) => +(-4 + i * 0.25).toFixed(2));
  const g = (m: number) => x.map(v => Math.exp(-((v - m) ** 2) / 2) / Math.sqrt(2 * Math.PI));
  return (
    <Frame caption={tr('Two normal distributions; a model only learns where the training data are.', 'Dua distribusi normal; model hanya belajar di tempat data latih berada.')}>
      <Slider label={tr('Shift', 'Pergeseran')} value={d} min={0} max={3} step={0.25} onChange={set} />
      <LineChart table={false} label={tr('Training and test distributions', 'Distribusi latih dan uji')} x={x} xTitle={tr('Input feature', 'Fitur masukan')} yTitle={tr('Density', 'Kepadatan')}
        series={[{ name: tr('Training', 'Latih'), values: g(-1) }, { name: tr('Deployment', 'Penerapan'), values: g(-1 + d), dashed: true }]} />
    </Frame>
  );
}

const REGISTRY: Record<string, () => ReactNode> = {
  rotation: Rotation, expansion: Expansion, scales: Scales, pagecurve: PageCurve, asymmetry: Asymmetry, cascade: Cascade, pathway: Pathway,
  hallmarks: Hallmarks, theories: Theories, depth: Depth, habzone: HabZone, zeta: Zeta, complexity: Complexity, circuit: Circuit, shift: Shift,
};
export const VIZ_KEYS = Object.keys(REGISTRY);
export default function Viz({ k }: { k: string }) {
  const C = REGISTRY[k];
  return C ? <C /> : null;
}

export { Bars, Slider };
