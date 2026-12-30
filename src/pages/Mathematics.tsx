import { useState } from 'react';
import { Link } from 'react-router';
import { byId, type L } from '../data';
import { useLang } from '../i18n';
import { PageHead, Refs, StatusTag, Field } from '../components/ui';
import { LineChart } from '../components/Charts';
import Viz from '../components/Viz';
import { collatz, COLLATZ_MAX, COLLATZ_STEPS } from '../lib/sims';

const l = (en: string, id: string): L => ({ en, id });
const PROBLEMS: { id: string; terms: [L, L][]; history: L; partial: L; refs: string[]; viz?: string }[] = [
  { id: 'riemann', viz: 'zeta', refs: ['clay_list', 'clay_news26', 'lean_rh26'], history: l('Posed by Riemann in 1859; named a Millennium Prize Problem in 2000. A formally verified proof, developed with the AI model Claude, was announced in November 2026 and Clay lists the problem as “Active”.', 'Diajukan Riemann pada 1859; ditetapkan sebagai Masalah Hadiah Milenium pada 2000. Bukti terverifikasi formal, dikembangkan bersama model AI Claude, diumumkan November 2026 dan Clay mencantumkan masalah ini “Active”.'), partial: l('Infinitely many zeros were long known to lie on the critical line, and very many have been checked numerically.', 'Sudah lama diketahui bahwa tak hingga banyaknya nol berada di garis kritis, dan sangat banyak yang dicek secara numerik.'), terms: [[l('Zeta function', 'Fungsi zeta'), l('ζ(s) = Σ 1/nˢ for Re s > 1, extended analytically to the rest of the plane.', 'ζ(s) = Σ 1/nˢ untuk Re s > 1, diperluas secara analitik ke bidang lainnya.')], [l('Non-trivial zero', 'Nol taktrivial'), l('A zero with real part between 0 and 1.', 'Nol dengan bagian real antara 0 dan 1.')]] },
  { id: 'p-vs-np', viz: 'complexity', refs: ['cook71', 'fortnow09', 'clay_list'], history: l('Made precise by Cook in 1971.', 'Dirumuskan secara ketat oleh Cook pada 1971.'), partial: l('Several broad proof techniques have been shown unable to settle it.', 'Beberapa teknik pembuktian umum terbukti tidak mampu menuntaskannya.'), terms: [[l('P', 'P'), l('Decision problems solvable in polynomial time.', 'Masalah keputusan yang dapat diselesaikan dalam waktu polinomial.')], [l('NP', 'NP'), l('Problems whose yes-answers can be checked in polynomial time.', 'Masalah yang jawaban “ya”-nya dapat diperiksa dalam waktu polinomial.')]] },
  { id: 'collatz', refs: ['tao22', 'barina21', 'barina25'], history: l('Usually attributed to Lothar Collatz, in the 1930s.', 'Lazim dikaitkan dengan Lothar Collatz pada 1930-an.'), partial: l('Tao showed that almost all orbits, in a logarithmic-density sense, get below any function that grows to infinity. Computation reported in 2025 checked every start up to 2⁷¹.', 'Tao menunjukkan hampir semua orbit, dalam arti kerapatan logaritmik, turun di bawah fungsi apa pun yang menuju tak hingga. Komputasi yang dilaporkan 2025 memeriksa semua nilai awal hingga 2⁷¹.'), terms: [[l('Orbit', 'Orbit'), l('The sequence produced by repeating the rule.', 'Barisan hasil pengulangan aturan.')]] },
  { id: 'navier-stokes', refs: ['clay_list', 'openai_ns', 'clay_news26'], history: l('The equations date to the 19th century; Leray constructed weak solutions in 1934. A forced-case blow-up was announced in September 2026.', 'Persamaannya berasal dari abad ke-19; Leray membangun solusi lemah pada 1934. Kerusakan pada kasus bergaya diumumkan September 2026.'), partial: l('Global smooth solutions are known in two dimensions and for small data in three.', 'Solusi mulus global diketahui dalam dua dimensi dan untuk data kecil dalam tiga dimensi.'), terms: [[l('Blow-up', 'Blow-up'), l('A quantity becoming unbounded in finite time.', 'Suatu besaran menjadi tak terbatas dalam waktu hingga.')]] },
  { id: 'bsd', refs: ['clay_list', 'clay_news26'], history: l('Formulated in the 1960s from computer experiments. A document proposing a solution appeared in December 2026.', 'Dirumuskan pada 1960-an dari eksperimen komputer. Dokumen yang mengusulkan solusi muncul Desember 2026.'), partial: l('Important cases of rank 0 and 1 were established before that.', 'Kasus penting untuk rank 0 dan 1 sudah dibuktikan sebelumnya.'), terms: [[l('Rank', 'Rank'), l('The number of independent rational points of infinite order.', 'Banyaknya titik rasional bebas berorde tak hingga.')]] },
  { id: 'hodge', refs: ['clay_list'], history: l('Proposed by Hodge around 1950.', 'Diajukan Hodge sekitar 1950.'), partial: l('Known for degree-two classes (the Lefschetz (1,1) theorem).', 'Sudah diketahui untuk kelas derajat dua (teorema Lefschetz (1,1)).'), terms: [[l('Algebraic cycle', 'Siklus aljabar'), l('A formal combination of subvarieties.', 'Kombinasi formal subvarietas.')]] },
  { id: 'yang-mills', refs: ['clay_list'], history: l('Yang–Mills theory dates to 1954.', 'Teori Yang–Mills berasal dari 1954.'), partial: l('Physicists’ simulations support a mass gap; a rigorous construction is missing.', 'Simulasi fisikawan mendukung adanya celah massa; konstruksi ketatnya belum ada.'), terms: [[l('Mass gap', 'Celah massa'), l('The lightest excitation above the vacuum has positive mass.', 'Eksitasi teringan di atas vakum bermassa positif.')]] },
];

function CollatzLab() {
  const { tr } = useLang();
  const [input, setInput] = useState('27');
  const orbit = collatz(Number(input));
  return (
    <div className="viz">
      <Field label={tr(`Starting number (1 to ${COLLATZ_MAX.toLocaleString('en')})`, `Bilangan awal (1 sampai ${COLLATZ_MAX.toLocaleString('id')})`)}><input inputMode="numeric" value={input} onChange={e => setInput(e.target.value.replace(/\D/g, '').slice(0, 10))} /></Field>
      {orbit ? <>
        <p>{orbit[orbit.length - 1] === 1 ? tr(`Reaches 1 after ${orbit.length - 1} steps; highest value ${Math.max(...orbit).toLocaleString('en')}.`, `Mencapai 1 setelah ${orbit.length - 1} langkah; nilai tertinggi ${Math.max(...orbit).toLocaleString('id')}.`) : tr(`Stopped at the ${COLLATZ_STEPS}-step limit.`, `Berhenti di batas ${COLLATZ_STEPS} langkah.`)}</p>
        {orbit.length > 1 && <LineChart label={tr('Collatz orbit', 'Orbit Collatz')} x={orbit.map((_, i) => i)} xTitle={tr('Step', 'Langkah')} yTitle={tr('Value', 'Nilai')} series={[{ name: 'n', values: orbit }]} />}
      </> : <p role="alert" className="warn">{tr(`Enter a whole number from 1 to ${COLLATZ_MAX.toLocaleString('en')}. The limit keeps the arithmetic exact and the page responsive.`, `Masukkan bilangan bulat dari 1 sampai ${COLLATZ_MAX.toLocaleString('id')}. Batas ini menjaga hitungan tetap eksak dan halaman tetap responsif.`)}</p>}
      <p className="small muted">{tr('Trying numbers, however many, is not a proof: a counterexample could lie beyond any range checked.', 'Mencoba bilangan, sebanyak apa pun, bukan pembuktian: contoh penyangkal bisa berada di luar rentang yang dicek.')}</p>
    </div>
  );
}

/** Finding a subset may take trying all 2^n; checking a proposed one takes one addition pass. */
export function subsetSum(nums: number[], target: number): { found: number[] | null; tried: number } {
  let tried = 0;
  for (let mask = 1; mask < 1 << nums.length; mask++) {
    tried++;
    let s = 0;
    for (let i = 0; i < nums.length; i++) if (mask & (1 << i)) s += nums[i];
    if (s === target) return { found: nums.filter((_, i) => mask & (1 << i)), tried };
  }
  return { found: null, tried };
}

function SubsetLab() {
  const { tr } = useLang();
  const [n, setN] = useState(14);
  const nums = Array.from({ length: n }, (_, i) => ((i + 3) * 7919) % 997 + 11);
  const target = nums.reduce((s, v, i) => s + (i % 3 === 1 ? v : 0), 0);
  const r = subsetSum(nums, target);
  return (
    <div className="viz">
      <label className="slider"><span>{tr('How many numbers', 'Banyak bilangan')}: <b className="num">{n}</b></span><input type="range" min={6} max={20} value={n} onChange={e => setN(+e.target.value)} /></label>
      <p>{tr('Find some of these that add to', 'Cari sebagian yang jumlahnya')} <b className="num">{target}</b>:</p>
      <p className="num wrap">{nums.join(', ')}</p>
      <p>{tr(`Trying subsets one by one found an answer after ${r.tried.toLocaleString('en')} of ${(2 ** n - 1).toLocaleString('en')}. Checking it takes ${r.found?.length ?? 0} additions.`, `Mencoba himpunan bagian satu per satu menemukan jawaban setelah ${r.tried.toLocaleString('id')} dari ${(2 ** n - 1).toLocaleString('id')}. Memeriksanya hanya perlu ${r.found?.length ?? 0} penjumlahan.`)}</p>
      <p className="small muted">{tr('Cleverer algorithms beat this brute force; P versus NP asks whether any can be polynomial for every case.', 'Algoritma yang lebih cerdik mengalahkan cara kasar ini; P versus NP menanyakan apakah ada yang polinomial untuk semua kasus.')}</p>
    </div>
  );
}

export default function Mathematics() {
  const { tr, x } = useLang();
  const [id, setId] = useState('collatz');
  const p = PROBLEMS.find(v => v.id === id)!;
  const q = byId.get(id)!;
  return (
    <>
      <PageHead title={tr('Mathematical unknown', 'Misteri matematika')}>{tr('Precise questions, some of them newly contested. A computer check of many cases is evidence, not proof.', 'Pertanyaan yang presisi, sebagian baru saja diperdebatkan. Pemeriksaan komputer atas banyak kasus adalah petunjuk, bukan bukti.')}</PageHead>
      <Field label={tr('Problem', 'Masalah')}><select value={id} onChange={e => setId(e.target.value)}>{PROBLEMS.map(v => <option key={v.id} value={v.id}>{x(byId.get(v.id)!.title)}</option>)}</select></Field>
      <h2>{x(q.title)}</h2>
      <p>{q.statuses.map(s => <StatusTag key={s} status={s} />)}</p>
      <p className="formulation">{x(q.formulation)}</p>
      <p className="small">{x(q.statusNote)}</p>
      <h3>{tr('Definitions', 'Definisi')}</h3>
      <dl className="facts">{p.terms.map(([a, b]) => <div key={a.en}><dt>{x(a)}</dt><dd>{x(b)}</dd></div>)}</dl>
      <h3>{tr('History', 'Sejarah')}</h3><p>{x(p.history)}</p>
      <h3>{tr('Partial results', 'Hasil parsial')}</h3><p>{x(p.partial)}</p>
      <Refs ids={p.refs} />
      <h3>{tr('Try it', 'Coba sendiri')}</h3>
      {id === 'collatz' ? <CollatzLab /> : id === 'p-vs-np' ? <SubsetLab /> : p.viz ? <Viz k={p.viz} /> : <p className="muted">{tr('No faithful small experiment exists for this one, so the atlas does not fake one.', 'Tidak ada eksperimen kecil yang setia untuk soal ini, jadi atlas tidak memaksakannya.')}</p>}
      <p><Link className="btn" to={`/q/${q.slug}`}>{tr('Open the full entry', 'Buka entri lengkap')}</Link></p>
    </>
  );
}
