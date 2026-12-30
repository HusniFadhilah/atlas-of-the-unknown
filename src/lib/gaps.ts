import type { Edge, Question, Domain, L } from '../data/schema';
import { DOMAINS } from '../data/schema';
import { TREND_YEARS, type Trend } from '../data/trends';

export interface Window { from: number; to: number }

export function sliceCounts(counts: number[], w: Window, years = TREND_YEARS): number[] {
  return counts.filter((_, i) => years[i] >= w.from && years[i] <= w.to);
}

/** Compound annual growth between the mean of the first and last two years of the window; null when it cannot be computed. */
export function growth(counts: number[], w: Window): number | null {
  const s = sliceCounts(counts, w);
  if (s.length < 3) return null;
  const first = (s[0] + s[1]) / 2, last = (s[s.length - 2] + s[s.length - 1]) / 2;
  if (first <= 0 || last <= 0) return null;
  return Math.pow(last / first, 1 / (s.length - 2)) - 1;
}

export function aggregate(series: Trend[], w: Window): { year: number; total: number }[] {
  return TREND_YEARS.map((year, i) => ({ year, total: series.reduce((s, x) => s + x.counts[i], 0) })).filter(r => r.year >= w.from && r.year <= w.to);
}

export function cooccurrence(qs: Question[]): { a: string; b: string; n: number }[] {
  const m = new Map<string, number>();
  qs.forEach(q => {
    const k = [...new Set(q.keywords)].sort();
    k.forEach((a, i) => k.slice(i + 1).forEach(b => m.set(`${a}|${b}`, (m.get(`${a}|${b}`) ?? 0) + 1)));
  });
  return [...m].map(([key, n]) => { const [a, b] = key.split('|'); return { a, b, n }; }).sort((x, y) => y.n - x.n || x.a.localeCompare(y.a));
}

export function keywordCounts(qs: Question[]): { k: string; n: number; domains: Domain[] }[] {
  const m = new Map<string, { n: number; d: Set<Domain> }>();
  qs.forEach(q => new Set(q.keywords).forEach(k => { const v = m.get(k) ?? { n: 0, d: new Set<Domain>() }; v.n++; v.d.add(q.domain); m.set(k, v); }));
  return [...m].map(([k, v]) => ({ k, n: v.n, domains: [...v.d] })).sort((a, b) => b.n - a.n || a.k.localeCompare(b.k));
}

/** Number of recorded relationships between each pair of domains. */
export function domainMatrix(qs: Question[], edges: Edge[]): number[][] {
  const dom = new Map(qs.map(q => [q.id, q.domain]));
  const m = DOMAINS.map(() => DOMAINS.map(() => 0));
  edges.forEach(e => {
    const a = dom.get(e.source), b = dom.get(e.target);
    if (!a || !b) return;
    const i = DOMAINS.indexOf(a), j = DOMAINS.indexOf(b);
    m[i][j]++; if (i !== j) m[j][i]++;
  });
  return m;
}

export function duplicateDatasets<T extends { url: string; name: string }>(list: T[]): T[] {
  const seen = new Set<string>();
  return list.filter(d => {
    const key = d.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/+$/, '').toLowerCase();
    if (seen.has(key)) return true;
    seen.add(key);
    return false;
  });
}

export interface Candidate { question: string; reason: L; other?: string }

/** Rule-based leads. Each needs human review: a sparse link in this library is not proof that nobody has studied it. */
export function candidateLeads(qs: Question[], edges: Edge[]): Candidate[] {
  const out: Candidate[] = [];
  const linked = new Set(edges.flatMap(e => [`${e.source}|${e.target}`, `${e.target}|${e.source}`]));
  qs.forEach((a, i) => qs.slice(i + 1).forEach(b => {
    if (a.domain === b.domain || linked.has(`${a.id}|${b.id}`)) return;
    const shared = a.keywords.filter(k => b.keywords.includes(k));
    if (shared.length >= 2) out.push({ question: a.id, other: b.id, reason: { en: `Shared terms (${shared.join(', ')}) but no recorded relationship between these two domains’ questions.`, id: `Berbagi istilah (${shared.join(', ')}) tetapi belum ada hubungan tercatat antara kedua pertanyaan lintas domain ini.` } });
  }));
  qs.filter(q => q.tier === 'flagship').forEach(q => {
    if (!q.datasets.length) out.push({ question: q.id, reason: { en: 'No verified dataset is linked in this atlas; identifying or building one may be a contribution.', id: 'Belum ada set data terverifikasi yang tertaut di atlas ini; menemukan atau membangunnya bisa menjadi kontribusi.' } });
    const methods = new Set(q.methods);
    if (methods.has('theory') && !methods.has('experiment') && !methods.has('observation')) out.push({ question: q.id, reason: { en: 'Recorded methods are theoretical only; look for any empirical proxy.', id: 'Metode yang tercatat hanya teoretis; cari proksi empirisnya.' } });
  });
  return out;
}
