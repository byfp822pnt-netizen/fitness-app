import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  deleteRoutine, exportBackup, getActiveRoutineId, importBackup,
  listRoutines, saveRoutine, setActiveRoutineId,
} from '../../db/db';
import { toDateKey, WEEKDAYS } from '../../lib/dates';
import type { Routine } from '../../model/types';
import { newRoutine } from './routine';

export function RoutinesPage() {
  const [routines, setRoutines] = useState<Routine[]>();
  const [activeId, setActiveId] = useState<string>();
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  async function reload() {
    setRoutines(await listRoutines());
    setActiveId(await getActiveRoutineId());
  }
  useEffect(() => { void reload(); }, []);

  async function create() {
    const routine = newRoutine(`Rutina ${(routines?.length ?? 0) + 1}`);
    await saveRoutine(routine);
    if (!activeId) await setActiveRoutineId(routine.id);
    navigate(`/rutinas/${routine.id}`);
  }

  async function download() {
    const blob = new Blob([JSON.stringify(await exportBackup())], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `rutinas-${toDateKey()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function restore(file: File) {
    try {
      await importBackup(JSON.parse(await file.text()));
      await reload();
      setMessage('Copia importada.');
    } catch {
      setMessage('No se pudo importar: el archivo no es una copia de seguridad válida.');
    }
  }

  if (!routines) return null;
  return (
    <>
      <h1>Rutinas</h1>
      {routines.length === 0 && <p>Crea tu primera rutina semanal.</p>}
      {routines.map((r) => (
        <section className="card" key={r.id}>
          <div className="row">
            <h2>{r.name || 'Sin nombre'}</h2>
            {r.id === activeId && <span className="badge">En uso</span>}
          </div>
          <p className="muted">
            {r.days.filter((d) => d.exercises.length).map((d) => WEEKDAYS[d.weekday]).join(', ') || 'Sin ejercicios'}
          </p>
          <div className="row start">
            <Link className="button" to={`/rutinas/${r.id}`}>Editar</Link>
            {r.id !== activeId && (
              <button onClick={() => void setActiveRoutineId(r.id).then(reload)}>Usar esta</button>
            )}
            <button
              className="danger"
              onClick={() => {
                if (confirm(`¿Borrar "${r.name}"? Tu historial registrado se conserva.`)) void deleteRoutine(r.id).then(reload);
              }}
            >
              Borrar
            </button>
          </div>
        </section>
      ))}
      <button className="primary wide" onClick={() => void create()}>Nueva rutina</button>

      <h2 className="section">Copia de seguridad</h2>
      <p className="muted">
        Tus datos se guardan solo en este dispositivo. Exporta una copia para conservarlos o pasarlos a otro.
      </p>
      <div className="row start">
        <button onClick={() => void download()}>Exportar</button>
        <label className="button">
          Importar
          <input
            type="file" accept="application/json,.json" hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void restore(file);
              e.target.value = '';
            }}
          />
        </label>
      </div>
      {message && <p role="status">{message}</p>}
    </>
  );
}
