/** Puerta de entrada de la guía de ejercicios. La app solo importa desde aquí. */
export { ExercisePicker } from './ExercisePicker';
export { ExerciseDetailPage, ExercisesPage } from './pages';
export { useExercise } from './useExercise';

export { findExercise, loadCatalog, useCatalog } from './catalog';
export { noMedia, packMedia, previewMedia, setMediaProvider } from './media';
export type { MediaProvider, PackRow } from './media';
