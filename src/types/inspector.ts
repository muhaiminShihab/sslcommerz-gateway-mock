import type { SessionStatus } from './checkout';

type Fields = Record<string, string>;

export interface IpnDelivery {
  at: number;
  url: string;
  ok: boolean;
  httpStatus: number | null;
  /** The start of what the merchant's server answered. */
  body: string;
  error: string | null;
  durationMs: number;
}

export interface ApiCall {
  at: number;
  api: string;
  response: unknown;
}

/** A session as /mock/sessions describes it to the store that owns it. */
export interface InspectedSession {
  key: string;
  storeId: string;
  baseUrl: string;
  createdAt: number;
  completedAt: number | null;
  status: SessionStatus;
  request: Fields;
  amount: number;
  warnings: string[];
  result: Fields | null;
  /** Newest first. */
  ipn: IpnDelivery[];
  calls: ApiCall[];
  refunds: { refId: string; amount: number; remarks: string; initiatedAt: number }[];
}

export interface StoreLogin {
  id: string;
  password: string;
}

/** Settings of the running server, from /mock/info. */
export interface MockInfo {
  baseUrl: string;
  isLocal: boolean;
  /** Null when the server accepts only the stores its owner listed. */
  demoStore: StoreLogin | null;
  sessionTtlMinutes: number;
  refundSettleSeconds: number;
  ipnTimeoutSeconds: number;
}
