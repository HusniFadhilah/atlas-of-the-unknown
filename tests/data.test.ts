import { describe, expect, it } from 'vitest';
import { questions, publications, datasets, edges, byId, pubById, datasetById, Question, Publication, Edge, Dataset } from '../src/data';
import { timelines, STAGES } from '../src/data/timelines';
import { topicTrends, crossTrends, TREND_YEARS } from '../src/data/trends';

describe('data integrity', () => {
  it('has at least 100 questions, 15 flagships and 10 domains with 10 entries each', () => {
    expect(questions.length).toBeGreaterThanOrEqual(100);
    expect(questions.filter(q => q.tier === 'flagship')).toHaveLength(15);
    const per = new Map<string, number>();
    questions.forEach(q => per.set(q.domain, (per.get(q.domain) ?? 0) + 1));
    expect(per.size).toBe(10);
    for (const n of per.values()) expect(n).toBe(10);
  });
  it('matches every schema', () => {
    questions.forEach(q => Question.parse(q));
    publications.forEach(p => Publication.parse(p));
    edges.forEach(e => Edge.parse(e));
    datasets.forEach(d => Dataset.parse(d));
  });
  it('has unique ids, slugs, numbers and DOIs', () => {
    const lists: unknown[][] = [questions.map(q => q.id), questions.map(q => q.slug), questions.map(q => q.n), publications.map(p => p.id), publications.flatMap(p => p.doi ?? []), datasets.map(d => d.id)];
    for (const list of lists) expect(new Set(list).size).toBe(list.length);
  });
  it('resolves every reference, dataset and edge endpoint', () => {
    const bad: string[] = [];
    for (const q of questions) {
      [...q.statusRefs, ...q.known.flatMap(x => x.refs), ...q.hypotheses.flatMap(x => x.refs), ...q.evidence.flatMap(x => x.refs)].forEach(r => { if (!pubById.has(r)) bad.push(`${q.id}:${r}`); });
      q.datasets.forEach(d => { if (!datasetById.has(d)) bad.push(`${q.id}:${d}`); });
      q.evidence.forEach(e => { if (e.hyp !== null && e.hyp >= q.hypotheses.length) bad.push(`${q.id}:hyp`); });
    }
    edges.forEach(e => { if (!byId.has(e.source) || !byId.has(e.target)) bad.push(`${e.source}>${e.target}`); e.refs.forEach(r => { if (!pubById.has(r)) bad.push(r); }); });
    timelines.forEach(tl => tl.steps.forEach(s => s.refs.forEach(r => { if (!pubById.has(r)) bad.push(r); })));
    topicTrends.forEach(x => { if (!byId.has(x.question)) bad.push(x.question); });
    expect(bad).toEqual([]);
  });
  it('gives each flagship all required sections, and references for every known claim', () => {
    for (const q of questions.filter(x => x.tier === 'flagship')) {
      expect(q.plain && q.matters && q.limitations && q.viz && q.reviewed, q.id).toBeTruthy();
      for (const part of [q.known, q.unknown, q.hypotheses, q.evidence, q.barriers, q.resolve, q.opportunities, q.statusRefs]) expect(part.length, q.id).toBeGreaterThan(0);
      q.known.forEach(k => expect(k.refs.length, q.id).toBeGreaterThan(0));
    }
  });
  it('requires references on documented edges and labels unreviewed entries', () => {
    edges.filter(e => e.status === 'documented').forEach(e => expect(e.refs.length, `${e.source}>${e.target}`).toBeGreaterThan(0));
    questions.filter(q => !q.reviewed).forEach(q => expect(q.statuses).toEqual(['unreviewed']));
    questions.forEach(q => expect(edges.some(e => e.source === q.id || e.target === q.id), `isolated ${q.id}`).toBe(true));
  });
  it('has seven stages per timeline and full trend series', () => {
    timelines.forEach(tl => expect(tl.steps).toHaveLength(STAGES.length));
    [...topicTrends, ...crossTrends].forEach(x => expect(x.counts).toHaveLength(TREND_YEARS.length));
  });
});
