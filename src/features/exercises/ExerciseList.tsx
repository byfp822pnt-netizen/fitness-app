import { useMemo, useState, type ReactNode } from 'react';
import { label } from './catalog';
import { getMedia } from './media';
import { emptyFilters, searchExercises, type Filters } from './search';
import type { Catalog, CatalogExercise } from './types';

const PAGE = 40;

interface Props {
  catalog: Catalog;
  filters: Filters;
  onFiltersChange: (filters: Filters) => void;
  onOpen: (exercise: CatalogExercise) => void;
  /** Botón extra por fila (lo usa el selector). */
  action?: (exercise: CatalogExercise) => ReactNode;
  initialLimit?: number;
  onLimitChange?: (limit: number) => void;
}

function Thumb({ exercise }: { exercise: CatalogExercise }) {
  const [failed, setFailed] = useState(false);
  const media = getMedia(exercise);
  if (!media || failed) {
    return (
      <span className="ex-thumb ex-thumb--empty" aria-hidden="true">
        {exercise.name.charAt(0)}
      </span>
    );
  }
  return (
    <img className="ex-thumb" src={media.posterUrl} alt="" loading="lazy" onError={() => setFailed(true)} />
  );
}

export function ExerciseList({ catalog, filters, onFiltersChange, onOpen, action, initialLimit = PAGE, onLimitChange }: Props) {
  const [limit, setOwnLimit] = useState(initialLimit);
  const setLimit = (next: number) => {
    setOwnLimit(next);
    onLimitChange?.(next);
  };
  const results = useMemo(() => searchExercises(catalog, filters), [catalog, filters]);

  const set = (patch: Partial<Filters>) => {
    setLimit(PAGE);
    onFiltersChange({ ...filters, ...patch });
  };

  // Solo se ofrecen los músculos que tengan algún ejercicio en la biblioteca.
  const muscles = useMemo(() => {
    const used = new Set(searchExercises(catalog, emptyFilters).flatMap((e) => e.primaryMuscles));
    return Object.entries(catalog.labels.muscles)
      .filter(([key]) => used.has(key))
      .sort((a, b) => a[1].localeCompare(b[1], 'es'));
  }, [catalog]);

  const filtered = Object.values(filters).some(Boolean);

  return (
    <div>
      <div className="ex-filters" role="search">
        <input
          type="search"
          className="ex-search"
          placeholder="Buscar ejercicio (p. ej. squat)"
          aria-label="Buscar ejercicio"
          value={filters.query}
          onChange={(e) => set({ query: e.target.value })}
        />
        <select
          className="ex-muscle"
          aria-label="Grupo muscular"
          value={filters.muscle}
          onChange={(e) => set({ muscle: e.target.value })}
        >
          <option value="">Todos los grupos musculares</option>
          {muscles.map(([key, text]) => (
            <option key={key} value={key}>{text}</option>
          ))}
        </select>
      </div>

      <div className="ex-summary">
        <span aria-live="polite">
          {results.length === 1 ? '1 ejercicio' : `${results.length} ejercicios`}
        </span>
        {filtered && (
          <button type="button" className="ex-link" onClick={() => set(emptyFilters)}>
            Quitar filtros
          </button>
        )}
      </div>

      {results.length === 0 && <p className="ex-muted">No hay ejercicios con esos criterios.</p>}

      <ul className="ex-list">
        {results.slice(0, limit).map((e) => (
          <li key={e.id} className="ex-row">
            <button type="button" className="ex-row-main" onClick={() => onOpen(e)}>
              <Thumb exercise={e} />
              <span>
                <span className="ex-name">{e.name}</span>
                <span className="ex-muted">
                  {[
                    e.primaryMuscles.map((m) => label(catalog, 'muscles', m)).join(', '),
                    e.equipment.map((q) => label(catalog, 'equipment', q)).join(', '),
                  ].join(' · ')}
                </span>
              </span>
            </button>
            {action?.(e)}
          </li>
        ))}
      </ul>

      {results.length > limit && (
        <button type="button" className="ex-button ex-more" onClick={() => setLimit(limit + PAGE)}>
          Mostrar más
        </button>
      )}
    </div>
  );
}
