import { isInLibrary } from './strength';
import type { Catalog, CatalogExercise } from './types';

export interface Filters {
  query: string;
  muscle: string;
}

export const emptyFilters: Filters = { query: '', muscle: '' };

/** Minúsculas, sin tildes y con guiones tratados como espacios. */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

const haystacks = new WeakMap<CatalogExercise, string>();

function haystack(e: CatalogExercise): string {
  let text = haystacks.get(e);
  if (text === undefined) {
    text = normalize([e.name, e.nameEs ?? '', ...e.aliases].join(' '));
    haystacks.set(e, text);
  }
  return text;
}

export function searchExercises(catalog: Catalog, filters: Filters): CatalogExercise[] {
  const query = normalize(filters.query);
  const words = query.split(' ').filter(Boolean);
  const matches = catalog.exercises.filter(
    (e) =>
      isInLibrary(e) &&
      (!filters.muscle || e.primaryMuscles.includes(filters.muscle)) &&
      words.every((w) => haystack(e).includes(w)),
  );
  if (!query) return matches;
  // Primero los que empiezan por lo buscado, luego los que lo llevan en el nombre.
  const rank = (e: CatalogExercise) => {
    const names = [normalize(e.name), normalize(e.nameEs ?? '')];
    if (names.some((n) => n.startsWith(query))) return 0;
    if (names.some((n) => words.every((w) => n.includes(w)))) return 1;
    return 2;
  };
  return matches
    .map((e) => [rank(e), e] as const)
    .sort((a, b) => a[0] - b[0] || a[1].name.length - b[1].name.length)
    .map(([, e]) => e);
}
