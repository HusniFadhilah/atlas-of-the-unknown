import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitImpl } from 'three-stdlib';
import type { Edge, Question } from '../data/schema';
import { domainInfo } from '../data';
import { useLang, STATUS_META, type Shape } from '../i18n';
import type { Positions } from '../lib/graph';

export interface MapProps {
  selected: string | null;
  onSelect: (id: string) => void;
  size: (q: Question) => number;
  opacity: (q: Question) => number;
  color: (q: Question) => string;
  path?: string[];
  label: string;
}
interface Props extends MapProps { nodes: Question[]; edges: Edge[]; positions: Positions; reduced: boolean; ambient?: boolean }

const geometries: Record<Shape, THREE.BufferGeometry> = {
  circle: new THREE.SphereGeometry(1, 16, 12), square: new THREE.BoxGeometry(1.6, 1.6, 1.6), diamond: new THREE.OctahedronGeometry(1.35),
  triangle: new THREE.TetrahedronGeometry(1.55), ring: new THREE.TorusGeometry(0.9, 0.3, 8, 18), hex: new THREE.DodecahedronGeometry(1.15), cross: new THREE.IcosahedronGeometry(1.2),
};

function Lines({ edges, positions, selected, path }: Pick<Props, 'edges' | 'positions' | 'selected' | 'path'>) {
  const [base, hot] = useMemo(() => {
    const a: number[] = [], b: number[] = [];
    edges.forEach(e => {
      const p = positions[e.source], q = positions[e.target];
      if (!p || !q) return;
      const route = path && Math.abs(path.indexOf(e.source) - path.indexOf(e.target)) === 1 && path.includes(e.source) && path.includes(e.target);
      (route || e.source === selected || e.target === selected ? b : a).push(...p, ...q);
    });
    return [a, b].map(v => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); return g; });
  }, [edges, positions, selected, path]);
  useEffect(() => () => { base.dispose(); hot.dispose(); }, [base, hot]);
  return (
    <>
      <lineSegments geometry={base}><lineBasicMaterial color="#4A5D92" transparent opacity={selected ? 0.18 : 0.42} /></lineSegments>
      <lineSegments geometry={hot}><lineBasicMaterial color={path?.length ? '#FBBF24' : '#22D3EE'} /></lineSegments>
    </>
  );
}

/** Frames the graph on first view and glides towards a newly selected node. */
function Rig({ target, reduced, ambient, radius, height }: { target?: [number, number, number]; reduced: boolean; ambient?: boolean; radius: number; height: number }) {
  const controls = useRef<OrbitImpl>(null);
  const { camera, size } = useThree();
  const goal = useRef(new THREE.Vector3());
  const flying = useRef(false);
  const aspect = Math.round((size.width / size.height) * 10) / 10;
  useEffect(() => {
    const v = Math.tan((23 * Math.PI) / 180);
    const dist = Math.max(radius / (v * aspect), height / v + radius * 0.6) * (ambient ? 0.96 : 1.02);
    camera.position.set(0, dist * 0.12, dist);
    camera.lookAt(0, 0, 0);
  }, [camera, aspect, radius, height, ambient]);
  useEffect(() => { if (target) { goal.current.set(...target); flying.current = true; } }, [target]);
  useFrame(() => {
    const c = controls.current;
    if (!c || !flying.current) return;
    const step = goal.current.clone().sub(c.target).multiplyScalar(reduced ? 1 : 0.08);
    c.target.add(step); camera.position.add(step);
    const off = camera.position.clone().sub(c.target);
    if (off.length() > 260) camera.position.copy(c.target).add(off.multiplyScalar(reduced ? 260 / off.length() : 0.95));
    else if (step.length() < 0.05) flying.current = false;
  });
  return <OrbitControls ref={controls} enableDamping={!reduced} autoRotate={ambient && !reduced} autoRotateSpeed={0.45} enableZoom={!ambient} enablePan={!ambient} maxDistance={2400} minDistance={30} />;
}

interface Label { key: string; text: string; at: [number, number, number]; domain?: boolean }

/** Projects label anchors to screen space each frame. Labels are ordinary DOM owned by this React tree. */
function Projector({ labels, nodes }: { labels: Label[]; nodes: React.RefObject<Map<string, HTMLSpanElement>> }) {
  const v = useRef(new THREE.Vector3());
  useFrame(({ camera, size }) => {
    const placed: { l: number; r: number; y: number }[] = [];
    // the selected or hovered title is placed first, so it keeps its spot
    for (const l of [...labels].reverse()) {
      const el = nodes.current.get(l.key);
      if (!el) continue;
      v.current.set(...l.at).project(camera);
      const half = el.offsetWidth / 2, h = el.offsetHeight;
      const x = Math.min(size.width - half - 4, Math.max(half + 4, ((v.current.x + 1) / 2) * size.width));
      let y = ((1 - v.current.y) / 2) * size.height - (l.domain ? 0 : 18);
      for (let tries = 0; tries < 8 && placed.some(p => x - half < p.r && x + half > p.l && Math.abs(y - p.y) < h); tries++) y += h;
      const shown = v.current.z < 1 && y > 8 && y < size.height - 8;
      el.style.visibility = shown ? 'visible' : 'hidden';
      el.style.transform = `translate(${x - half}px, ${y - h / 2}px)`;
      if (shown) placed.push({ l: x - half, r: x + half, y });
    }
  });
  return null;
}

export default function Galaxy3D({ nodes, edges, positions, selected, onSelect, size, opacity, color, path, reduced, ambient, label }: Props) {
  const { x } = useLang();
  const [hover, setHover] = useState<string | null>(null);
  const domains = useMemo(() => [...new Set(nodes.map(n => n.domain))].map(d => {
    const pts = nodes.filter(n => n.domain === d).map(n => positions[n.id]).filter(Boolean);
    return { d, p: [0, 1, 2].map(i => pts.reduce((s, p) => s + p[i], 0) / pts.length) as [number, number, number] };
  }), [nodes, positions]);
  const tip = nodes.find(n => n.id === (hover ?? selected));
  const labelEls = useRef(new Map<string, HTMLSpanElement>());
  const labels: Label[] = [
    ...(ambient ? [] : domains.map(d => ({ key: d.d, text: x(domainInfo[d.d].name), at: [d.p[0], d.p[1] + 34, d.p[2]] as [number, number, number], domain: true }))),
    ...(tip && positions[tip.id] ? [{ key: 'tip', text: x(tip.title), at: positions[tip.id] }] : []),
  ];
  const [radius, height] = useMemo(() => {
    const all = Object.values(positions);
    return [Math.max(60, ...all.map(p => Math.hypot(p[0], p[2]))), Math.max(60, ...all.map(p => Math.abs(p[1])))];
  }, [positions]);
  return (
    <>
    <Canvas camera={{ fov: 46, near: 1, far: 3000 }} dpr={[1, 1.8]} role="img" aria-label={label} style={{ touchAction: ambient ? 'pan-y' : 'none' }}>
      <ambientLight intensity={1.6} />
      <pointLight position={[200, 250, 300]} intensity={2.2} decay={0} />
      <Lines edges={edges} positions={positions} selected={selected} path={path} />
      {nodes.map(n => positions[n.id] && (
        <mesh key={n.id} position={positions[n.id]} geometry={geometries[STATUS_META[n.statuses[0]].shape]} scale={size(n) * (selected === n.id ? 0.62 : 0.45)}
          onClick={e => { e.stopPropagation(); if (e.delta < 6) onSelect(n.id); }}
          onPointerOver={e => { e.stopPropagation(); setHover(n.id); document.body.style.cursor = 'pointer'; }}
          onPointerOut={() => { setHover(null); document.body.style.cursor = ''; }}>
          <meshStandardMaterial color={color(n)} emissive={color(n)} emissiveIntensity={selected === n.id ? 0.9 : 0.35} transparent opacity={opacity(n)} />
          {/* a larger invisible target so points can be tapped on a phone */}
          {!ambient && <mesh visible={false} scale={2.2}><sphereGeometry args={[1, 8, 6]} /></mesh>}
        </mesh>
      ))}
      <Projector labels={labels} nodes={labelEls} />
      <Rig target={selected ? positions[selected] : undefined} reduced={reduced} ambient={ambient} radius={radius} height={height} />
    </Canvas>
    <div className="labels" aria-hidden="true">
      {labels.map(l => <span key={l.key} ref={el => { if (el) labelEls.current.set(l.key, el); else labelEls.current.delete(l.key); }} className={l.domain ? 'hud domain' : 'hud'}>{l.text}</span>)}
    </div>
    </>
  );
}
