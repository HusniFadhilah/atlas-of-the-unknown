import { analyse, type Node } from './graph';
import type { Edge } from '../data/schema';

self.onmessage = (ev: MessageEvent<{ id: number; nodes: Node[]; edges: Edge[] }>) => {
  const { id, nodes, edges } = ev.data;
  self.postMessage({ id, metrics: analyse(nodes, edges) });
};
