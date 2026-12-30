import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { questions, edges, datasets, byId, pubById, datasetById, linkedRefs } from '../src/data';
import { topicTrends, TREND_YEARS } from '../src/data/trends';
import { aggregate, candidateLeads, cooccurrence, domainMatrix, duplicateDatasets, growth, keywordCounts, sliceCounts } from '../src/lib/gaps';
import { crossroads } from '../src/lib/crossroads';
import { draft, FIELDS, TEMPLATES } from '../src/lib/builder';
import { bibtex, conceptMarkdown, datasetCsv, graphJson, questionMarkdown } from '../src/lib/export';
import { emptyLibrary, loadLibrary, mergeLibrary, parseLibrary, saveLibrary } from '../src/lib/storage';
import { collatz, COLLATZ_MAX, doubleSlit, lotkaVolterra, orbit, stommel } from '../src/lib/sims';

const q = byId.get('dark-matter')!;
const pubs = linkedRefs(q).map(i => pubById.get(i)!);

describe('research analysis', () => {
  const all = { from: TREND_YEARS[0], to: TREND_YEARS[TREND_YEARS.length - 1] };
  it('filters by date window and aggregates', () => {
    const one = { from: TREND_YEARS[1], to: TREND_YEARS[2] };
    expect(sliceCounts(topicTrends[0].counts, one)).toHaveLength(2);
    expect(aggregate(topicTrends, one)).toHaveLength(2);
    expect(aggregate(topicTrends, all)[0].total).toBe(topicTrends.reduce((s, t) => s + t.counts[0], 0));
  });
  it('returns null growth when it cannot be computed', () => {
    expect(growth([0, 0, 5, 6, 7, 8, 9, 9, 9, 9, 9], all)).toBeNull();
    expect(growth(topicTrends[0].counts, { from: 2024, to: 2024 })).toBeNull();
  });
  it('counts keywords, pairs and cross-domain links', () => {
    expect(keywordCounts(questions)[0].n).toBeGreaterThan(1);
    expect(cooccurrence(questions)[0].n).toBeGreaterThanOrEqual(1);
    const m = domainMatrix(questions, edges);
    m.forEach((row, i) => row.forEach((v, j) => expect(v).toBe(m[j][i])));
  });
  it('detects duplicate datasets and finds none in the catalogue', () => {
    expect(duplicateDatasets(datasets)).toEqual([]);
    expect(duplicateDatasets([{ name: 'a', url: 'https://www.x.org/d/' }, { name: 'b', url: 'http://x.org/d' }])).toHaveLength(1);
  });
  it('is safe with empty input', () => {
    expect(candidateLeads([], [])).toEqual([]);
    expect(keywordCounts([])).toEqual([]);
    expect(crossroads([], [], [], [], () => []).unresolved).toEqual([]);
  });
  it('only proposes leads between pairs with no recorded relationship', () => {
    for (const c of candidateLeads(questions, edges)) {
      if (c.other) expect(edges.some(e => (e.source === c.question && e.target === c.other) || (e.target === c.question && e.source === c.other))).toBe(false);
    }
  });
});

describe('concept builder and export', () => {
  const sets = q.datasets.map(i => datasetById.get(i)!);
  it('fills every field in both languages without inventing sources', () => {
    for (const template of TEMPLATES) for (const lang of ['en', 'id'] as const) {
      const c = draft(q, template, lang, pubs, sets);
      FIELDS.forEach(f => expect(c[f].length).toBeGreaterThan(0));
      const urls = c.references.match(/https:\/\/doi\.org\/\S+/g) ?? [];
      urls.forEach(u => expect(pubs.some(p => p.doi && u.startsWith(`https://doi.org/${p.doi}`))).toBe(true));
    }
  });
  it('marks gaps on unreviewed questions instead of filling them in', () => {
    const c = draft(questions.find(x => x.tier === 'candidate' && !x.hypotheses.length)!, 'master', 'en', [], []);
    expect(c.hypotheses).toBe('[To complete]');
    expect(c.references).toBe('[To complete]');
  });
  it('exports Markdown, BibTeX, CSV and graph JSON', () => {
    expect(questionMarkdown(q, 'en', 'Open', pubs)).toContain('## What we do not know');
    expect(questionMarkdown(q, 'id', 'Terbuka', pubs)).toContain('## Yang belum diketahui');
    expect(conceptMarkdown(draft(q, 'master', 'en', pubs, sets), Object.fromEntries(FIELDS.map(f => [f, f])))).toContain('## methodology');
    expect(bibtex(pubs).match(/@(article|misc)\{/g)).toHaveLength(pubs.length);
    expect(datasetCsv(datasets, 'en').trim().split('\n')).toHaveLength(datasets.length + 1);
    const g = JSON.parse(graphJson(questions.slice(0, 20), edges));
    expect(g.nodes).toHaveLength(20);
    const ids = new Set(g.nodes.map((n: { id: string }) => n.id));
    expect(g.edges.every((e: { source: string; target: string }) => ids.has(e.source) && ids.has(e.target))).toBe(true);
  });
});

describe('collections', () => {
  it('persists through IndexedDB', async () => {
    const lib = { ...emptyLibrary(), saved: ['dark-matter'], notes: { 'dark-matter': 'check' } };
    expect(await saveLibrary(lib)).toBe(true);
    expect(await loadLibrary()).toEqual({ library: lib, persistent: true });
  });
  it('rejects files that are not collections and merges real ones', () => {
    expect(parseLibrary('nope')).toBeNull();
    expect(parseLibrary('{"saved":1}')).toBeNull();
    const a = { ...emptyLibrary(), saved: ['x'] };
    const b = parseLibrary('{"saved":["x","y",3],"concepts":[{}],"notes":{"y":"n","z":5}}')!;
    expect(mergeLibrary(a, b)).toEqual({ saved: ['x', 'y'], concepts: [], notes: { y: 'n' } });
  });
});

describe('toy models', () => {
  it('limits Collatz input and reaches 1', () => {
    expect(collatz(27)!.at(-1)).toBe(1);
    expect(collatz(27)!.length - 1).toBe(111);
    for (const bad of [0, -3, 2.5, COLLATZ_MAX + 1, NaN]) expect(collatz(bad)).toBeNull();
  });
  it('keeps orbital energy nearly constant', () => {
    const o = orbit(1);
    expect(Math.abs(o.e1 - o.e0)).toBeLessThan(1e-3);
    expect(orbit(1.5).bound).toBe(false);
  });
  it('removes fringes without coherence', () => {
    const flat = doubleSlit(4, 1, 0), fringed = doubleSlit(4, 1, 1);
    const turns = (d: { y: number }[]) => d.slice(1, -1).filter((p, i) => p.y > d[i].y && p.y > d[i + 2].y).length;
    expect(turns(fringed)).toBeGreaterThan(turns(flat));
  });
  it('keeps populations positive and shows two circulation states', () => {
    expect(lotkaVolterra(1.1, 0.4, 0.4, 0.1).every(p => p.prey > 0 && p.pred > 0)).toBe(true);
    const warm = stommel(1.1, 'warm').at(-1)!.q, salty = stommel(1.1, 'salty').at(-1)!.q;
    expect(warm * salty).toBeLessThan(0);
  });
});
