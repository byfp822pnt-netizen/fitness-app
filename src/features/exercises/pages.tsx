import { useEffect, useLayoutEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { MoveKitAttribution } from './Attribution';
import { findExercise } from './catalog';
import { CatalogGate } from './CatalogGate';
import { ExerciseDetail } from './ExerciseDetail';
import { ExerciseList } from './ExerciseList';
import { emptyFilters, type Filters } from './search';
import './exercises.css';

// Se conserva al ir a una ficha y volver.
const memory = { filters: emptyFilters, limit: 40, scroll: 0 };

/** Ruta /ejercicios */
export function ExercisesPage() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState<Filters>(memory.filters);
  return (
    <section className="ex">
      <h1>Ejercicios</h1>
      <CatalogGate>
        {(catalog) => (
          <RestoreScroll>
            <ExerciseList
              catalog={catalog}
              filters={filters}
              onFiltersChange={(next) => {
                memory.filters = next;
                setFilters(next);
              }}
              initialLimit={memory.limit}
              onLimitChange={(limit) => {
                memory.limit = limit;
              }}
              onOpen={(e) => {
                memory.scroll = window.scrollY;
                navigate(`/ejercicios/${e.id}`);
              }}
            />
          </RestoreScroll>
        )}
      </CatalogGate>
      <MoveKitAttribution />
    </section>
  );
}

function RestoreScroll({ children }: { children: React.ReactNode }) {
  useLayoutEffect(() => {
    window.scrollTo(0, memory.scroll);
    memory.scroll = 0;
  }, []);
  return <>{children}</>;
}

/** Ruta /ejercicios/:id (técnica y vista del movimiento). */
export function ExerciseDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { key } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);
  // Si se entró directo por el enlace no hay a dónde volver: ir al catálogo.
  const back = () => (key === 'default' ? navigate('/ejercicios', { replace: true }) : navigate(-1));

  return (
    <section className="ex">
      <CatalogGate>
        {(catalog) => {
          const exercise = findExercise(catalog, id);
          return exercise ? (
            <ExerciseDetail catalog={catalog} exercise={exercise} onBack={back} />
          ) : (
            <p>
              No existe ese ejercicio.{' '}
              <button type="button" className="ex-link" onClick={back}>Volver</button>
            </p>
          );
        }}
      </CatalogGate>
      <MoveKitAttribution />
    </section>
  );
}
