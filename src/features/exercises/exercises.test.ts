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

  it('encuentra por nombre en inglés', () => {
    expect(search({ query: 'barbell bench press' })[0].slug).toBe('barbell-bench-press');
  });

  it('combina filtros', () => {
    const results = search({ muscle: 'Chest', equipment: 'Dumbbell', difficulty: 'beginner' });
    expect(results.length).toBeGreaterThan(0);
    for (const e of results) {
      expect(e.primaryMuscles).toContain('Chest');
      expect(e.equipment).toContain('Dumbbell');
      expect(e.difficulty).toBe('beginner');
    }
  });

  it('devuelve vacío si no hay coincidencias', () => {
    expect(search({ query: 'zzzz' })).toEqual([]);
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
