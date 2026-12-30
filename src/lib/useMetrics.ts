import { useEffect, useState } from 'react';
import { analyse, type Metrics, type Node } from './graph';
import type { Edge } from '../data/schema';

/** Runs graph analytics in a Web Worker, falling back to the main thread where workers are unavailable. */
export function useMetrics(nodes: Node[], edges: Edge[]): Metrics | null {
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  useEffect(() => {
    let done = false;
    let worker: Worker | null = null;
    const local = () => { if (!done) setMetrics(analyse(nodes, edges)); };
    const slim = nodes.map(({ id, domain }) => ({ id, domain }));
    try {
      worker = new Worker(new URL('./analytics.worker.ts', import.meta.url), { type: 'module' });
      worker.onmessage = e => { if (!done) setMetrics(e.data.metrics); };
      worker.onerror = local;
      worker.postMessage({ id: 1, nodes: slim, edges });
    } catch { local(); }
    return () => { done = true; worker?.terminate(); };
  }, [nodes, edges]);
  return metrics;
}
