import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { L, Status, UnknownKind, Barrier, Method, EdgeType, EvClass } from '../data/schema';

export type Lang = 'en' | 'id';
interface Ctx { lang: Lang; setLang: (l: Lang) => void; x: (l: L) => string; tr: (en: string, id: string) => string }
const LangContext = createContext<Ctx | null>(null);
const KEY = 'atlas-lang';

function initial(): Lang {
  try { const v = localStorage.getItem(KEY); if (v === 'en' || v === 'id') return v; } catch { /* storage unavailable */ }
  return typeof navigator !== 'undefined' && navigator.language?.startsWith('id') ? 'id' : 'en';
}

export function LangProvider({ children, lang: forced }: { children: ReactNode; lang?: Lang }) {
  const [lang, set] = useState<Lang>(forced ?? initial);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const value = useMemo<Ctx>(() => ({
    lang,
    setLang: l => { set(l); try { localStorage.setItem(KEY, l); } catch { /* storage unavailable */ } },
    x: l => l[lang],
    tr: (en, id) => (lang === 'en' ? en : id),
  }), [lang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): Ctx {
  const v = useContext(LangContext);
  if (!v) throw new Error('useLang outside LangProvider');
  return v;
}

const l = (en: string, id: string): L => ({ en, id });

export type Shape = 'circle' | 'diamond' | 'square' | 'triangle' | 'ring' | 'hex' | 'cross';
export const STATUS_META: Record<Status, { label: L; color: string; shape: Shape; meaning: L }> = {
  open: { label: l('Open', 'Terbuka'), color: '#FBBF24', shape: 'circle', meaning: l('No accepted answer.', 'Belum ada jawaban yang diterima.') },
  partially_resolved: { label: l('Partially resolved', 'Terjawab sebagian'), color: '#34D399', shape: 'square', meaning: l('Important parts are established; central parts are not.', 'Bagian penting sudah mapan; bagian inti belum.') },
  competing_explanations: { label: l('Competing explanations', 'Penjelasan bersaing'), color: '#A78BFA', shape: 'diamond', meaning: l('Two or more explanations remain viable.', 'Dua atau lebih penjelasan masih mungkin.') },
  evidence_limited: { label: l('Evidence limited', 'Bukti terbatas'), color: '#60A5FA', shape: 'hex', meaning: l('Available evidence cannot discriminate yet.', 'Bukti yang ada belum dapat membedakan.') },
  observationally_inaccessible: { label: l('Observationally inaccessible', 'Tak terjangkau pengamatan'), color: '#818CF8', shape: 'ring', meaning: l('The relevant system cannot currently be observed.', 'Sistem terkait belum dapat diamati.') },
  technologically_constrained: { label: l('Technologically constrained', 'Terkendala teknologi'), color: '#2DD4BF', shape: 'square', meaning: l('A needed capability does not yet exist.', 'Kemampuan yang dibutuhkan belum ada.') },
  theoretically_unresolved: { label: l('Theoretically unresolved', 'Belum tuntas secara teori'), color: '#C4B5FD', shape: 'cross', meaning: l('No adequate theory or proof.', 'Belum ada teori atau bukti memadai.') },
  under_investigation: { label: l('Under active investigation', 'Sedang aktif diteliti'), color: '#22D3EE', shape: 'triangle', meaning: l('Ongoing programmes could change the picture.', 'Program berjalan dapat mengubah gambaran.') },
  historically_resolved: { label: l('Historically resolved', 'Sudah terjawab'), color: '#86EFAC', shape: 'square', meaning: l('Answered; kept for context.', 'Sudah dijawab; disimpan sebagai konteks.') },
  ill_posed: { label: l('Ill-posed', 'Rumusan bermasalah'), color: '#CBD5E1', shape: 'cross', meaning: l('The question needs reformulation.', 'Pertanyaan perlu dirumuskan ulang.') },
  claimed_resolution: { label: l('Resolution claimed', 'Diklaim terjawab'), color: '#FB7185', shape: 'triangle', meaning: l('A solution has been announced but is not yet accepted.', 'Solusi telah diumumkan tetapi belum diterima.') },
  unreviewed: { label: l('Not reviewed', 'Belum ditinjau'), color: '#7C8AA8', shape: 'ring', meaning: l('A candidate question the atlas has not checked.', 'Pertanyaan kandidat yang belum diperiksa atlas.') },
};

export const KIND_LABEL: Record<UnknownKind, L> = {
  observational: l('Observational', 'Observasional'), experimental: l('Experimental', 'Eksperimental'), theoretical: l('Theoretical', 'Teoretis'),
  computational: l('Computational', 'Komputasional'), measurement: l('Measurement', 'Pengukuran'), data: l('Data', 'Data'), conceptual: l('Conceptual', 'Konseptual'),
};
export const KIND_INFO: Record<UnknownKind, { what: L; strategy: L }> = {
  observational: { what: l('The thing has not been seen, or not well enough.', 'Objeknya belum terlihat, atau belum cukup jelas.'), strategy: l('New surveys and instruments; natural experiments; archival searches.', 'Survei dan instrumen baru; eksperimen alamiah; penelusuran arsip.') },
  experimental: { what: l('No experiment has yet isolated the effect.', 'Belum ada eksperimen yang mengisolasi efeknya.'), strategy: l('Controlled tests, analogue systems, preregistered adversarial designs.', 'Uji terkendali, sistem analog, rancangan adversarial yang dipraregistrasi.') },
  theoretical: { what: l('No adequate theory, or theories that cannot yet be told apart.', 'Belum ada teori memadai, atau teori yang belum bisa dibedakan.'), strategy: l('Sharpen predictions, solve limiting cases, seek discriminating observables.', 'Pertajam prediksi, selesaikan kasus batas, cari observabel pembeda.') },
  computational: { what: l('The model exists but cannot be solved or simulated well enough.', 'Modelnya ada tetapi belum bisa diselesaikan atau disimulasikan dengan baik.'), strategy: l('Better algorithms, surrogate models with error bounds, benchmark problems.', 'Algoritma lebih baik, model pengganti dengan batas galat, soal tolok ukur.') },
  measurement: { what: l('The quantity is known to matter but is not measured precisely or consistently.', 'Besarannya diketahui penting tetapi belum diukur teliti atau konsisten.'), strategy: l('Independent methods, calibration ladders, blind analyses.', 'Metode independen, tangga kalibrasi, analisis buta.') },
  data: { what: l('Records are too few, biased or closed.', 'Catatan terlalu sedikit, bias, atau tertutup.'), strategy: l('Targeted collection, shared standards, open archives, bias correction.', 'Pengumpulan terarah, standar bersama, arsip terbuka, koreksi bias.') },
  conceptual: { what: l('It is not yet clear what would count as an answer.', 'Belum jelas apa yang dapat dianggap jawaban.'), strategy: l('Operational definitions, clarify assumptions, separate sub-questions.', 'Definisi operasional, perjelas asumsi, pisahkan subpertanyaan.') },
};
export const BARRIER_LABEL: Record<Barrier, L> = {
  observability: l('Observability', 'Keteramatan'), energy: l('Energy scale', 'Skala energi'), timescale: l('Timescale', 'Skala waktu'), complexity: l('Complexity', 'Kompleksitas'),
  data_scarcity: l('Data scarcity', 'Kelangkaan data'), theory_gap: l('Theory gap', 'Celah teori'), technology: l('Technology', 'Teknologi'),
  access_ethics: l('Access and ethics', 'Akses dan etika'), precision: l('Precision', 'Presisi'), definition: l('Definition', 'Definisi'),
};
export const METHOD_LABEL: Record<Method, L> = {
  observation: l('Observation', 'Pengamatan'), experiment: l('Experiment', 'Eksperimen'), simulation: l('Simulation', 'Simulasi'), theory: l('Theory', 'Teori'),
  statistics: l('Statistics', 'Statistika'), ml: l('Machine learning', 'Pembelajaran mesin'), proof: l('Mathematical proof', 'Pembuktian matematis'),
  field_survey: l('Field survey', 'Survei lapangan'), genomics: l('Genomics', 'Genomika'), imaging: l('Imaging', 'Pencitraan'), spectroscopy: l('Spectroscopy', 'Spektroskopi'),
  interferometry: l('Interferometry', 'Interferometri'), sampling: l('Sampling', 'Pengambilan sampel'), network: l('Network analysis', 'Analisis jaringan'),
  remote_sensing: l('Remote sensing', 'Penginderaan jauh'), chemistry: l('Chemistry', 'Kimia'),
};
export const EDGE_LABEL: Record<EdgeType, L> = {
  requires: l('Requires understanding of', 'Memerlukan pemahaman tentang'), shares_method: l('Shares a research method with', 'Berbagi metode riset dengan'),
  depends_on_observation: l('Depends on an unresolved observation in', 'Bergantung pada pengamatan yang belum ada di'), requires_technology: l('Requires a technological capability from', 'Memerlukan kemampuan teknologi dari'),
  evidence_for: l('Provides evidence relevant to', 'Memberi bukti relevan bagi'), same_framework: l('Sits in the same theoretical framework as', 'Berada dalam kerangka teori yang sama dengan'),
  competing: l('Competes as an explanation with', 'Bersaing sebagai penjelasan dengan'), interdisciplinary: l('May benefit from joint research with', 'Dapat terbantu riset bersama dengan'),
};
export const EDGE_STATUS: Record<'documented' | 'plausible' | 'speculative', L> = {
  documented: l('Documented', 'Terdokumentasi'), plausible: l('Plausible, curator judgement', 'Masuk akal, penilaian kurator'), speculative: l('Speculative', 'Spekulatif'),
};
export const CLASS_INFO: Record<EvClass, { label: L; why: L }> = {
  A: { label: l('A, established', 'A, mapan'), why: l('Replicated or confirmed by independent lines.', 'Direplikasi atau dikonfirmasi jalur independen.') },
  B: { label: l('B, strong', 'B, kuat'), why: l('Strong evidence with open interpretation or scope.', 'Bukti kuat dengan tafsir atau cakupan yang masih terbuka.') },
  C: { label: l('C, limited', 'C, terbatas'), why: l('Single line, few studies or disputed analysis.', 'Satu jalur, sedikit studi, atau analisis diperdebatkan.') },
  D: { label: l('D, theoretical', 'D, teoretis'), why: l('Rests on theory or models more than observation.', 'Bertumpu pada teori atau model ketimbang pengamatan.') },
  E: { label: l('E, speculative', 'E, spekulatif'), why: l('A proposal without direct support.', 'Usulan tanpa dukungan langsung.') },
};
export const RELATION_LABEL = {
  supports: l('Supports', 'Mendukung'), challenges: l('Challenges', 'Menentang'), replicates: l('Replicates', 'Mereplikasi'), extends: l('Extends', 'Memperluas'), context: l('Context', 'Konteks'),
};
export const KINDS_EV = {
  observation: l('Observation', 'Pengamatan'), experiment: l('Experiment', 'Eksperimen'), model: l('Model', 'Model'), review: l('Review', 'Tinjauan'), proof: l('Proof', 'Bukti matematis'), claim: l('Claim', 'Klaim'),
};
