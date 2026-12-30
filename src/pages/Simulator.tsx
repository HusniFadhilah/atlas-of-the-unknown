import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import { useLang } from '../i18n';
import { PageHead, Field, Segmented } from '../components/ui';
import { LineChart, DataTable } from '../components/Charts';
import { orbit, rotation, doubleSlit, samplePattern, collatz, COLLATZ_MAX, trainNet, lotkaVolterra, diffusion, stommel } from '../lib/sims';
import { useReducedMotion } from '../components/useEnv';

function Range({ label, value, min, max, step, set }: { label: string; value: number; min: number; max: number; step: number; set: (v: number) => void }) {
  return <label className="slider"><span>{label}: <b className="num">{value}</b></span><input type="range" min={min} max={max} step={step} value={value} onChange={e => set(+e.target.value)} /></label>;
}

function Frame({ controls, output, logic, assumptions, explain, limits }: { controls: ReactNode; output: ReactNode; logic: string; assumptions: string[]; explain: string; limits: string }) {
  const { tr } = useLang();
  return (
    <div className="sim">
      <p>{explain}</p>
      <div className="sim-controls">{controls}</div>
      <div className="sim-output">{output}</div>
      <h3>{tr('How it works', 'Cara kerja')}</h3><p className="num small">{logic}</p>
      <h3>{tr('Assumptions', 'Asumsi')}</h3><ul>{assumptions.map(a => <li key={a}>{a}</li>)}</ul>
      <h3>{tr('Limitations', 'Keterbatasan')}</h3><p>{limits}</p>
    </div>
  );
}

function Orbit() {
  const { tr } = useLang();
  const [v, setV] = useState(1.2);
  const r = useMemo(() => orbit(v), [v]);
  const reach = Math.max(1.5, ...r.path.map(p => Math.min(8, Math.max(Math.abs(p[0]), Math.abs(p[1])))));
  const s = 150 / reach;
  return <Frame
    explain={tr('Launch a small body sideways and watch what gravity does with it.', 'Luncurkan benda kecil ke samping dan lihat apa yang dilakukan gravitasi.')}
    controls={<Range label={tr('Launch speed (1 = circular)', 'Laju awal (1 = lingkaran)')} value={v} min={0.6} max={1.6} step={0.05} set={setV} />}
    output={<><svg viewBox="-160 -160 320 320" role="img" aria-label={tr('Orbit path', 'Lintasan orbit')}><circle r={6} fill="#FBBF24" /><polyline points={r.path.map(p => `${p[0] * s},${-p[1] * s}`).join(' ')} fill="none" stroke="#60A5FA" strokeWidth={2} /><circle cx={s} cy={0} r={4} fill="#F8FAFC" /></svg>
      <p role="status">{r.bound ? tr('Bound: energy is negative, so the path closes into an ellipse.', 'Terikat: energi negatif, lintasan menutup menjadi elips.') : tr('Unbound: energy is positive, so the body escapes.', 'Tak terikat: energi positif, benda lepas.')} <span className="num">E = {r.e0.toFixed(3)} → {r.e1.toFixed(3)}</span></p></>}
    logic="a = −r / |r|³ (GM = 1), leapfrog, Δt = 0.01"
    assumptions={[tr('One fixed central mass.', 'Satu massa pusat tetap.'), tr('Newtonian gravity, no drag, no other bodies.', 'Gravitasi Newton, tanpa hambatan atau benda lain.')]}
    limits={tr('Very close passes lose accuracy; relativity is absent.', 'Lintasan sangat dekat kurang akurat; tanpa relativitas.')} />;
}

function Galaxy() {
  const { tr } = useLang();
  const [disc, setDisc] = useState(10), [halo, setHalo] = useState(0.7), [core, setCore] = useState(4);
  const r = rotation(disc, halo, core);
  return <Frame
    explain={tr('Stars far out should slow down if only visible matter pulled on them. Add an unseen halo and compare.', 'Bintang jauh mestinya melambat bila hanya materi tampak yang menarik. Tambahkan halo tak terlihat dan bandingkan.')}
    controls={<><Range label={tr('Visible mass', 'Massa tampak')} value={disc} min={2} max={20} step={1} set={setDisc} /><Range label={tr('Halo strength', 'Kekuatan halo')} value={halo} min={0} max={1.2} step={0.05} set={setHalo} /><Range label={tr('Halo core radius', 'Radius inti halo')} value={core} min={1} max={10} step={1} set={setCore} /></>}
    output={<LineChart label={tr('Rotation curve', 'Kurva rotasi')} x={r.map(p => +p.r.toFixed(1))} xTitle={tr('Radius (arbitrary units)', 'Radius (satuan bebas)')} yTitle={tr('Orbital speed', 'Laju orbit')} series={[{ name: tr('Visible matter only', 'Materi tampak saja'), values: r.map(p => p.visible), dashed: true }, { name: tr('With halo', 'Dengan halo'), values: r.map(p => p.total) }]} />}
    logic="v² = M(<r)/r + v_halo²·(1 − (rc/r)·atan(r/rc))"
    assumptions={[tr('Spherical approximation for both components.', 'Pendekatan bola untuk kedua komponen.'), tr('Arbitrary units; not fitted to any galaxy.', 'Satuan bebas; tidak dicocokkan ke galaksi mana pun.')]}
    limits={tr('A halo that fits a curve does not show what it is made of, and modified gravity can also reshape curves.', 'Halo yang cocok tidak menunjukkan komposisinya, dan gravitasi termodifikasi juga dapat mengubah kurva.')} />;
}

function Quantum() {
  const { tr } = useLang();
  const [sep, setSep] = useState(4), [width, setWidth] = useState(1), [coh, setCoh] = useState(1), [count, setCount] = useState(400);
  const dist = doubleSlit(sep, width, coh);
  const dots = samplePattern(dist, count, 11);
  return <Frame
    explain={tr('Each particle lands at one random spot; only many together show the pattern. Lower coherence to mimic learning which slit was used.', 'Tiap partikel jatuh di satu titik acak; pola baru muncul dari banyak partikel. Turunkan koherensi untuk meniru diketahuinya celah yang dilalui.')}
    controls={<><Range label={tr('Slit separation', 'Jarak celah')} value={sep} min={1} max={8} step={0.5} set={setSep} /><Range label={tr('Slit width', 'Lebar celah')} value={width} min={0.2} max={2} step={0.1} set={setWidth} /><Range label={tr('Coherence', 'Koherensi')} value={coh} min={0} max={1} step={0.1} set={setCoh} /><Range label={tr('Particles', 'Partikel')} value={count} min={10} max={2000} step={10} set={setCount} /></>}
    output={<><svg viewBox="0 0 300 90" role="img" aria-label={tr('Detector hits', 'Titik deteksi')}><rect width={300} height={90} fill="#050816" />{dots.map((d, i) => <circle key={i} cx={((d.x + 1.5) / 3) * 300} cy={d.y * 90} r={0.9} fill="#22D3EE" />)}</svg>
      <LineChart label={tr('Probability', 'Probabilitas')} x={dist.map(d => +d.x.toFixed(2))} yTitle={tr('Relative probability', 'Probabilitas relatif')} table={false} series={[{ name: 'I', values: dist.map(d => d.y) }]} /></>}
    logic="I(s) ∝ sinc²(π·w·s) · (1 + γ·cos(2π·d·s)) / 2"
    assumptions={[tr('Far-field, identical slits, one wavelength.', 'Medan jauh, celah identik, satu panjang gelombang.'), tr('Random positions come from a seeded pseudo-random generator.', 'Posisi acak berasal dari pembangkit semu berbenih.')]}
    limits={tr('Shows the standard probability rule; it takes no side on what measurement is.', 'Menunjukkan aturan probabilitas baku; tidak memihak tentang hakikat pengukuran.')} />;
}

function Sequence() {
  const { tr, lang } = useLang();
  const [n, setN] = useState('27');
  const o = collatz(Number(n));
  return <Frame
    explain={tr('Halve even numbers, triple odd ones and add one. Does every start reach 1?', 'Bagi dua bilangan genap, kalikan tiga bilangan ganjil lalu tambah satu. Apakah semua awal mencapai 1?')}
    controls={<Field label={tr(`Start (1 to ${COLLATZ_MAX.toLocaleString('en')})`, `Awal (1 sampai ${COLLATZ_MAX.toLocaleString('id')})`)}><input inputMode="numeric" value={n} onChange={e => setN(e.target.value.replace(/\D/g, '').slice(0, 10))} /></Field>}
    output={o ? <><p>{tr(`${o.length - 1} steps, peak ${Math.max(...o).toLocaleString('en')}.`, `${o.length - 1} langkah, puncak ${Math.max(...o).toLocaleString(lang)}.`)}</p>{o.length > 1 && <LineChart label="Collatz" x={o.map((_, i) => i)} xTitle={tr('Step', 'Langkah')} series={[{ name: 'n', values: o }]} />}</> : <p className="warn" role="alert">{tr('Enter a whole number inside the range.', 'Masukkan bilangan bulat dalam rentang.')}</p>}
    logic="n → n/2 (even), 3n+1 (odd)"
    assumptions={[tr('Exact integer arithmetic within the input limit.', 'Aritmetika bulat eksak dalam batas masukan.')]}
    limits={tr('Examples cannot prove the statement for all numbers.', 'Contoh tidak dapat membuktikan pernyataan untuk semua bilangan.')} />;
}

function Network() {
  const { tr } = useLang();
  const [hidden, setHidden] = useState(8), [epochs, setEpochs] = useState(600), [noise, setNoise] = useState(0.2), [shift, setShift] = useState(1.5);
  const r = useMemo(() => trainNet(hidden, epochs, noise, shift), [hidden, epochs, noise, shift]);
  const lo = Math.min(-1, -1 + shift), hi = Math.max(1, 1 + shift);
  const xs = Array.from({ length: 90 }, (_, i) => lo + (i / 89) * (hi - lo));
  return <Frame
    explain={tr('A tiny network learns a wave from 40 noisy points between −1 and 1, then is tested somewhere else.', 'Jaringan mungil belajar gelombang dari 40 titik berderau antara −1 dan 1, lalu diuji di tempat lain.')}
    controls={<><Range label={tr('Hidden units', 'Unit tersembunyi')} value={hidden} min={1} max={16} step={1} set={setHidden} /><Range label={tr('Training passes', 'Putaran latih')} value={epochs} min={50} max={1500} step={50} set={setEpochs} /><Range label={tr('Noise', 'Derau')} value={noise} min={0} max={1} step={0.1} set={setNoise} /><Range label={tr('Test shift', 'Geseran uji')} value={shift} min={0} max={2} step={0.1} set={setShift} /></>}
    output={<><LineChart label={tr('True function and network', 'Fungsi asli dan jaringan')} x={xs.map(v => +v.toFixed(2))} xTitle="x" table={false} series={[{ name: tr('True', 'Asli'), values: xs.map(r.f), dashed: true }, { name: tr('Network', 'Jaringan'), values: xs.map(r.predict) }]} />
      <DataTable head={[tr('Measure', 'Ukuran'), tr('Mean squared error', 'Galat kuadrat rata-rata')]} rows={[[tr('Training', 'Latih'), +r.trainError.toFixed(4)], [tr('Same range', 'Rentang sama'), +r.inError.toFixed(4)], [tr('Shifted range', 'Rentang bergeser'), +r.shiftError.toFixed(4)]]} />
      <p role="status">{tr('Error on the training range', 'Galat pada rentang latih')} <span className="num">{r.inError.toFixed(3)}</span>, {tr('on the shifted range', 'pada rentang bergeser')} <span className="num">{r.shiftError.toFixed(3)}</span>.</p></>}
    logic="ŷ = b + Σ c·tanh(a·x + w); stochastic gradient descent, rate 0.04"
    assumptions={[tr('One hidden layer, one input, fixed seed.', 'Satu lapisan tersembunyi, satu masukan, benih tetap.')]}
    limits={tr('A one-dimensional toy says nothing about how large models generalise.', 'Mainan satu dimensi tidak menjelaskan bagaimana model besar melakukan generalisasi.')} />;
}

function Ecosystem() {
  const { tr } = useLang();
  const [a, setA] = useState(1), [b, setB] = useState(0.1), [c, setC] = useState(1), [d, setD] = useState(0.05);
  const r = lotkaVolterra(a, b, c, d).filter((_, i) => i % 5 === 0);
  return <Frame
    explain={tr('Predators and prey chase each other in cycles.', 'Pemangsa dan mangsa saling mengejar dalam siklus.')}
    controls={<><Range label={tr('Prey growth', 'Pertumbuhan mangsa')} value={a} min={0.2} max={2} step={0.1} set={setA} /><Range label={tr('Predation', 'Pemangsaan')} value={b} min={0.02} max={0.3} step={0.01} set={setB} /><Range label={tr('Predator death', 'Kematian pemangsa')} value={c} min={0.2} max={2} step={0.1} set={setC} /><Range label={tr('Conversion', 'Konversi')} value={d} min={0.01} max={0.2} step={0.01} set={setD} /></>}
    output={<LineChart label={tr('Populations over time', 'Populasi dari waktu ke waktu')} x={r.map(p => +p.t.toFixed(1))} xTitle={tr('Time', 'Waktu')} yTitle={tr('Population', 'Populasi')} series={[{ name: tr('Prey', 'Mangsa'), values: r.map(p => p.prey) }, { name: tr('Predators', 'Pemangsa'), values: r.map(p => p.pred), dashed: true }]} />}
    logic="x' = a·x − b·x·y; y' = d·x·y − c·y (RK4)"
    assumptions={[tr('Well mixed, unlimited food for prey, no age structure.', 'Tercampur merata, pakan mangsa tak terbatas, tanpa struktur usia.')]}
    limits={tr('Real ecosystems have many species, limits and noise; neat cycles are rare.', 'Ekosistem nyata banyak spesies, batas, dan derau; siklus rapi jarang.')} />;
}

function Diffusion() {
  const { tr } = useLang();
  const reduced = useReducedMotion();
  const [rewire, setRewire] = useState(0.05), [p, setP] = useState(0.35);
  const r = useMemo(() => diffusion(rewire, p), [rewire, p]);
  const [frame, setFrame] = useState(0), [play, setPlay] = useState(false);
  useEffect(() => { setFrame(reduced ? r.frames.length - 1 : 0); setPlay(!reduced); }, [r, reduced]);
  useEffect(() => {
    if (!play) return;
    const t = setInterval(() => setFrame(f => { if (f >= r.frames.length - 1) { setPlay(false); return f; } return f + 1; }), 300);
    return () => clearInterval(t);
  }, [play, r]);
  const n = r.adj.length, pos = (i: number) => [Math.cos((i / n) * Math.PI * 2) * 140, Math.sin((i / n) * Math.PI * 2) * 140];
  const state = r.frames[Math.min(frame, r.frames.length - 1)];
  const counts = (k: number) => r.frames.map(f => f.filter(s => s === k).length);
  return <Frame
    explain={tr('Something spreads through a ring of neighbours. A few long-range shortcuts change everything.', 'Sesuatu menyebar di lingkaran tetangga. Beberapa jalan pintas jauh mengubah segalanya.')}
    controls={<><Range label={tr('Share of rewired links', 'Porsi tautan diacak')} value={rewire} min={0} max={0.5} step={0.01} set={setRewire} /><Range label={tr('Transmission chance', 'Peluang penularan')} value={p} min={0.05} max={0.8} step={0.05} set={setP} /></>}
    output={<><svg viewBox="-150 -150 300 300" role="img" aria-label={tr('Spreading on a network', 'Penyebaran di jaringan')}>
        {r.adj.map((a, i) => a.filter(j => j > i).map(j => <line key={`${i}-${j}`} x1={pos(i)[0]} y1={pos(i)[1]} x2={pos(j)[0]} y2={pos(j)[1]} stroke="#60A5FA33" />))}
        {state.map((s, i) => s === 1 ? <rect key={i} x={pos(i)[0] - 4} y={pos(i)[1] - 4} width={8} height={8} fill="#FBBF24" /> : <circle key={i} cx={pos(i)[0]} cy={pos(i)[1]} r={3.5} fill={s === 2 ? '#34D399' : '#475478'} />)}
      </svg>
      <p className="legend-text small">{tr('Grey circle: untouched. Amber square: spreading. Green circle: done.', 'Lingkaran abu: belum kena. Persegi kuning: menyebar. Lingkaran hijau: selesai.')}</p>
      <Range label={tr('Time step', 'Langkah waktu')} value={Math.min(frame, r.frames.length - 1)} min={0} max={r.frames.length - 1} step={1} set={v => { setPlay(false); setFrame(v); }} />
      <p><button type="button" className="btn ghost" onClick={() => { if (!play && frame >= r.frames.length - 1) setFrame(0); setPlay(!play); }}>{play ? tr('Pause', 'Jeda') : tr('Play', 'Putar')}</button></p>
      <LineChart label={tr('Nodes spreading and done', 'Simpul menyebar dan selesai')} x={r.frames.map((_, i) => i)} xTitle={tr('Step', 'Langkah')} series={[{ name: tr('Spreading', 'Menyebar'), values: counts(1) }, { name: tr('Done', 'Selesai'), values: counts(2), dashed: true }]} /></>}
    logic="SIR on 80 nodes, 2 neighbours each side; recovery chance 0.3 per step"
    assumptions={[tr('Every link transmits equally; recovered nodes stay immune.', 'Tiap tautan menular sama; simpul pulih tetap kebal.'), tr('One seeded random run.', 'Satu kali jalan acak berbenih.')]}
    limits={tr('One run of a small network; not an epidemic forecast.', 'Satu jalannya jaringan kecil; bukan prakiraan wabah.')} />;
}

function Ocean() {
  const { tr } = useLang();
  const [f, setF] = useState(1.1);
  const warm = stommel(f, 'warm'), salty = stommel(f, 'salty');
  const split = Math.abs(warm[warm.length - 1].q - salty[salty.length - 1].q) > 0.1;
  return <Frame
    explain={tr('Two boxes of water, warm south and cold north. Heat drives overturning one way, salt the other. In a middle range the answer depends on where you started.', 'Dua kotak air, selatan hangat dan utara dingin. Panas mendorong sirkulasi ke satu arah, garam ke arah lain. Di rentang tengah hasilnya bergantung titik awal.')}
    controls={<Range label={tr('Freshwater forcing', 'Paksaan air tawar')} value={f} min={0.6} max={1.5} step={0.05} set={setF} />}
    output={<><LineChart label={tr('Overturning strength', 'Kekuatan sirkulasi')} x={warm.map(p => +p.t.toFixed(1))} xTitle={tr('Time (model units)', 'Waktu (satuan model)')} yTitle={tr('Overturning q (positive = thermal)', 'Sirkulasi q (positif = termal)')} series={[{ name: tr('Started warm-driven', 'Mulai didorong panas'), values: warm.map(p => p.q) }, { name: tr('Started salt-driven', 'Mulai didorong garam'), values: salty.map(p => p.q), dashed: true }]} />
      <p role="status">{split ? tr('Two stable states: history matters here.', 'Dua keadaan stabil: sejarah berpengaruh di sini.') : tr('Both starts end in the same state.', 'Kedua awal berakhir di keadaan sama.')}</p></>}
    logic="T' = 3 − T(1+|q|); S' = F − S(0.3+|q|); q = T − S"
    assumptions={[tr('Stommel-type two-box model, dimensionless.', 'Model dua kotak tipe Stommel, nirdimensi.')]}
    limits={tr('No geography, wind or eddies; it cannot tell when a real current might change.', 'Tanpa geografi, angin, atau pusaran; tak bisa memprediksi kapan arus nyata berubah.')} />;
}

export default function Simulator() {
  const { tr } = useLang();
  const sims: [string, string, () => ReactNode][] = [
    ['orbit', tr('Orbits', 'Orbit'), Orbit], ['rotation', tr('Galaxy rotation', 'Rotasi galaksi'), Galaxy], ['quantum', tr('Quantum probability', 'Probabilitas kuantum'), Quantum],
    ['sequence', tr('Number sequences', 'Barisan bilangan'), Sequence], ['network', tr('Neural network', 'Jaringan saraf'), Network], ['ecosystem', tr('Ecosystem', 'Ekosistem'), Ecosystem],
    ['diffusion', tr('Network spread', 'Penyebaran jaringan'), Diffusion], ['ocean', tr('Ocean circulation', 'Sirkulasi laut'), Ocean],
  ];
  const [params, setParams] = useSearchParams();
  const id = sims.some(s => s[0] === params.get('s')) ? params.get('s')! : 'orbit';
  const Active = sims.find(s => s[0] === id)![2] as () => React.JSX.Element;
  return (
    <>
      <PageHead title={tr('Discovery simulator', 'Simulator penemuan')}>{tr('Eight toy models. They teach a mechanism; none of them is evidence about the real world.', 'Delapan model mainan. Semuanya mengajarkan mekanisme; tak satu pun menjadi bukti tentang dunia nyata.')}</PageHead>
      <Segmented label={tr('Experiment', 'Eksperimen')} value={id} onChange={v => setParams({ s: v }, { replace: true })} options={sims.map(s => [s[0], s[1]])} />
      <Active key={id} />
    </>
  );
}
