import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ExerciseName } from '../../app/ExerciseName';
import { NumberInput } from '../../app/NumberInput';
import { PickerDialog } from '../../app/PickerDialog';
import { getRoutine, saveRoutine } from '../../db/db';
import { WEEKDAYS } from '../../lib/dates';
import type { PlannedExercise, Routine, RoutineDay, Weekday } from '../../model/types';
import { newPlanned } from './routine';

export function RoutineEditor() {
  const { id = '' } = useParams();
  const [routine, setRoutine] = useState<Routine | null>();
  const [picking, setPicking] = useState<Weekday>();

  useEffect(() => { void getRoutine(id).then((r) => setRoutine(r ?? null)); }, [id]);

  if (routine === undefined) return null;
  if (routine === null) return <p>Esta rutina no existe. <Link to="/rutinas">Volver</Link></p>;

  function update(next: Routine) {
    setRoutine(next);
    void saveRoutine(next);
  }
  function updateDay(weekday: Weekday, change: (d: RoutineDay) => RoutineDay) {
    update({ ...routine!, days: routine!.days.map((d) => (d.weekday === weekday ? change(d) : d)) });
  }

  return (
    <>
      <Link to="/rutinas">‹ Rutinas</Link>
      <label className="field">
        Nombre de la rutina
        <input value={routine.name} onChange={(e) => update({ ...routine, name: e.target.value })} />
      </label>
      <p className="muted">Los cambios se guardan solos.</p>

      {routine.days.map((day) => {
        const edit = (uid: string, patch: Partial<PlannedExercise>) =>
          updateDay(day.weekday, (d) => ({
            ...d, exercises: d.exercises.map((e) => (e.uid === uid ? { ...e, ...patch } : e)),
          }));
        return (
          <section className="card" key={day.weekday}>
            <div className="row">
              <h2>{WEEKDAYS[day.weekday]}</h2>
              <input
                className="day-name"
                aria-label={`Nombre del ${WEEKDAYS[day.weekday]}`}
                placeholder={day.exercises.length ? 'Nombre, p. ej. Pecho' : 'Descanso'}
                value={day.name}
                onChange={(e) => updateDay(day.weekday, (d) => ({ ...d, name: e.target.value }))}
              />
            </div>
            {day.exercises.map((ex, i) => (
              <div className="planned" key={ex.uid}>
                <ExerciseName id={ex.exerciseId} />
                <div className="targets">
                  <label>Series
                    <NumberInput label="Series" value={ex.targetSets || null}
                      onChange={(n) => edit(ex.uid, { targetSets: n ?? 0 })} />
                  </label>
                  <label>Reps
                    <NumberInput label="Repeticiones" value={ex.targetReps || null}
                      onChange={(n) => edit(ex.uid, { targetReps: n ?? 0 })} />
                  </label>
                  <label>Peso (kg)
                    <NumberInput label="Peso en kg" decimal placeholder="—" value={ex.targetWeightKg}
                      onChange={(n) => edit(ex.uid, { targetWeightKg: n })} />
                  </label>
                </div>
                <div className="row start">
                  <button disabled={i === 0} onClick={() => updateDay(day.weekday, (d) => {
                    const list = [...d.exercises];
                    [list[i - 1], list[i]] = [list[i], list[i - 1]];
                    return { ...d, exercises: list };
                  })}>Subir</button>
                  <button className="danger" onClick={() => updateDay(day.weekday, (d) => ({
                    ...d, exercises: d.exercises.filter((e) => e.uid !== ex.uid),
                  }))}>Quitar</button>
                </div>
              </div>
            ))}
            <button onClick={() => setPicking(day.weekday)}>Añadir ejercicio</button>
          </section>
        );
      })}

      {picking !== undefined && (
        <PickerDialog
          selectedIds={routine.days[picking].exercises.map((e) => e.exerciseId)}
          onClose={() => setPicking(undefined)}
          onSelect={(exerciseId) =>
            updateDay(picking, (d) => ({ ...d, exercises: [...d.exercises, newPlanned(exerciseId)] }))}
        />
      )}
    </>
  );
}
