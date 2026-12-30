import { describe, expect, it } from 'vitest';
import { questions, edges, type Edge } from '../src/data';
import { analyse, buildGraph, layout, shortestPath } from '../src/lib/graph';
import { domino } from '../src/lib/domino';
import { filterQuestions } from '../src/pages/Galaxy';

const n = (id: string) => ({ id, domain: 'math' as const });
const e = (source: string, target: string, type: Edge['type'] = 'shares_method', status: Edge['status'] = 'documented'): Edge =>
  ({ source, target, type, status, refs: [], explanation: { en: 'x', id: 'x' } });

describe('knowledge graph', () => {
  const nodes = ['a', 'b', 'c', 'd'].map(n);
  const links = [e('a', 'b'), e('b', 'c'), e('b', 'a'), e('a', 'zzz'), e('d', 'd')];

  it('keeps one link per pair and drops self links and unknown endpoints', () => {
    const g = buildGraph(nodes, links);
    expect([g.order, g.size]).toEqual([4, 2]);
  });
  it('computes degree, betweenness and connected components', () => {
    const m = analyse(nodes, links);
    expect(m.degree).toEqual({ a: 1, b: 2, c: 1, d: 0 });
    expect(m.betweenness.b).toBeGreaterThan(m.betweenness.a);
    expect(m.components.map(c => c.length)).toEqual([3, 1]);
    expect(m.community.a).toBe(m.community.b);
  });
  it('finds shortest paths and reports when there is none', () => {
    expect(shortestPath(nodes, links, 'a', 'c')).toEqual(['a', 'b', 'c']);
    expect(shortestPath(nodes, links, 'a', 'd')).toBeNull();
    expect(shortestPath(nodes, links, 'a', 'a')).toEqual(['a']);
  });
  it('handles an empty graph', () => {
    expect(analyse([], []).components).toEqual([]);
  });
  it('lays out every question deterministically with finite positions', () => {
    const a = layout(questions, edges, 3), b = layout(questions, edges, 3);
    expect(Object.keys(a)).toHaveLength(questions.length);
    expect(a).toEqual(b);
    expect(Object.values(a).flat().every(Number.isFinite)).toBe(true);
  });
  it('filters by domain, status, tier and text', () => {
    expect(filterQuestions(questions, { domain: 'math' }, 'en').length).toBeGreaterThanOrEqual(10);
    expect(filterQuestions(questions, { status: 'open' }, 'en').every(q => q.statuses.includes('open'))).toBe(true);
    expect(filterQuestions(questions, { tier: 'flagship' }, 'en')).toHaveLength(15);
    expect(filterQuestions(questions, { text: 'DARK MATTER' }, 'en').some(q => q.id === 'dark-matter')).toBe(true);
    expect(filterQuestions(questions, { text: 'qqqqzzz' }, 'en')).toEqual([]);
  });
});

describe('discovery domino', () => {
  it('terminates on cycles and never reports the start or a question twice', () => {
    const cycle = [e('a', 'b'), e('b', 'c'), e('c', 'a')];
    const ids = domino('a', cycle, 10).map(s => s.id);
    expect(ids.sort()).toEqual(['b', 'c']);
  });
  it('separates prerequisites from plausible and speculative links', () => {
    const steps = domino('base', [e('needs', 'base', 'requires'), e('base', 'near'), e('base', 'far', 'shares_method', 'speculative'), e('far', 'further', 'requires', 'documented')]);
    const tier = Object.fromEntries(steps.map(s => [s.id, s.tier]));
    expect(tier.needs).toBe('prerequisite');
    expect(tier.near).toBe('plausible');
    expect(tier.far).toBe('speculative');
  });
  it('does not treat advancing a dependent question as resolving its prerequisite', () => {
    expect(domino('needs', [e('needs', 'base', 'requires')])).toEqual([]);
  });
  it('respects the depth limit', () => {
    expect(domino('a', [e('a', 'b'), e('b', 'c'), e('c', 'd')], 2).map(s => s.id)).toEqual(['b', 'c']);
  });
});
