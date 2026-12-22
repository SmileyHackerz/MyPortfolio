import { lazy, Suspense } from 'react';
import Home from './pages/Home';
import { useHashRoute } from './lib/router';

// La fiche projet n'est chargée que lorsqu'on l'ouvre
const ProjectPage = lazy(() => import('./pages/ProjectPage'));

export default function App() {
  const route = useHashRoute();

  return (
    <>
      <div className="grain" aria-hidden="true" />
      {route.kind === 'project' ? (
        <Suspense fallback={<div className="min-h-[100svh] bg-[#050810]" aria-busy="true" />}>
          <ProjectPage id={route.id} />
        </Suspense>
      ) : (
        <Home />
      )}
    </>
  );
}
