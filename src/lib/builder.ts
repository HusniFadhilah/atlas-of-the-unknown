import type { Dataset, L, Publication, Question } from '../data/schema';

export const TEMPLATES = ['undergraduate', 'master', 'doctoral', 'journal', 'computational'] as const;
export type Template = (typeof TEMPLATES)[number];
export const FIELDS = ['title', 'background', 'problem', 'motivation', 'gap', 'questions', 'hypotheses', 'datasets', 'methodology', 'evaluation', 'limitations', 'references'] as const;
export type Field = (typeof FIELDS)[number];
export type Concept = { id: string; questionId: string; template: Template; lang: 'en' | 'id'; updated: string } & Record<Field, string>;

const SCOPE: Record<Template, [L, L]> = {
  undergraduate: [{ en: 'Reproduce one published or open-data analysis, then change one clearly stated factor.', id: 'Reproduksi satu analisis terbit atau berbasis data terbuka, lalu ubah satu faktor yang dinyatakan jelas.' }, { en: 'Match to the original result within a tolerance fixed in advance.', id: 'Kecocokan dengan hasil asli dalam toleransi yang ditetapkan di muka.' }],
  master: [{ en: 'Compare two or more methods on the same data under a pre-declared protocol.', id: 'Bandingkan dua metode atau lebih pada data yang sama dengan protokol yang diumumkan di muka.' }, { en: 'Held-out evaluation with uncertainty intervals and an ablation.', id: 'Evaluasi pada data sisihan dengan selang ketidakpastian dan ablasi.' }],
  doctoral: [{ en: 'A programme of three connected studies: characterise the gap, develop a method, test it against independent evidence.', id: 'Program tiga studi terkait: mencirikan celah, mengembangkan metode, mengujinya dengan bukti independen.' }, { en: 'Independent replication, sensitivity analysis and explicit falsification criteria.', id: 'Replikasi independen, analisis kepekaan, dan kriteria falsifikasi yang eksplisit.' }],
  journal: [{ en: 'One sharply bounded claim supported by one primary analysis and one robustness check.', id: 'Satu klaim berbatas tegas yang didukung satu analisis utama dan satu uji ketahanan.' }, { en: 'Effect sizes with uncertainty, compared against a stated baseline.', id: 'Ukuran efek beserta ketidakpastian, dibandingkan dengan garis dasar yang dinyatakan.' }],
  computational: [{ en: 'A simulation or modelling study with versioned code, fixed seeds and a validation target.', id: 'Studi simulasi atau pemodelan dengan kode berversi, seed tetap, dan sasaran validasi.' }, { en: 'Convergence tests, parameter sweeps and comparison with analytic or observed limits.', id: 'Uji konvergensi, sapuan parameter, dan perbandingan dengan batas analitik atau teramati.' }],
};

/** A rule-based draft assembled only from the question's own records. It invents no results and no citations. */
export function draft(q: Question, template: Template, lang: 'en' | 'id', pubs: Publication[], sets: Dataset[]): Concept {
  const x = (l: L) => l[lang];
  const list = (a: string[]) => a.map(s => `- ${s}`).join('\n');
  const todo = lang === 'en' ? '[To complete]' : '[Lengkapi]';
  const [method, evaluation] = SCOPE[template];
  const gap = q.unknown[0] ? x(q.unknown[0].text) : todo;
  return {
    id: `${q.id}-${template}-${Date.now().toString(36)}`, questionId: q.id, template, lang, updated: new Date().toISOString(),
    title: `${x(q.title)} (${lang === 'en' ? 'working title' : 'judul sementara'})`,
    background: q.known.length ? list(q.known.map(k => `${x(k.text)} [${k.refs.join(', ')}]`)) : todo,
    problem: x(q.formulation),
    motivation: q.matters ? x(q.matters) : todo,
    gap,
    questions: q.opportunities.length ? list(q.opportunities.map(x)) : todo,
    hypotheses: q.hypotheses.length ? list(q.hypotheses.map(h => `${x(h.name)}: ${x(h.text)}`)) : todo,
    datasets: sets.length ? list(sets.map(d => `${d.name} (${d.url}) — ${x(d.license)}`)) : todo,
    methodology: x(method),
    evaluation: x(evaluation),
    limitations: [q.limitations ? x(q.limitations) : todo, ...q.barriers.map(b => x(b.text))].join('\n'),
    references: pubs.length ? list(pubs.map(citation)) : todo,
  };
}

export function citation(p: Publication): string {
  return `${p.authors} (${p.year}). ${p.title}. ${p.venue}. ${p.doi ? `https://doi.org/${p.doi}` : p.url}${p.type === 'preprint' ? ' [preprint]' : ''}`;
}
