import { useEffect, useState } from 'react';
import type { Catalog, CatalogExercise, LabelGroup } from './types';

let pending: Promise<Catalog> | undefined;
let loaded: Catalog | null = null;

/** Carga el catálogo una sola vez, en un fragmento aparte del resto de la app. */
export function loadCatalog(): Promise<Catalog> {
  pending ??= import('./data/catalog.json')
    .then((m) => (loaded = m.default as unknown as Catalog))
    .catch((error) => {
      pending = undefined;
      throw error;
    });
  return pending;
}

export function useCatalog() {
  const [catalog, setCatalog] = useState<Catalog | null>(loaded);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let alive = true;
    setError(false);
    loadCatalog().then(
      (c) => alive && setCatalog(c),
      () => alive && setError(true),
    );
    return () => {
      alive = false;
    };
  }, [attempt]);
  return { catalog, error, retry: () => setAttempt((n) => n + 1) };
}

/** Para mostrar nombres en rutinas, registros y progreso. */
export function findExercise(catalog: Catalog, id: string): CatalogExercise | undefined {
  return catalog.exercises.find((e) => e.id === id);
}

export function label(catalog: Catalog, group: LabelGroup, key: string): string {
  return catalog.labels[group][key] ?? key;
}
