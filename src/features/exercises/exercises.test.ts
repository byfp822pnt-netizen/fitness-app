import { describe, expect, it } from 'vitest';
import { findExercise, loadCatalog } from './catalog';
import { packMedia, previewMedia } from './media';
import { emptyFilters, searchExercises } from './search';

const catalog = await loadCatalog();
const search = (patch: Partial<typeof emptyFilters>) => searchExercises(catalog, { ...emptyFilters, ...patch });

describe('catálogo', () => {
  it('tiene ids y slugs únicos', () => {
    expect(new Set(catalog.exercises.map((e) => e.id)).size).toBe(catalog.exercises.length);
    expect(new Set(catalog.exercises.map((e) => e.slug)).size).toBe(catalog.exercises.length);
  });

  it('tiene etiqueta en español para cada clave usada', () => {
    const { labels } = catalog;
    for (const e of catalog.exercises) {
      for (const m of [...e.primaryMuscles, ...e.secondaryMuscles]) expect(labels.muscles).toHaveProperty([m]);
      for (const q of e.equipment) expect(labels.equipment).toHaveProperty([q]);
      for (const p of e.movementPattern) expect(labels.movementPatterns).toHaveProperty([p]);
      expect(labels.difficulties).toHaveProperty([e.difficulty]);
    }
  });

  it('no guarda URL de medios', () => {
    expect(JSON.stringify(catalog)).not.toContain('previews.movekit.com');
  });
});

describe('búsqueda', () => {
  it('ignora tildes, mayúsculas y orden de las palabras', () => {
    expect(search({ query: 'BICEPS mancuernas' })).toEqual(search({ query: 'mancuernas bíceps' }));
    expect(search({ query: 'biceps' }).length).toBeGreaterThan(0);
  });

  it('muestra el nombre en inglés y también encuentra en español', () => {
    expect(search({ query: 'barbell bench press' })[0].slug).toBe('barbell-bench-press');
    expect(search({ query: 'press de banca con barra' })[0].name).toBe('Barbell Bench Press');
  });

  it('filtra por grupo muscular', () => {
    const results = search({ muscle: 'Chest' });
    expect(results.length).toBeGreaterThan(0);
    for (const e of results) expect(e.primaryMuscles).toContain('Chest');
  });

  it('devuelve vacío si no hay coincidencias', () => {
    expect(search({ query: 'zzzz' })).toEqual([]);
  });
});

describe('biblioteca de fuerza', () => {
  const names = () => search({}).map((e) => e.name);
  const all = catalog.exercises.map((e) => e.name);

  it('por defecto deja fuera cardio, movilidad, estiramientos, pliometría y pruebas', () => {
    for (const out of ['Assault Bike', 'Box Jump', 'Doorway Stretch', '3-Minute Step Test']) {
      expect(names()).not.toContain(out);
      expect(all).toContain(out);
    }
  });

  it('conserva fuerza con peso libre, corporal e isométrica', () => {
    for (const kept of ['Barbell Squat', 'Front Plank on Elbows', 'Turkish Get-Up', 'Dumbbell Cossack Squat']) {
      expect(names()).toContain(kept);
    }
  });

  it('deja fuera lo que requiere cajón o cintas de suspensión, salvo si sirve un banco', () => {
    for (const out of ['Step Up', 'Box Squats', 'Suspension Row']) expect(names()).not.toContain(out);
    for (const kept of ['Dumbbell Bulgarian Split Squat', 'Negative Pull-Up']) expect(names()).toContain(kept);
  });

  it('deja fuera lo que requiere banda o balón medicinal', () => {
    for (const e of search({})) {
      expect(e.equipment).not.toContain('Band');
      expect(e.equipment).not.toContain('Medicine Ball');
    }
    expect(names()).not.toContain('Band Row');
    expect(all).toContain('Band Row');
  });

  it('un ejercicio retirado se sigue encontrando por id', () => {
    const bike = catalog.exercises.find((e) => e.name === 'Assault Bike')!;
    expect(findExercise(catalog, bike.id)?.name).toBe(bike.name);
  });
});

describe('medios', () => {
  const bench = findExercise(catalog, search({ query: 'barbell bench press' })[0].id)!;

  it('arma la vista previa con el slug', () => {
    expect(previewMedia(bench)).toMatchObject({
      videoUrl: 'https://previews.movekit.com/exercises/barbell-bench-press/video.mp4',
      isPreview: true,
    });
  });

  it('usa los archivos de un paquete propio', () => {
    const provider = packMedia([{ id: bench.id, videoFile: './v/a.mp4', posterFile: 'p/a.webp' }], '/movekit/');
    expect(provider(bench)).toEqual({ videoUrl: '/movekit/v/a.mp4', posterUrl: '/movekit/p/a.webp', isPreview: false });
    expect(provider({ ...bench, id: 'x', slug: 'x' })).toBeNull();
  });
});
