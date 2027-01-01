import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import './app/styles.css';
import { previewMedia, setMediaProvider } from './features/exercises';

// Versión de uso personal: muestra las vistas previas de MoveKit (con marca de agua),
// cargadas desde su servidor y sin guardarlas. Su licencia no permite publicarlas:
// no desplegar esta app en un sitio público.
setMediaProvider(previewMedia);

// Pide al navegador que no borre los datos locales cuando falte espacio.
void navigator.storage?.persist?.();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
