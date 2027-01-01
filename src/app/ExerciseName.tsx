import { Link } from 'react-router-dom';
import { useExercise } from '../features/exercises';
import type { ExerciseId } from '../model/types';

/** Nombre del ejercicio con enlace a su técnica. */
export function ExerciseName({ id }: { id: ExerciseId }) {
  const exercise = useExercise(id);
  return (
    <Link className="exercise-name" to={`/ejercicios/${id}`}>
      {exercise?.name ?? 'Cargando…'} <span className="hint">ver ficha</span>
    </Link>
  );
}
