export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export interface CatalogExercise {
  /** `id` canónico de MoveKit: es el que guardan rutinas y registros. */
  id: string;
  slug: string;
  /** Nombre en inglés: es el que se muestra en toda la app. */
  name: string;
  /** Nombre en español, si MoveKit lo tradujo. Solo sirve para buscar. */
  nameEs: string | null;
  aliases: string[];
  /** Resumen de una línea de MoveKit (no son instrucciones de técnica). */
  description: string | null;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  equipment: string[];
  movementPattern: string[];
  difficulty: Difficulty;
  mechanic: string | null;
  isUnilateral: boolean;
}

export type LabelGroup = 'muscles' | 'equipment' | 'movementPatterns' | 'difficulties';

export interface Catalog {
  version: string;
  labels: Record<LabelGroup, Record<string, string>>;
  exercises: CatalogExercise[];
}
