import { isLocalHost, type MockConfig } from './config.ts';
import {
  CREDENTIAL_ERROR,
  createSession,
  describeSession,
  hasValidCredentials,
  storeName,
} from './createSession.ts';
import { createRefundRefId, dhakaTime, money, sha256 } from './format.ts';
import { sendIpn } from './ipn.ts';
import {
  buildEmi,
  buildResult,
  describeFailure,
  describeTransaction,
  signFields,
  type ClosingStatus,
  type PaymentDetails,
} from './result.ts';
import { Store, type Fields, type Refund, type Session } from './store.ts';

type Json = Record<string, unknown>;

const SWEEP_INTERVAL_MS = 5000;

const OUTCOMES: Record<string, ClosingStatus> = {
  success: 'VALID',
  failed: 'FAILED',
  cancelled: 'CANCELLED',
};

const isPaid = (session: Session) => session.status === 'VALID' || session.status === 'VALIDATED';

/** Everything the mock knows how to do, without any HTTP. */
export class Gateway {
  readonly store: Store;
  private readonly config: MockConfig;
  /** IPN deliveries in progress, so the customer is sent back only after the IPN. */
  private readonly deliveries = new Map<string, Promise<void>>();
  private readonly sweepTimer: NodeJS.Timeout | null;

  constructor(config: MockConfig) {
    this.config = config;
    this.store = new Store(config.dataFile);
    this.sweepTimer = config.sessionTtlMs > 0 ? setInterval(() => this.expireOldSessions(), SWEEP_INTERVAL_MS) : null;
    this.sweepTimer?.unref();
  }

  close(): void {
    if (this.sweepTimer) clearInterval(this.sweepTimer);
    this.store.flush();
  }

  // The SSLCommerz API

  /** POST /gwprocess/v4/api.php */
  createSession(fields: Fields, baseUrl: string): Json {
    const result = createSession(this.config, fields, baseUrl);
    const response = describeSession(result);
    if (result.ok) {
      this.store.addSession(result.session);
      this.store.recordCall(result.session, 'Create session', response);
    }
    return response;
  }

  /** /validator/api/validationserverAPI.php */
  validate(fields: Fields): Json {
    const { val_id: valId = '', store_id: storeId = '', store_passwd: password = '' } = fields;
    const rejected = { status: 'FAILED', APIConnect: 'FAILED', error: CREDENTIAL_ERROR };
    if (!hasValidCredentials(this.config, storeId, password)) return rejected;
    if (!valId) return { status: 'INVALID_TRANSACTION', APIConnect: 'INVALID_REQUEST' };

    const session = this.store.sessions.find(
      (item) => item.result?.val_id === valId && item.storeId === storeId,
    );
    if (!session || !isPaid(session)) return { status: 'INVALID_TRANSACTION', APIConnect: 'DONE' };
    if (session.password.sha256 !== sha256(password)) return rejected;

    // The first check answers VALID, every later one VALIDATED.
    session.validatedAt ??= Date.now();
    const response = describeTransaction(session);
    session.status = 'VALIDATED';
    this.store.recordCall(session, 'Validate payment', response);
    return response;
  }

  /** /validator/api/merchantTransIDvalidationAPI.php: queries and refunds share one address. */
  merchantQuery(fields: Fields): Json {
    const { store_id: storeId = '', store_passwd: password = '' } = fields;
    if (!hasValidCredentials(this.config, storeId, password)) return { APIConnect: 'FAILED' };
    const passwordHash = sha256(password);
    const owned = this.store.sessions.filter(
      (item) => item.storeId === storeId && item.password.sha256 === passwordHash,
    );

    if (fields.refund_ref_id) return this.refundStatus(owned, fields.refund_ref_id);
    if (fields.bank_tran_id) return this.refund(owned, fields);
    if (fields.sessionkey) return this.queryBySession(owned, fields.sessionkey);
    if (fields.tran_id) return this.queryByTranId(owned, fields.tran_id);
    return { APIConnect: 'INVALID_REQUEST' };
  }

  private queryBySession(owned: Session[], key: string): Json {
    const session = owned.find((item) => item.key === key);
    if (!session) return { APIConnect: 'DONE', status: 'INVALID_TRANSACTION', sessionkey: key };
    const { status, ...rest } = describeTransaction(session);
    const response = { status, sessionkey: key, ...rest };
    this.store.recordCall(session, 'Query by session key', response);
    return response;
  }

  private queryByTranId(owned: Session[], tranId: string): Json {
    const found = owned.filter((item) => item.request.tran_id === tranId);
    const response = {
      APIConnect: 'DONE',
      no_of_trans_found: found.length,
      element: found.map((session) => {
        const { APIConnect: _connect, ...element } = describeTransaction(session);
        const bankGateway = String(element.card_type).split('-')[1] ?? '';
        return { ...element, bank_gw: bankGateway, error: session.result?.error ?? '' };
      }),
    };
    for (const session of found) this.store.recordCall(session, 'Query by tran_id', response);
    return response;
  }

  private refund(owned: Session[], fields: Fields): Json {
    const bankTranId = fields.bank_tran_id;
    const session = owned.find((item) => isPaid(item) && item.result?.bank_tran_id === bankTranId);
    const answer = (status: string, refId: string, errorReason: string): Json => {
      const response = {
        APIConnect: 'DONE',
        bank_tran_id: bankTranId,
        trans_id: session?.request.tran_id ?? '',
        refund_ref_id: refId,
        status,
        errorReason,
      };
      if (session) this.store.recordCall(session, 'Refund', response);
      return response;
    };

    if (!session) return answer('failed', '', 'No successful payment has this bank_tran_id');
    const amountText = (fields.refund_amount ?? '').trim();
    if (!/^\d+(\.\d{1,2})?$/.test(amountText) || Number(amountText) <= 0) {
      return answer('failed', '', 'refund_amount must be a number above 0 with at most two decimals');
    }

    const earlier = this.store.refunds.filter((item) => item.sessionKey === session.key);
    const merchantRefundId = (fields.refund_trans_id ?? '').trim();
    const repeated = earlier.find((item) => merchantRefundId && item.merchantRefundId === merchantRefundId);
    if (repeated) return answer('processing', repeated.refId, 'This refund_trans_id was already used');

    const amount = Number(amountText);
    const remaining = earlier.reduce((left, item) => left - item.amount, session.amount);
    if (Math.round(amount * 100) > Math.round(remaining * 100)) {
      return answer('failed', '', `Refund amount is more than the ${money(remaining)} BDT left to refund`);
    }

    const refund: Refund = {
      refId: createRefundRefId(),
      sessionKey: session.key,
      bankTranId,
      amount,
      remarks: fields.refund_remarks ?? '',
      merchantRefundId,
      initiatedAt: Date.now(),
    };
    this.store.addRefund(refund);
    return answer('success', refund.refId, '');
  }

  private refundStatus(owned: Session[], refId: string): Json {
    const refund = this.store.refunds.find((item) => item.refId === refId);
    const session = refund && owned.find((item) => item.key === refund.sessionKey);
    if (!refund || !session) return { APIConnect: 'DONE', errorReason: 'Invalid refund_ref_id' };

    const settledAt = refund.initiatedAt + this.config.refundSettleMs;
    const isSettled = Date.now() >= settledAt;
    const response = {
      APIConnect: 'DONE',
      bank_tran_id: refund.bankTranId,
      tran_id: session.request.tran_id,
      initiated_on: dhakaTime(refund.initiatedAt),
      refunded_on: isSettled ? dhakaTime(settledAt) : '',
      status: isSettled ? 'refunded' : 'processing',
      refund_ref_id: refId,
      errorReason: '',
    };
    this.store.recordCall(session, 'Refund status', response);
    return response;
  }

  // Used by the checkout pages and the Inspector. SSLCommerz has nothing like these.

  /** What the checkout needs to draw itself. No customer details. */
  describeCheckout(session: Session): Json {
    const { request } = session;
    const wantsEmi = request.emi_option === '1';
    return {
      key: session.key,
      status: session.status,
      storeId: session.storeId,
      storeName: storeName(session.storeId),
      tranId: request.tran_id,
      productName: request.product_name,
      quantity: Math.max(1, Math.trunc(Number(request.num_of_item)) || 1),
      amount: session.amount,
      currency: session.currency,
      currencyAmount: session.currencyAmount,
      currencyRate: session.currencyRate,
      createdAt: session.createdAt,
      methodIds: session.methodIds,
      emi: wantsEmi
        ? {
            maxMonths: Number(request.emi_max_inst_option) || null,
            selectedMonths: Number(request.emi_selected_inst) || null,
          }
        : null,
    };
  }

  markAttempted(session: Session): void {
    session.attempted = true;
    this.store.save();
  }

  /**
   * Ends a session, sends the IPN, then says where the browser must post the
   * result. Asking again for a finished session repeats the first answer, so a
   * payment cannot be made twice.
   */
  async complete(session: Session, input: Fields): Promise<Json> {
    if (session.status === 'PENDING') {
      const outcome = OUTCOMES[input.outcome || 'success'];
      if (!outcome) return { error: `outcome must be one of ${Object.keys(OUTCOMES).join(', ')}` };
      const method = input.method || session.methodIds[0];
      if (outcome === 'VALID' && !session.methodIds.includes(method)) {
        return { error: `method must be one of ${session.methodIds.join(', ')}` };
      }
      if (outcome === 'VALID' && input.emi_months) {
        session.emi = buildEmi(session.amount, input.emi_bank ?? '', Number(input.emi_months));
      }
      this.finish(session, outcome, {
        methodId: method,
        error: describeFailure(input.reason ?? ''),
        isRisky: input.risk === '1',
      });
    }
    await this.deliveries.get(session.key);
    return { status: session.status, redirect_url: this.returnUrl(session), fields: session.result };
  }

  /** Ends an open session the way a timeout would. */
  async expire(session: Session): Promise<void> {
    if (session.status === 'PENDING') this.finish(session, session.attempted ? 'EXPIRED' : 'UNATTEMPTED');
    await this.deliveries.get(session.key);
  }

  async deliverIpn(session: Session): Promise<void> {
    const url = session.request.ipn_url?.trim();
    if (!url || !session.result) return;
    const delivery = await sendIpn(url, session.result, {
      timeoutMs: this.config.ipnTimeoutMs,
      allowPrivate: this.config.allowPrivateCallbacks ?? isLocalHost(new URL(session.baseUrl).hostname),
    });
    session.ipn.unshift(delivery);
    this.store.save();
  }

  /** Sessions of one store, without password hashes, for the Inspector. */
  listSessions(storeId: string, password: string): Json[] | null {
    if (!hasValidCredentials(this.config, storeId, password)) return null;
    const hash = sha256(password);
    return this.store.sessions
      .filter((item) => item.storeId === storeId && item.password.sha256 === hash)
      .map(({ password: _password, ...session }) => ({
        ...session,
        refunds: this.store.refunds.filter((refund) => refund.sessionKey === session.key),
      }));
  }

  private returnUrl(session: Session): string {
    const { success_url, fail_url, cancel_url } = session.request;
    if (isPaid(session)) return success_url.trim();
    return (session.status === 'CANCELLED' ? cancel_url : fail_url).trim();
  }

  private finish(session: Session, status: ClosingStatus, details?: PaymentDetails): void {
    session.status = status;
    session.completedAt = Date.now();
    session.result = signFields(buildResult(session, status, details), session.password);
    this.store.save();
    const delivery = this.deliverIpn(session).finally(() => this.deliveries.delete(session.key));
    this.deliveries.set(session.key, delivery);
  }

  private expireOldSessions(): void {
    const limit = Date.now() - this.config.sessionTtlMs;
    for (const session of this.store.sessions) {
      if (session.status === 'PENDING' && session.createdAt < limit) void this.expire(session);
    }
  }
}
