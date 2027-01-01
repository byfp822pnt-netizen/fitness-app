import { useEffect, useRef } from 'react';
import { ExercisePicker } from '../features/exercises';
import type { ExerciseId } from '../model/types';

export function PickerDialog({
  selectedIds,
  onSelect,
  onClose,
}: {
  selectedIds: ExerciseId[];
  onSelect: (id: ExerciseId) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} onClose={onClose}>
      <header className="row">
        <h2>Añadir ejercicio</h2>
        <button onClick={onClose}>Cerrar</button>
      </header>
      <ExercisePicker selectedIds={selectedIds} onSelect={(id) => { onSelect(id); onClose(); }} />
    </dialog>
  );
}
