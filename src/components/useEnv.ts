import { useEffect, useState } from 'react';

export function useReducedMotion(): boolean {
  const q = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  const [v, set] = useState(q?.matches ?? false);
  useEffect(() => {
    if (!q) return;
    const f = () => set(q.matches);
    q.addEventListener('change', f);
    return () => q.removeEventListener('change', f);
  }, []);
  return v;
}

let gl: boolean | null = null;
export function hasWebGL(): boolean {
  if (gl !== null) return gl;
  try {
    const c = document.createElement('canvas');
    gl = !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { gl = false; }
  return gl;
}
