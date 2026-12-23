import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

/** Oldest sessions are dropped past this number, so the data file stays small. */
const SESSION_LIMIT = 300;
const CALL_LIMIT = 20;

export type SessionStatus =
  | 'PENDING'
  | 'VALID'
  | 'VALIDATED'
  | 'FAILED'
  | 'CANCELLED'
  | 'EXPIRED'
  | 'UNATTEMPTED';

export type Fields = Record<string, string>;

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

export interface EmiResult {
  months: number;
  monthly: number;
  description: string;
  issuer: string;
}

/** Hashes of the store password. The password itself is never kept. */
export interface PasswordHashes {
  md5: string;
  sha256: string;
}

export interface Session {
  key: string;
  storeId: string;
  password: PasswordHashes;
  /** Address the merchant used to reach the mock, so links point back to it. */
  baseUrl: string;
  createdAt: number;
  status: SessionStatus;
  /** Everything the merchant sent, without the store password. */
  request: Fields;
  /** Taka. currencyAmount is in the currency the merchant asked for. */
  amount: number;
  currency: string;
  currencyAmount: number;
  currencyRate: number;
  methodIds: string[];
  warnings: string[];
  /** The customer picked a method and pressed pay. */
  attempted: boolean;
  completedAt: number | null;
  validatedAt: number | null;
  /** Signed fields sent to the IPN and return URLs. */
  result: Fields | null;
  emi: EmiResult | null;
  ipn: IpnDelivery[];
  calls: ApiCall[];
}

export interface Refund {
  refId: string;
  sessionKey: string;
  bankTranId: string;
  amount: number;
  remarks: string;
  /** refund_trans_id, when the merchant sent one. */
  merchantRefundId: string;
  initiatedAt: number;
}

interface Data {
  sessions: Session[];
  refunds: Refund[];
}

/** Keeps sessions in memory and mirrors them to one JSON file. */
export class Store {
  private data: Data = { sessions: [], refunds: [] };
  private readonly file: string | null;
  private saveTimer: NodeJS.Timeout | null = null;

  constructor(file: string | null) {
    this.file = file;
    if (file) this.load(file);
  }

  private load(file: string): void {
    let text: string;
    try {
      text = readFileSync(file, 'utf8');
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return;
      throw error;
    }
    try {
      this.data = JSON.parse(text) as Data;
    } catch {
      console.warn(`[mock] ${file} is not valid JSON. Starting with no sessions.`);
    }
  }

  get sessions(): readonly Session[] {
    return this.data.sessions;
  }

  get refunds(): readonly Refund[] {
    return this.data.refunds;
  }

  getSession(key: string): Session | undefined {
    return this.data.sessions.find((session) => session.key === key);
  }

  addSession(session: Session): void {
    this.data.sessions.unshift(session);
    const dropped = this.data.sessions.splice(SESSION_LIMIT);
    if (dropped.length > 0) {
      const keys = new Set(dropped.map((item) => item.key));
      this.data.refunds = this.data.refunds.filter((refund) => !keys.has(refund.sessionKey));
    }
    this.save();
  }

  addRefund(refund: Refund): void {
    this.data.refunds.unshift(refund);
    this.save();
  }

  recordCall(session: Session, api: string, response: unknown): void {
    session.calls.unshift({ at: Date.now(), api, response });
    session.calls.splice(CALL_LIMIT);
    this.save();
  }

  /** Call after changing a session. Writes are grouped so a burst costs one. */
  save(): void {
    if (!this.file || this.saveTimer) return;
    this.saveTimer = setTimeout(() => this.flush(), 200);
    this.saveTimer.unref();
  }

  flush(): void {
    if (this.saveTimer) clearTimeout(this.saveTimer);
    this.saveTimer = null;
    if (!this.file) return;
    mkdirSync(dirname(this.file), { recursive: true });
    const temporary = `${this.file}.tmp`;
    writeFileSync(temporary, JSON.stringify(this.data), { mode: 0o600 });
    renameSync(temporary, this.file);
  }
}
