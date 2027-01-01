import { useState } from 'react';
import type { ExerciseId } from '../../model/types';
import { MoveKitAttribution } from './Attribution';
import { CatalogGate } from './CatalogGate';
import { ExerciseDetail } from './ExerciseDetail';
import { ExerciseList } from './ExerciseList';
import { emptyFilters } from './search';
import type { CatalogExercise } from './types';
import './exercises.css';

interface Props {
  onSelect: (id: ExerciseId) => void;
  /** Opcional. Ids ya incluidos: se muestran como "Añadido". */
  selectedIds?: readonly ExerciseId[];
}

/** Buscador para elegir un ejercicio. La app lo muestra dentro de un diálogo. */
export function ExercisePicker({ onSelect, selectedIds = [] }: Props) {
  const [filters, setFilters] = useState(emptyFilters);
  const [preview, setPreview] = useState<CatalogExercise | null>(null);

  const addButton = (e: CatalogExercise) => {
    const added = selectedIds.includes(e.id);
    return (
      <button
        type="button"
        className="ex-button ex-add"
        disabled={added}
        aria-label={`${added ? 'Añadido' : 'Añadir'}: ${e.name}`}
        onClick={() => onSelect(e.id)}
      >
        {added ? 'Añadido' : 'Añadir'}
      </button>
    );
  };

  return (
    <div className="ex">
      <CatalogGate>
        {(catalog) => (
          <>
            {preview && (
              <>
                <ExerciseDetail catalog={catalog} exercise={preview} onBack={() => setPreview(null)} />
                {addButton(preview)}
              </>
            )}
            <div hidden={Boolean(preview)}>
              <ExerciseList
                catalog={catalog}
                filters={filters}
                onFiltersChange={setFilters}
                onOpen={setPreview}
                action={addButton}
              />
            </div>
          </>
        )}
      </CatalogGate>
      <MoveKitAttribution />
    </div>
  );
}
