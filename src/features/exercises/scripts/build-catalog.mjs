// Genera data/catalog.json desde la base abierta de MoveKit (CC BY 4.0).
// Uso: node build-catalog.mjs <ruta-al-clon-de-exercise-database> <etiqueta>
// No copia las URL de video ni de póster: esos medios no son CC BY (ver media.ts).
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [repo, version] = process.argv.slice(2);
if (!repo || !version) throw new Error('Uso: build-catalog.mjs <repo> <etiqueta>');
const read = (p) => JSON.parse(readFileSync(join(repo, p), 'utf8'));
const en = read('data/exercises.json').exercises;
const es = read('data/i18n/es.json');

const exercises = en.map((e) => {
  const t = es.exercises[e.slug];
  return {
    id: e.id,
    slug: e.slug,
    name: t?.name ?? e.name,
    nameEn: e.name,
    translated: Boolean(t?.name),
    aliases: [...new Set([...(t?.aliases ?? []), ...e.aliases])],
    description: t?.description ?? null,
    primaryMuscles: e.primaryMuscles,
    secondaryMuscles: e.secondaryMuscles,
    equipment: e.equipment,
    movementPattern: e.movementPattern,
    difficulty: e.difficulty,
    mechanic: e.mechanic,
    isUnilateral: e.isUnilateral,
  };
});
exercises.sort((a, b) => a.name.localeCompare(b.name, 'es'));

const out = {
  version,
  labels: {
    muscles: es.muscles,
    equipment: es.equipment,
    movementPatterns: es.movementPatterns,
    difficulties: es.difficulties,
  },
  exercises,
};
writeFileSync(new URL('../data/catalog.json', import.meta.url), JSON.stringify(out));
console.log(exercises.length, 'ejercicios,', exercises.filter((e) => e.translated).length, 'en español');
