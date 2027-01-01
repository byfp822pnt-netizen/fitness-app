// Única fuente de videos y pósteres. Para cambiarla, solo se toca este archivo
// o se llama a setMediaProvider().
//
// LICENCIA: las vistas previas de previews.movekit.com (con marca de agua) son
// solo para desarrollo, pruebas y evaluación. Una compilación de producción NO
// las usa. Los datos CC BY 4.0 no dan derecho sobre esos videos.
import type { CatalogExercise } from './types';

export interface ExerciseMedia {
  videoUrl: string;
  posterUrl: string;
  isPreview: boolean;
}

export type MediaProvider = (exercise: CatalogExercise) => ExerciseMedia | null;

export const noMedia: MediaProvider = () => null;

export const previewMedia: MediaProvider = (e) => {
  const base = `https://previews.movekit.com/exercises/${encodeURIComponent(e.slug)}`;
  return { videoUrl: `${base}/video.mp4`, posterUrl: `${base}/poster-thumb.webp`, isPreview: true };
};

/** Fila del metadata.json de un paquete de pago de MoveKit. */
export interface PackRow {
  id?: string | number;
  exerciseId?: string | number;
  slug?: string;
  videoFile: string;
  posterFile: string;
}

/** Videos licenciados alojados por la propia app, p. ej. packMedia(rows, '/movekit'). */
export function packMedia(rows: PackRow[], baseUrl = '/movekit'): MediaProvider {
  const byKey = new Map<string, PackRow>();
  for (const row of rows) {
    const id = row.id ?? row.exerciseId;
    if (id !== undefined) byKey.set(`id:${id}`, row);
    if (row.slug) byKey.set(`slug:${row.slug}`, row);
  }
  const url = (file: string) => `${baseUrl.replace(/\/+$/, '')}/${file.replace(/^\.?\/+/, '')}`;
  return (e) => {
    const row = byKey.get(`id:${e.id}`) ?? byKey.get(`slug:${e.slug}`);
    return row ? { videoUrl: url(row.videoFile), posterUrl: url(row.posterFile), isPreview: false } : null;
  };
}

// Vite sustituye import.meta.env.DEV por false al compilar para producción,
// así que las URL de vista previa ni siquiera quedan en el paquete publicado.
let provider: MediaProvider = import.meta.env.DEV ? previewMedia : noMedia;

/** Llamar al arrancar la app, antes de dibujar. */
export function setMediaProvider(next: MediaProvider) {
  provider = next;
}

export function getMedia(exercise: CatalogExercise): ExerciseMedia | null {
  return provider(exercise);
}
