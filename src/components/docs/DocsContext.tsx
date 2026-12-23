import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useMockInfo, type ApiStatus } from '@/hooks/useMockInfo';
import type { InspectedSession, MockInfo, StoreLogin } from '@/types';
import { callMock } from '@/utils/mockApi';

export const LANGUAGES = [
  { id: 'laravel', label: 'Laravel' },
  { id: 'php', label: 'PHP' },
  { id: 'node', label: 'Node.js' },
  { id: 'python', label: 'Python' },
  { id: 'curl', label: 'cURL' },
] as const;

export type LanguageId = (typeof LANGUAGES)[number]['id'];

/** Values from the reader's latest test payment, offered as defaults in the request forms. */
export type LastPayment = Partial<
  Record<'tran_id' | 'sessionkey' | 'val_id' | 'bank_tran_id' | 'refund_ref_id', string>
>;

interface DocsContextValue {
  info: MockInfo;
  api: ApiStatus;
  language: LanguageId;
  setLanguage: (language: LanguageId) => void;
  lastPayment: LastPayment;
  refreshLastPayment: () => void;
}

const DocsContext = createContext<DocsContextValue | null>(null);

/** Store shown in the code examples. */
export function useExampleStore(): StoreLogin {
  const { info } = useDocs();
  return info.demoStore ?? { id: 'your_store_id', password: 'your_store_password' };
}

export function useDocs(): DocsContextValue {
  const context = useContext(DocsContext);
  if (!context) throw new Error('useDocs must be used inside DocsProvider');
  return context;
}

export function DocsProvider({ children }: { children: ReactNode }) {
  const { info, api } = useMockInfo();
  const [language, setLanguage] = useState<LanguageId>('laravel');
  const [lastPayment, setLastPayment] = useState<LastPayment>({});
  const demoStore = api === 'running' ? info.demoStore : null;

  const refreshLastPayment = useCallback(() => {
    if (!demoStore) return;
    callMock<{ sessions: InspectedSession[] }>('/mock/sessions', {
      store_id: demoStore.id,
      store_passwd: demoStore.password,
    }).then(
      ({ sessions }) => {
        const paid = sessions.find((session) => session.result?.val_id);
        const refunded = sessions.find((session) => session.refunds.length > 0);
        const latest = paid ?? sessions[0];
        setLastPayment({
          tran_id: latest?.request.tran_id,
          sessionkey: latest?.key,
          val_id: paid?.result?.val_id,
          bank_tran_id: paid?.result?.bank_tran_id,
          refund_ref_id: refunded?.refunds[0].refId,
        });
      },
      () => undefined,
    );
  }, [demoStore]);

  // The payment is made in another tab, so the values are read again on return.
  useEffect(() => {
    refreshLastPayment();
    window.addEventListener('focus', refreshLastPayment);
    return () => window.removeEventListener('focus', refreshLastPayment);
  }, [refreshLastPayment]);

  const value = useMemo(
    () => ({ info, api, language, setLanguage, lastPayment, refreshLastPayment }),
    [info, api, language, lastPayment, refreshLastPayment],
  );
  return <DocsContext value={value}>{children}</DocsContext>;
}
