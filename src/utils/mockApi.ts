import type { CheckoutSession, MerchantReturn, MockInfo, PaymentSelection } from '@/types';
import { appUrl } from './appBase';
import type { SimulatedResult } from './simulation';

export class MockApiError extends Error {}

/** Calls one of the mock's own JSON routes. */
export async function callMock<T>(path: string, fields?: Record<string, string>): Promise<T> {
  let response: Response;
  try {
    response = await fetch(
      appUrl(path),
      fields ? { method: 'POST', body: new URLSearchParams(fields) } : undefined,
    );
  } catch {
    throw new MockApiError('The mock server is not answering. Check that it is still running.');
  }
  const body = (await response.json().catch(() => null)) as (T & { error?: string }) | null;
  // The mock answers every unknown address with JSON, so this 404 came from a static host.
  if (response.status === 404 && body === null) {
    throw new MockApiError('Only the web pages are hosted here, not the mock API. Run the mock to use this page.');
  }
  if (!response.ok || body === null) {
    throw new MockApiError(body?.error ?? `The mock server answered with status ${response.status}.`);
  }
  return body;
}

export const fetchMockInfo = () => callMock<MockInfo>('/mock/info');

export const fetchCheckout = (key: string) => callMock<CheckoutSession>(`/mock/session/${key}`);

/** Tells the server the customer pressed pay, so a later timeout counts as EXPIRED. */
export function markAttempted(key: string): void {
  // The payment works without this note, so a failure is not worth stopping for.
  callMock(`/mock/session/${key}/attempt`, {}).catch(() => undefined);
}

const pendingReturns = new Map<string, Promise<MerchantReturn>>();

/**
 * Ends the session and waits for the IPN. The server repeats its answer for a
 * finished session; sharing the promise keeps two callers from racing.
 */
export function completeCheckout(
  key: string,
  result: SimulatedResult | null,
  method: PaymentSelection | null,
): Promise<MerchantReturn> {
  const pending = pendingReturns.get(key);
  if (pending) return pending;

  const fields: Record<string, string> = { outcome: result?.outcome ?? 'cancelled' };
  if (method) fields.method = method.methodId;
  if (result?.failureReason) fields.reason = result.failureReason.id;
  if (result?.isRisky) fields.risk = '1';
  if (method?.emi) {
    fields.emi_bank = method.emi.bankName;
    fields.emi_months = String(method.emi.months);
  }
  const request = callMock<MerchantReturn>(`/mock/session/${key}/complete`, fields).finally(() =>
    pendingReturns.delete(key),
  );
  pendingReturns.set(key, request);
  return request;
}
