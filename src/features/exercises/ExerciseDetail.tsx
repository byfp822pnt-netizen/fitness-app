import { useEffect, useState, useSyncExternalStore } from 'react';
import { label } from './catalog';
import { getMedia } from './media';
import type { Catalog, CatalogExercise, LabelGroup } from './types';

interface Props {
  catalog: Catalog;
  exercise: CatalogExercise;
  onBack?: () => void;
}

function useOnline() {
  return useSyncExternalStore(
    (notify) => {
      window.addEventListener('online', notify);
      window.addEventListener('offline', notify);
      return () => {
        window.removeEventListener('online', notify);
        window.removeEventListener('offline', notify);
      };
    },
    () => navigator.onLine,
  );
}

function Video({ exercise }: { exercise: CatalogExercise }) {
  const [failed, setFailed] = useState(false);
  const media = getMedia(exercise);
  const online = useOnline();
  useEffect(() => setFailed(false), [exercise.id, online]);

  if (!media) {
    return <p className="ex-novideo">Todavía no hay video de este ejercicio en la app.</p>;
  }
  if (!online) {
    return (
      <p className="ex-novideo" role="status">
        Sin conexión a internet. El video aparecerá cuando te vuelvas a conectar.
      </p>
    );
  }
  if (failed) {
    return (
      <p className="ex-novideo">
        No se pudo cargar el video. Revisa tu conexión.{' '}
        <button type="button" className="ex-link" onClick={() => setFailed(false)}>Reintentar</button>
      </p>
    );
  }
  return (
    <figure className="ex-figure">
      <video
        key={media.videoUrl}
        className="ex-video"
        src={media.videoUrl}
        poster={media.posterUrl}
        aria-label={`Demostración de ${exercise.name}`}
        autoPlay
        loop
        muted
        playsInline
        controls
        onError={() => setFailed(true)}
      />
      {media.isPreview && (
        <figcaption className="ex-muted">Vista previa de MoveKit, con marca de agua.</figcaption>
      )}
    </figure>
  );
}

export function ExerciseDetail({ catalog, exercise: e, onBack }: Props) {
  const list = (group: LabelGroup, keys: string[]) => keys.map((k) => label(catalog, group, k)).join(', ');
  const facts: [string, string][] = [
    ['Músculos principales', list('muscles', e.primaryMuscles)],
    ['Músculos secundarios', list('muscles', e.secondaryMuscles)],
    ['Equipo', list('equipment', e.equipment)],
    ['Patrón de movimiento', list('movementPatterns', e.movementPattern)],
    ['Nivel', label(catalog, 'difficulties', e.difficulty)],
    ['Ejecución', e.isUnilateral ? 'Un lado a la vez' : 'Ambos lados'],
  ];

  return (
    <article className="ex-detail">
      {onBack && (
        <button type="button" className="ex-button" onClick={onBack}>← Volver</button>
      )}
      <h2>{e.name}</h2>
      {e.translated && <p className="ex-muted" lang="en">{e.nameEn}</p>}
      <Video exercise={e} />
      {e.description && <p>{e.description}</p>}
      <dl className="ex-facts">
        {facts
          .filter(([, value]) => value)
          .map(([term, value]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{value}</dd>
            </div>
          ))}
      </dl>
      <p className="ex-note">
        La base gratuita no incluye instrucciones paso a paso de técnica.{' '}
        <a href={`https://movekit.com/exercises/${e.slug}`} target="_blank" rel="noopener noreferrer">
          Ver este ejercicio en MoveKit
        </a>
      </p>
    </article>
  );
}
