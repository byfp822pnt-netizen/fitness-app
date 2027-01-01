import { useMemo, useState, type ReactNode } from 'react';
import { label } from './catalog';
import { getMedia } from './media';
import { emptyFilters, searchExercises, type Filters } from './search';
import type { Catalog, Difficulty, CatalogExercise } from './types';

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

  // Solo se ofrecen músculos y equipo que tengan algún ejercicio visible.
  const pool = useMemo(
    () => searchExercises(catalog, { ...emptyFilters, showAll: filters.showAll }),
    [catalog, filters.showAll],
  );
  const options = (group: 'muscles' | 'equipment') => {
    const used = new Set(pool.flatMap((e) => (group === 'muscles' ? e.primaryMuscles : e.equipment)));
    return Object.entries(catalog.labels[group])
      .filter(([key]) => used.has(key) || key === filters[group === 'muscles' ? 'muscle' : 'equipment'])
      .sort((a, b) => a[1].localeCompare(b[1], 'es'));
  };

  const filtered = Object.values(filters).some(Boolean);

  return (
    <div>
      <div className="ex-filters" role="search">
        <input
          type="search"
          className="ex-search"
          placeholder="Buscar ejercicio (p. ej. sentadilla)"
          aria-label="Buscar ejercicio"
          value={filters.query}
          onChange={(e) => set({ query: e.target.value })}
        />
        <select aria-label="Músculo" value={filters.muscle} onChange={(e) => set({ muscle: e.target.value })}>
          <option value="">Músculo</option>
          {options('muscles').map(([key, text]) => (
            <option key={key} value={key}>{text}</option>
          ))}
        </select>
        <select aria-label="Equipo" value={filters.equipment} onChange={(e) => set({ equipment: e.target.value })}>
          <option value="">Equipo</option>
          {options('equipment').map(([key, text]) => (
            <option key={key} value={key}>{text}</option>
          ))}
        </select>
        <select
          aria-label="Nivel"
          value={filters.difficulty}
          onChange={(e) => set({ difficulty: e.target.value as Difficulty | '' })}
        >
          <option value="">Nivel</option>
          {(['beginner', 'intermediate', 'advanced'] as const).map((key) => (
            <option key={key} value={key}>{label(catalog, 'difficulties', key)}</option>
          ))}
        </select>
        <label className="ex-toggle">
          <input type="checkbox" checked={filters.showAll} onChange={(e) => set({ showAll: e.target.checked })} />
          Mostrar también los ejercicios retirados
        </label>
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
