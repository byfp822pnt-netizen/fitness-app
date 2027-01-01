import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import * as db from './db/db';
import { buildSession } from './features/log/session';
import { newPlanned, newRoutine } from './features/routines/routine';
import { addDays, weekdayOf } from './lib/dates';

describe('fechas', () => {
  it('lunes es 0 y se suman días entre meses', () => {
    expect(weekdayOf('2027-01-04')).toBe(0);
    expect(weekdayOf('2027-01-03')).toBe(6);
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });
});

describe('registro', () => {
  const routine = newRoutine('A');
  routine.days[0].exercises = [{ ...newPlanned('589'), targetSets: 3, targetReps: 8, targetWeightKg: 20 }];

  it('usa el peso objetivo la primera vez y luego el último realizado', () => {
    const first = buildSession('2027-01-04', routine, []);
    expect(first.exercises[0].sets.map((s) => s.weightKg)).toEqual([20, 20, 20]);
    first.exercises[0].sets[0] = { ...first.exercises[0].sets[0], weightKg: 25, done: true };
    const next = buildSession('2027-01-11', routine, [first]);
    expect(next.exercises[0].sets.map((s) => s.weightKg)).toEqual([25, 25, 25]);
    expect(next.exercises[0].sets.every((s) => !s.done && s.reps === 8)).toBe(true);
  });

  it('guarda, exporta e importa', async () => {
    await db.saveRoutine(routine);
    await db.setActiveRoutineId(routine.id);
    const session = buildSession('2027-01-04', routine, []);
    session.exercises[0].sets[0].done = true;
    await db.saveSession(session);
    const backup = JSON.parse(JSON.stringify(await db.exportBackup()));
    await db.deleteSession(session.date);
    await db.deleteRoutine(routine.id);
    await db.importBackup(backup);
    expect(await db.getActiveRoutineId()).toBe(routine.id);
    expect((await db.listSessionsByExercise('589')).length).toBe(1);
    await expect(db.importBackup({ foo: 1 })).rejects.toThrow();
  });
});
