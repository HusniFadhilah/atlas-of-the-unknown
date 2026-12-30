import type { Edge } from '../data/schema';

export type Tier = 'prerequisite' | 'plausible' | 'speculative';
export interface Step { id: string; from: string; depth: number; tier: Tier; edge: Edge }
const rank: Record<Tier, number> = { prerequisite: 0, plausible: 1, speculative: 2 };

/** Which questions could be touched if `id` advanced, and on what kind of link. */
function outgoing(id: string, edges: Edge[]): { to: string; tier: Tier; edge: Edge }[] {
  return edges.flatMap(edge => {
    const needs = edge.type === 'requires' || edge.type === 'depends_on_observation' || edge.type === 'requires_technology';
    let to: string | null = null;
    if (needs && edge.target === id) to = edge.source;            // source needs the resolved question
    else if (edge.type === 'evidence_for' && edge.source === id) to = edge.target;
    else if (!needs && edge.type !== 'evidence_for') to = edge.source === id ? edge.target : edge.target === id ? edge.source : null;
    if (!to) return [];
    const tier: Tier = edge.status === 'speculative' ? 'speculative'
      : needs && edge.status === 'documented' ? 'prerequisite' : 'plausible';
    return [{ to, tier, edge }];
  });
}

/**
 * Traversal that never visits a question twice (so cycles terminate). A chain is only as strong as its weakest link.
 * Each question is reported once, on its strongest path, then its shortest.
 */
export function domino(start: string, edges: Edge[], maxDepth = 3): Step[] {
  const best = new Map<string, Step>();
  let frontier: { id: string; tier: Tier }[] = [{ id: start, tier: 'prerequisite' }];
  for (let depth = 1; depth <= maxDepth && frontier.length; depth++) {
    const next: typeof frontier = [];
    for (const node of frontier) {
      for (const o of outgoing(node.id, edges)) {
        if (o.to === start) continue;
        const tier = rank[o.tier] >= rank[node.tier] ? o.tier : node.tier;
        const seen = best.get(o.to);
        if (seen && rank[seen.tier] <= rank[tier]) continue;
        best.set(o.to, { id: o.to, from: node.id, depth, tier, edge: o.edge });
        next.push({ id: o.to, tier });
      }
    }
    frontier = next;
  }
  return [...best.values()].sort((a, b) => a.depth - b.depth || rank[a.tier] - rank[b.tier]);
}
