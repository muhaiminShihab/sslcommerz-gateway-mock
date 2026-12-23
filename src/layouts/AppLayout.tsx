import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router';
import { SandboxBar } from '@/components/sandbox/SandboxBar';
import { SandboxPanel } from '@/components/sandbox/SandboxPanel';
import { useSandbox } from '@/hooks/useSandbox';

export function AppLayout() {
  const { pathname } = useLocation();
  const { isPanelOpen } = useSandbox();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-dvh flex-col">
      <SandboxBar />
      {isPanelOpen && <SandboxPanel />}
      <main className={`flex flex-1 flex-col ${isPanelOpen ? 'lg:pr-84 transition-[padding] duration-200' : ''}`}>
        <Outlet />
      </main>
    </div>
  );
}
