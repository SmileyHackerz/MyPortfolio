import { lazy, Suspense, type ReactNode } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';

const InternetGlobeBackground = lazy(() => import('../ui/InternetGlobeBackground'));

interface LayoutProps {
  children: ReactNode;
  focusedHubId?: string | null;
}

export default function Layout({ children, focusedHubId = null }: LayoutProps) {
  return (
    <div className="relative min-h-[100svh] flex flex-col text-[#F0F4FA]">
      {/* Persistent full-site 3D WebGL Internet Globe & particle backdrop */}
      <Suspense fallback={<div className="fixed inset-0 z-0 bg-[#050810]" aria-hidden="true" />}>
        <InternetGlobeBackground focusedHubId={focusedHubId} />
      </Suspense>

      <Navbar />
      <main id="main-content" className="relative z-10 flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
