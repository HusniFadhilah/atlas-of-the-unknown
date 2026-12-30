import { questions, edges, linkedRefs, coverage } from '../data';
import type { Question } from '../data/schema';
import { layout, type Positions } from '../lib/graph';

const cache: { 2?: Positions; 3?: Positions } = {};
/** Layout is computed once over the whole graph so nodes stay put when filters change. */
export const positions = (dim: 2 | 3): Positions => (cache[dim] ??= layout(questions, edges, dim));
export const nodeSize = (q: Question) => 4 + Math.sqrt(linkedRefs(q).length) * 2.1;
export const nodeOpacity = (q: Question) => 0.45 + 0.55 * coverage(q);
export const COMMUNITY_COLORS = ['#60A5FA', '#FBBF24', '#A78BFA', '#34D399', '#FB7185', '#22D3EE', '#F472B6', '#A3E635', '#FDBA74', '#818CF8', '#2DD4BF', '#E2E8F0'];
