import Graph from 'graphology';
import betweennessCentrality from 'graphology-metrics/centrality/betweenness';
import louvain from 'graphology-communities-louvain';
import { connectedComponents } from 'graphology-components';
import { bidirectional } from 'graphology-shortest-path/unweighted';
import { forceSimulation, forceLink, forceManyBody, forceX, forceY, forceZ, forceCollide } from 'd3-force-3d';
import type { Domain, Edge, Question } from '../data/schema';
import { DOMAINS } from '../data/schema';

export type Node = Pick<Question, 'id' | 'domain'>;

/** Undirected simple graph; parallel relationships between a pair collapse into one link. */
export function buildGraph(nodes: Node[], edges: Edge[]): Graph {
  const g = new Graph({ type: 'undirected' });
  nodes.forEach(n => g.addNode(n.id, { domain: n.domain }));
  edges.forEach(e => {
    if (g.hasNode(e.source) && g.hasNode(e.target) && e.source !== e.target && !g.hasEdge(e.source, e.target)) g.addEdge(e.source, e.target);
  });
  return g;
}

function seeded(seed: number) {
  return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
}

export interface Metrics {
  degree: Record<string, number>;
  betweenness: Record<string, number>;
  community: Record<string, number>;
  components: string[][];
}

export function analyse(nodes: Node[], edges: Edge[]): Metrics {
  const g = buildGraph(nodes, edges);
  const degree: Record<string, number> = {};
  g.forEachNode(n => { degree[n] = g.degree(n); });
  return {
    degree,
    betweenness: g.order > 2 ? betweennessCentrality(g, { getEdgeWeight: null }) : Object.fromEntries(g.nodes().map(n => [n, 0])),
    community: g.size ? louvain(g, { rng: seeded(7), getEdgeWeight: null }) : Object.fromEntries(g.nodes().map((n, i) => [n, i])),
    components: connectedComponents(g).sort((a, b) => b.length - a.length),
  };
}

export function shortestPath(nodes: Node[], edges: Edge[], from: string, to: string): string[] | null {
  const g = buildGraph(nodes, edges);
  if (!g.hasNode(from) || !g.hasNode(to)) return null;
  return from === to ? [from] : bidirectional(g, from, to);
}

export type Positions = Record<string, [number, number, number]>;

/** Deterministic cluster layout: each domain has a fixed anchor, relationships pull questions together. */
export function layout(nodes: Node[], edges: Edge[], dim: 2 | 3): Positions {
  const anchor = (d: Domain): [number, number, number] => {
    const i = DOMAINS.indexOf(d);
    if (dim === 2) { const a = (i / DOMAINS.length) * Math.PI * 2 - Math.PI / 2; return [Math.cos(a) * 150, Math.sin(a) * 150, 0]; }
    const y = 1 - (2 * (i + 0.5)) / DOMAINS.length, r = Math.sqrt(1 - y * y), a = i * 2.399963;
    return [Math.cos(a) * r * 120, y * 100, Math.sin(a) * r * 120];
  };
  const count: Partial<Record<Domain, number>> = {};
  const sim = nodes.map(n => {
    const k = (count[n.domain] = (count[n.domain] ?? 0) + 1);
    const [x, y, z] = anchor(n.domain);
    return { id: n.id, domain: n.domain, x: x + Math.cos(k * 2.4) * 3 * Math.sqrt(k), y: y + Math.sin(k * 2.4) * 3 * Math.sqrt(k), z: dim === 3 ? z + ((k % 5) - 2) * 4 : 0 };
  });
  const ids = new Set(nodes.map(n => n.id));
  const links = edges.filter(e => ids.has(e.source) && ids.has(e.target)).map(e => ({ source: e.source, target: e.target }));
  const s = forceSimulation(sim, dim).randomSource(seeded(3))
    .force('link', forceLink(links).id(d => (d as unknown as { id: string }).id).distance(30).strength(0.08))
    .force('charge', forceManyBody().strength(-28))
    .force('collide', forceCollide(8))
    .force('x', forceX((d: { domain: Domain }) => anchor(d.domain)[0]).strength(0.14))
    .force('y', forceY((d: { domain: Domain }) => anchor(d.domain)[1]).strength(0.14))
    .stop();
  if (dim === 3) s.force('z', forceZ((d: { domain: Domain }) => anchor(d.domain)[2]).strength(0.14));
  s.tick(220);
  return Object.fromEntries(sim.map(n => [n.id, [n.x, n.y, n.z ?? 0]]));
}
