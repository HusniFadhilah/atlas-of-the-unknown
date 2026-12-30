import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { emptyLibrary, loadLibrary, saveLibrary, mergeLibrary, type Library } from './storage';

interface Ctx { library: Library; persistent: boolean; ready: boolean; update: (fn: (l: Library) => Library) => void }
const LibraryContext = createContext<Ctx>({ library: emptyLibrary(), persistent: false, ready: false, update: () => {} });

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [library, setLibrary] = useState(emptyLibrary);
  const [persistent, setPersistent] = useState(true);
  const [ready, setReady] = useState(false);
  const current = useRef(library);
  const loaded = useRef(false);

  useEffect(() => {
    void loadLibrary().then(r => {
      // keep anything the person saved before storage finished loading
      current.current = mergeLibrary(r.library, current.current);
      loaded.current = true;
      setLibrary(current.current); setPersistent(r.persistent); setReady(true);
    });
  }, []);

  const update = useCallback((fn: (l: Library) => Library) => {
    current.current = fn(current.current);
    setLibrary(current.current);
    if (loaded.current) void saveLibrary(current.current).then(setPersistent);
  }, []);

  return <LibraryContext.Provider value={{ library, persistent, ready, update }}>{children}</LibraryContext.Provider>;
}

export const useLibrary = () => useContext(LibraryContext);
