import { useEffect, useState } from 'react';
import { LOCAL_URL } from '@/data/project';
import type { MockInfo } from '@/types';
import { APP_BASE } from '@/utils/appBase';
import { fetchMockInfo } from '@/utils/mockApi';

const DEFAULT_INFO: MockInfo = {
  baseUrl: window.location.origin + APP_BASE,
  isLocal: true,
  demoStore: { id: 'testbox', password: 'qwerty' },
  sessionTtlMinutes: 30,
  refundSettleSeconds: 30,
  ipnTimeoutSeconds: 10,
};

export type ApiStatus = 'loading' | 'running' | 'missing';

/**
 * Settings of the mock behind this page. A static host such as Vercel serves the
 * pages without the API, so the address shown there is that of a mock run locally.
 */
export function useMockInfo(): { info: MockInfo; api: ApiStatus } {
  const [state, setState] = useState<{ info: MockInfo; api: ApiStatus }>({ info: DEFAULT_INFO, api: 'loading' });

  useEffect(() => {
    fetchMockInfo().then(
      (info) => setState({ info, api: 'running' }),
      () => setState({ info: { ...DEFAULT_INFO, baseUrl: LOCAL_URL }, api: 'missing' }),
    );
  }, []);

  return state;
}
