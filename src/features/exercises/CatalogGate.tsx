import type { ReactNode } from 'react';
import { useCatalog } from './catalog';
import type { Catalog } from './types';

export function CatalogGate({ children }: { children: (catalog: Catalog) => ReactNode }) {
  const { catalog, error, retry } = useCatalog();
  if (error) {
    return (
      <p role="alert">
        No se pudo cargar el catálogo.{' '}
        <button type="button" className="ex-link" onClick={retry}>Reintentar</button>
      </p>
    );
  }
  if (!catalog) return <p role="status">Cargando ejercicios…</p>;
  return <>{children(catalog)}</>;
}
