import { useContext } from 'react';
import { SandboxContext, type SandboxContextValue } from '@/context/SandboxContext';

export function useSandbox(): SandboxContextValue {
  const context = useContext(SandboxContext);
  if (!context) throw new Error('useSandbox must be used inside SandboxProvider');
  return context;
}
