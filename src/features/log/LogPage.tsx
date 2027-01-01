import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ExerciseName } from '../../app/ExerciseName';
import { NumberInput } from '../../app/NumberInput';
import { PickerDialog } from '../../app/PickerDialog';
import { deleteSession, getActiveRoutineId, getRoutine, listSessions, saveSession } from '../../db/db';
import { addDays, fromDateKey, toDateKey, weekdayOf } from '../../lib/dates';
import { newId } from '../../lib/id';
import type { Routine, Session, SessionExercise, SetEntry } from '../../model/types';
import { LastPerformance } from '../progress';
import { buildExercise, buildSession } from './session';

export function LogPage() {
  const param = useParams().date;
  const date = param && /^\d{4}-\d{2}-\d{2}$/.test(param) ? param : toDateKey();
  const navigate = useNavigate();
  const go = (d: string) => navigate(d === toDateKey() ? '/' : `/dia/${d}`);
  const title = fromDateKey(date).toLocaleDateString('es-DO', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <>
      <div className="row date-nav">
        <button aria-label="Día anterior" onClick={() => go(addDays(date, -1))}>‹</button>
        <h1>{date === toDateKey() ? 'Hoy' : title}</h1>
        <button aria-label="Día siguiente" onClick={() => go(addDays(date, 1))}>›</button>
      </div>
      <div className="row">
        <span className="muted">{title}</span>
        <input type="date" aria-label="Ir a una fecha" value={date}
          onChange={(e) => e.target.value && go(e.target.value)} />
      </div>
      <Day key={date} date={date} />
    </>
  );
}

interface Loaded {
  session: Session | undefined;
  routine: Routine | undefined;
  history: Session[];
}

function Day({ date }: { date: string }) {
  const [data, setData] = useState<Loaded>();
  const [picking, setPicking] = useState(false);

  useEffect(() => {
    void (async () => {
      const history = await listSessions();
      const activeId = await getActiveRoutineId();
      setData({
        history,
        routine: activeId ? await getRoutine(activeId) : undefined,
        session: history.find((s) => s.date === date),
      });
    })();
  }, [date]);

  if (!data) return null;
  const { session, routine, history } = data;
  const plan = routine?.days[weekdayOf(date)];

  function update(next: Session) {
    setData({ ...data!, session: next });
    void saveSession(next);
  }

  if (!session) {
    return (
      <>
        <section className="card">
          {plan?.exercises.length ? (
            <>
              <h2>{plan.name || 'Entrenamiento planificado'}</h2>
              <ul className="plan">
                {plan.exercises.map((p) => (
                  <li key={p.uid}>
                    <ExerciseName id={p.exerciseId} />
                    <span className="muted">
                      {p.targetSets} × {p.targetReps}{p.targetWeightKg != null && ` · ${p.targetWeightKg} kg`}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          ) : routine ? (
            <p>Día de descanso según «{routine.name}».</p>
          ) : (
            <p>Aún no tienes rutina. <Link to="/rutinas">Crea una</Link> o registra un entrenamiento libre.</p>
          )}
        </section>
        <button className="primary wide" onClick={() => update(buildSession(date, routine, history))}>
          {plan?.exercises.length ? 'Empezar entrenamiento' : 'Registrar entrenamiento libre'}
        </button>
      </>
    );
  }

  const setExercises = (exercises: SessionExercise[]) => update({ ...session, exercises });

  return (
    <>
      {session.exercises.map((ex) => {
        const setSets = (sets: SetEntry[]) =>
          setExercises(session.exercises.map((e) => (e.uid === ex.uid ? { ...e, sets } : e)));
        const edit = (uid: string, patch: Partial<SetEntry>) =>
          setSets(ex.sets.map((s) => (s.uid === uid ? { ...s, ...patch } : s)));
        return (
          <section className="card" key={ex.uid}>
            <ExerciseName id={ex.exerciseId} />
            <LastPerformance exerciseId={ex.exerciseId} beforeDate={date} />
            <div className="sets">
              <span>Serie</span><span>Reps</span><span>Peso (kg)</span><span>Hecha</span>
              {ex.sets.map((s, i) => (
                <div className={s.done ? 'set done' : 'set'} key={s.uid}>
                  <span>{i + 1}</span>
                  <NumberInput label={`Repeticiones, serie ${i + 1}`} value={s.reps}
                    onChange={(n) => edit(s.uid, { reps: n ?? 0 })} />
                  <NumberInput label={`Peso en kg, serie ${i + 1}`} decimal value={s.weightKg}
                    onChange={(n) => edit(s.uid, { weightKg: n ?? 0 })} />
                  <input type="checkbox" aria-label={`Serie ${i + 1} hecha`} checked={s.done}
                    onChange={(e) => edit(s.uid, { done: e.target.checked })} />
                </div>
              ))}
            </div>
            <div className="row start">
              <button onClick={() => {
                const prev = ex.sets[ex.sets.length - 1];
                setSets([...ex.sets, { uid: newId(), reps: prev?.reps ?? 10, weightKg: prev?.weightKg ?? 0, done: false }]);
              }}>+ Serie</button>
              <button disabled={ex.sets.length === 0} onClick={() => setSets(ex.sets.slice(0, -1))}>− Serie</button>
              <button className="danger" onClick={() => {
                if (!ex.sets.some((s) => s.done) || confirm('¿Quitar este ejercicio y sus series registradas?')) {
                  setExercises(session.exercises.filter((e) => e.uid !== ex.uid));
                }
              }}>Quitar</button>
            </div>
          </section>
        );
      })}
      <button className="wide" onClick={() => setPicking(true)}>Añadir ejercicio</button>
      <label className="field">
        Notas del día
        <textarea rows={3} value={session.notes} onChange={(e) => update({ ...session, notes: e.target.value })} />
      </label>
      <p className="muted">Se guarda solo. Marca «Hecha» en cada serie para que cuente en tu progreso.</p>
      <button className="danger" onClick={() => {
        if (confirm('¿Borrar el registro de este día?')) {
          void deleteSession(date);
          setData({ ...data, history: history.filter((s) => s.date !== date), session: undefined });
        }
      }}>Borrar registro del día</button>
      {picking && (
        <PickerDialog
          selectedIds={session.exercises.map((e) => e.exerciseId)}
          onClose={() => setPicking(false)}
          onSelect={(exerciseId) => setExercises([
            ...session.exercises,
            buildExercise({ exerciseId, targetSets: 3, targetReps: 10, targetWeightKg: null }, history, date),
          ])}
        />
      )}
    </>
  );
}
