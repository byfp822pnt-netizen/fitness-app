import { HashRouter, Navigate, NavLink, Route, Routes } from 'react-router-dom';
import { ExerciseDetailPage, ExercisesPage } from '../features/exercises';
import { LogPage } from '../features/log/LogPage';
import { ProgressPage } from '../features/progress';
import { RoutineEditor } from '../features/routines/RoutineEditor';
import { RoutinesPage } from '../features/routines/RoutinesPage';

export function App() {
  return (
    <HashRouter>
      <main>
        <Routes>
          <Route path="/" element={<LogPage />} />
          <Route path="/dia/:date" element={<LogPage />} />
          <Route path="/rutinas" element={<RoutinesPage />} />
          <Route path="/rutinas/:id" element={<RoutineEditor />} />
          <Route path="/progreso" element={<ProgressPage />} />
          <Route path="/ejercicios" element={<ExercisesPage />} />
          <Route path="/ejercicios/:id" element={<ExerciseDetailPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <nav className="tabs">
        <NavLink to="/" end>Registro</NavLink>
        <NavLink to="/rutinas">Rutinas</NavLink>
        <NavLink to="/progreso">Progreso</NavLink>
        <NavLink to="/ejercicios">Ejercicios</NavLink>
      </nav>
    </HashRouter>
  );
}
