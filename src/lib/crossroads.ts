import type { Dataset, Domain, Edge, Question, Method, Barrier } from '../data/schema';

export interface Crossroads {
  questions: Record<string, Question[]>;
  sharedMethods: Method[];
  sharedBarriers: Barrier[];
  sharedKeywords: string[];
  bridges: Edge[];
  publications: string[];
  datasets: Dataset[];
  unresolved: Question[];
}

const intersect = <T,>(sets: T[][]): T[] => (sets.length ? [...new Set(sets[0])].filter(x => sets.every(s => s.includes(x))) : []);

/** Everything here is computed from the atlas's own records. */
export function crossroads(domains: Domain[], qs: Question[], edges: Edge[], datasets: Dataset[], refsOf: (q: Question) => string[]): Crossroads {
  const groups = Object.fromEntries(domains.map(d => [d, qs.filter(q => q.domain === d || q.alsoDomains.includes(d))]));
  const lists = domains.map(d => groups[d]);
  const dom = new Map(qs.map(q => [q.id, q.domain]));
  const bridges = edges.filter(e => {
    const a = dom.get(e.source)!, b = dom.get(e.target)!;
    return a !== b && domains.includes(a) && domains.includes(b);
  });
  const touched = new Set(bridges.flatMap(e => [e.source, e.target]));
  qs.filter(q => [q.domain, ...q.alsoDomains].filter(d => domains.includes(d)).length > 1).forEach(q => touched.add(q.id));
  const unresolved = qs.filter(q => touched.has(q.id) && !q.statuses.includes('historically_resolved'));
  const dsIds = new Set(unresolved.flatMap(q => q.datasets));
  return {
    questions: groups,
    sharedMethods: intersect(lists.map(l => l.flatMap(q => q.methods))),
    sharedBarriers: intersect(lists.map(l => l.flatMap(q => q.barrierTypes))),
    sharedKeywords: intersect(lists.map(l => l.flatMap(q => q.keywords))),
    bridges,
    publications: [...new Set([...bridges.flatMap(e => e.refs), ...unresolved.flatMap(refsOf)])],
    datasets: datasets.filter(d => dsIds.has(d.id)),
    unresolved,
  };
}
