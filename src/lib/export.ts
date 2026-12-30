import { FIELDS, citation, type Concept } from './builder';
import type { Dataset, Edge, L, Publication, Question } from '../data/schema';

export type SaveResult = 'saved' | 'declined' | 'unavailable';

/** Uses the host's download capability when the app runs as a Claude artifact, otherwise a normal browser download. */
export async function saveFile(filename: string, data: string | Blob): Promise<SaveResult> {
  const host = (globalThis as { claude?: { use?: (n: string) => Promise<{ save(o: { filename: string; data: string | Blob }): Promise<unknown> } | null> } }).claude;
  if (host?.use) {
    try {
      const d = await host.use('downloads');
      if (!d) return 'unavailable';
      await d.save({ filename, data });
      return 'saved';
    } catch { return 'declined'; }
  }
  const url = URL.createObjectURL(typeof data === 'string' ? new Blob([data], { type: 'text/plain;charset=utf-8' }) : data);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'saved';
}

export function questionMarkdown(q: Question, lang: 'en' | 'id', statusText: string, pubs: Publication[]): string {
  const x = (l: L) => l[lang], en = lang === 'en';
  const sec = (h: string, items: string[]) => (items.length ? `\n## ${h}\n\n${items.map(i => `- ${i}`).join('\n')}\n` : '');
  const refs = (r: string[]) => (r.length ? ` [${r.join(', ')}]` : '');
  return `# ${x(q.title)}\n\n${x(q.formulation)}\n\n**${en ? 'Status' : 'Status'}:** ${statusText}. ${x(q.statusNote)}\n**${en ? 'Last reviewed' : 'Tinjauan terakhir'}:** ${q.reviewed ?? (en ? 'not reviewed' : 'belum ditinjau')}\n`
    + sec(en ? 'What we know' : 'Yang diketahui', q.known.map(k => `(${k.cls}) ${x(k.text)}${refs(k.refs)}`))
    + sec(en ? 'What we do not know' : 'Yang belum diketahui', q.unknown.map(u => x(u.text)))
    + sec(en ? 'Current hypotheses' : 'Hipotesis saat ini', q.hypotheses.map(h => `${x(h.name)} (${h.cls}): ${x(h.text)}${refs(h.refs)}`))
    + sec(en ? 'What could resolve it' : 'Yang dapat menuntaskannya', q.resolve.map(x))
    + sec(en ? 'References' : 'Referensi', pubs.map(p => `[${p.id}] ${citation(p)}`))
    + `\n---\nAtlas of the Unknown. ${en ? 'AI-assisted curation, not peer reviewed.' : 'Kurasi berbantuan AI, belum ditelaah sejawat.'}\n`;
}

export function conceptMarkdown(c: Concept, labels: Record<string, string>): string {
  return `# ${c.title}\n\n` + FIELDS.filter(f => f !== 'title').map(f => `## ${labels[f]}\n\n${c[f]}\n`).join('\n')
    + `\n---\n${c.lang === 'en' ? 'Rule-based draft from Atlas of the Unknown. Verify every statement and source before use.' : 'Draf berbasis aturan dari Atlas of the Unknown. Verifikasi setiap pernyataan dan sumber sebelum dipakai.'}\n`;
}

export function bibtex(pubs: Publication[]): string {
  const e = (s: string) => s.replace(/[&%#_]/g, m => `\\${m}`);
  return pubs.map(p => `@${p.type === 'preprint' || p.type === 'web' ? 'misc' : 'article'}{${p.id},\n  author = {${e(p.authors.replace(/ et al\.$/, ' and others'))}},\n  title = {${e(p.title)}},\n  journal = {${e(p.venue)}},\n  year = {${p.year}},\n  ${p.doi ? `doi = {${p.doi}}` : `url = {${p.url}}`}\n}`).join('\n\n') + '\n';
}

export const graphJson = (qs: Question[], edges: Edge[]) => {
  const ids = new Set(qs.map(q => q.id));
  return JSON.stringify({
    generator: 'Atlas of the Unknown', reviewDate: '2026-12-31',
    nodes: qs.map(q => ({ id: q.id, domain: q.domain, tier: q.tier, statuses: q.statuses, title: q.title })),
    edges: edges.filter(e => ids.has(e.source) && ids.has(e.target)),
  }, null, 2);
};

export const datasetCsv = (list: Dataset[], lang: 'en' | 'id') => {
  const c = (s: string) => `"${s.replace(/"/g, '""')}"`;
  return ['name,url,source,format,license,checked', ...list.map(d => [d.name, d.url, d.source, d.format, d.license[lang], d.checked.date].map(c).join(','))].join('\n') + '\n';
};
