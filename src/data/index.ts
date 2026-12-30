import type { Domain, L, Question } from './schema';
import { physicsFlagships } from './flagship-physics';
import { lifeFlagships } from './flagship-life';
import { mathFlagships } from './flagship-math';
import { candidates } from './candidates';
import { publications } from './publications';
import { datasets } from './datasets';
import { edges } from './edges';
import { t } from './make';

export * from './schema';
export { publications, datasets, edges };
export const questions: Question[] = [...physicsFlagships, ...lifeFlagships, ...mathFlagships, ...candidates].sort((a, b) => a.n - b.n);
export const byId = new Map(questions.map(q => [q.id, q]));
export const bySlug = new Map(questions.map(q => [q.slug, q]));
export const pubById = new Map(publications.map(p => [p.id, p]));
export const datasetById = new Map(datasets.map(d => [d.id, d]));

export const domainInfo: Record<Domain, { name: L; blurb: L }> = {
  cosmos: { name: t('Cosmology and astrophysics', 'Kosmologi dan astrofisika'), blurb: t('From the first light to other worlds.', 'Dari cahaya pertama sampai dunia lain.') },
  physics: { name: t('Fundamental physics', 'Fisika fundamental'), blurb: t('Matter, forces and what joins them.', 'Materi, gaya, dan pengikatnya.') },
  earth: { name: t('Earth science', 'Ilmu kebumian'), blurb: t('Interior, climate, ice and soil.', 'Interior, iklim, es, dan tanah.') },
  ocean: { name: t('Oceans', 'Samudra'), blurb: t('Circulation, seafloor and deep life.', 'Sirkulasi, dasar laut, dan kehidupan dalam.') },
  life: { name: t('Biology and evolution', 'Biologi dan evolusi'), blurb: t('Origins, form, ageing and ecology.', 'Asal-usul, bentuk, penuaan, dan ekologi.') },
  mind: { name: t('Brain and consciousness', 'Otak dan kesadaran'), blurb: t('Memory, learning, sleep and experience.', 'Memori, belajar, tidur, dan pengalaman.') },
  math: { name: t('Mathematics and computation', 'Matematika dan komputasi'), blurb: t('Proofs, limits and open conjectures.', 'Bukti, batas, dan konjektur terbuka.') },
  ai: { name: t('Artificial intelligence', 'Kecerdasan buatan'), blurb: t('Understanding and trusting learned systems.', 'Memahami dan memercayai sistem pembelajar.') },
  past: { name: t('History and archaeology', 'Sejarah dan arkeologi'), blurb: t('What the record has not yet told us.', 'Yang belum diceritakan jejak masa lalu.') },
  complex: { name: t('Complex systems', 'Sistem kompleks'), blurb: t('Cascades, tipping and collective behaviour.', 'Rambatan, titik kritis, dan perilaku kolektif.') },
};

/** Publications linked to a question through any field, or through its relationships. */
export function linkedRefs(q: Question): string[] {
  const own = [...q.statusRefs, ...q.known.flatMap(x => x.refs), ...q.hypotheses.flatMap(x => x.refs), ...q.evidence.flatMap(x => x.refs)];
  const rel = edges.filter(e => e.source === q.id || e.target === q.id).flatMap(e => e.refs);
  return [...new Set([...own, ...(q.tier === 'flagship' || q.reviewed ? own : rel)])];
}

/** Evidence coverage: how many of seven content sections carry entries. Not a measure of how much is known. */
export function coverage(q: Question): number {
  const parts = [q.known.length, q.unknown.length, q.hypotheses.length, q.evidence.length, q.barriers.length, q.statusRefs.length, q.datasets.length];
  return parts.filter(n => n > 0).length / parts.length;
}

export function relatedIds(id: string): string[] {
  return [...new Set(edges.flatMap(e => (e.source === id ? [e.target] : e.target === id ? [e.source] : [])))];
}
