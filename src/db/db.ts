import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { ExerciseId, Routine, Session } from '../model/types';

interface FitnessDB extends DBSchema {
  routines: { key: string; value: Routine };
  sessions: { key: string; value: Session };
  meta: { key: string; value: string };
}

let dbPromise: Promise<IDBPDatabase<FitnessDB>> | undefined;
function db() {
  dbPromise ??= openDB<FitnessDB>('fitness-app', 1, {
    upgrade(d) {
      d.createObjectStore('routines', { keyPath: 'id' });
      d.createObjectStore('sessions', { keyPath: 'date' });
      d.createObjectStore('meta');
    },
  });
  return dbPromise;
}

export async function listRoutines(): Promise<Routine[]> {
  const all = await (await db()).getAll('routines');
  return all.sort((a, b) => a.createdAt - b.createdAt);
}

export async function getRoutine(id: string) {
  return (await db()).get('routines', id);
}

export async function saveRoutine(routine: Routine): Promise<void> {
  await (await db()).put('routines', { ...routine, updatedAt: Date.now() });
}

export async function deleteRoutine(id: string): Promise<void> {
  const d = await db();
  await d.delete('routines', id);
  if ((await d.get('meta', 'activeRoutineId')) === id) await d.delete('meta', 'activeRoutineId');
}

export async function getActiveRoutineId() {
  return (await db()).get('meta', 'activeRoutineId');
}

export async function setActiveRoutineId(id: string): Promise<void> {
  await (await db()).put('meta', id, 'activeRoutineId');
}

export async function getSession(date: string) {
  return (await db()).get('sessions', date);
}

/** Sesiones en orden ascendente de fecha. */
export async function listSessions(): Promise<Session[]> {
  return (await db()).getAll('sessions');
}

/** Sesiones (ascendente) con al menos una serie realizada de ese ejercicio. */
export async function listSessionsByExercise(exerciseId: ExerciseId): Promise<Session[]> {
  return (await listSessions()).filter((s) =>
    s.exercises.some((e) => e.exerciseId === exerciseId && e.sets.some((x) => x.done)),
  );
}

export async function saveSession(session: Session): Promise<void> {
  await (await db()).put('sessions', { ...session, updatedAt: Date.now() });
}

export async function deleteSession(date: string): Promise<void> {
  await (await db()).delete('sessions', date);
}

export interface Backup {
  app: 'fitness-app';
  version: 1;
  activeRoutineId: string | null;
  routines: Routine[];
  sessions: Session[];
}

export async function exportBackup(): Promise<Backup> {
  return {
    app: 'fitness-app',
    version: 1,
    activeRoutineId: (await getActiveRoutineId()) ?? null,
    routines: await listRoutines(),
    sessions: await listSessions(),
  };
}

/** Añade o reemplaza por id/fecha; no borra lo que no venga en la copia. */
export async function importBackup(data: unknown): Promise<void> {
  const b = data as Backup;
  const valid =
    b?.app === 'fitness-app' &&
    b.version === 1 &&
    Array.isArray(b.routines) &&
    Array.isArray(b.sessions) &&
    b.routines.every((r) => typeof r?.id === 'string' && Array.isArray(r.days) && r.days.length === 7) &&
    b.sessions.every((s) => typeof s?.date === 'string' && Array.isArray(s.exercises));
  if (!valid) throw new Error('El archivo no es una copia de seguridad válida.');
  const tx = (await db()).transaction(['routines', 'sessions', 'meta'], 'readwrite');
  for (const r of b.routines) void tx.objectStore('routines').put(r);
  for (const s of b.sessions) void tx.objectStore('sessions').put(s);
  if (b.activeRoutineId) void tx.objectStore('meta').put(b.activeRoutineId, 'activeRoutineId');
  await tx.done;
}
