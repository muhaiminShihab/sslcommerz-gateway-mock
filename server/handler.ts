import type { IncomingMessage, ServerResponse } from 'node:http';
import { DEMO_STORE, isLocalHost, type MockConfig } from './config.ts';
import { checkoutPath, methodPath } from './createSession.ts';
import { Gateway } from './gateway.ts';
import { readLogo } from './methods.ts';
import { renderReceiverPage } from './receiverPage.ts';
import type { Fields } from './store.ts';

const MAX_BODY_BYTES = 1024 * 1024;

const LOGO_PATH = '/gwprocess/v4/image/gw/';

const NOT_FORM_DATA =
  'Invalid request. Send the fields as form data (application/x-www-form-urlencoded or multipart/form-data).';

export interface MockHandler {
  /** Answers API requests. Resolves to false when the path belongs to the web pages. */
  handle: (request: IncomingMessage, response: ServerResponse) => Promise<boolean>;
  gateway: Gateway;
}

class BodyTooLargeError extends Error {}

async function readBody(request: IncomingMessage): Promise<Buffer> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request as AsyncIterable<Buffer>) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new BodyTooLargeError();
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

/** Query string and body fields together. SSLCommerz's own Node library sends queries as POST. */
async function readFields(request: IncomingMessage, query: URLSearchParams): Promise<{ fields: Fields; isForm: boolean }> {
  const fields: Fields = Object.fromEntries(query);
  const type = request.headers['content-type'] ?? '';
  const body = request.method === 'GET' || request.method === 'HEAD' ? Buffer.alloc(0) : await readBody(request);
  if (body.length === 0) return { fields, isForm: true };

  if (/^application\/x-www-form-urlencoded/i.test(type)) {
    return { fields: { ...fields, ...Object.fromEntries(new URLSearchParams(body.toString('utf8'))) }, isForm: true };
  }
  if (/^multipart\/form-data/i.test(type)) {
    try {
      const form = await new Response(new Uint8Array(body), { headers: { 'content-type': type } }).formData();
      for (const [name, value] of form) if (typeof value === 'string') fields[name] = value;
      return { fields, isForm: true };
    } catch {
      return { fields, isForm: false };
    }
  }
  if (/^application\/json/i.test(type)) {
    try {
      for (const [name, value] of Object.entries(JSON.parse(body.toString('utf8')) as object)) {
        if (value !== null && typeof value !== 'object') fields[name] = String(value);
      }
    } catch {
      // Reported by the caller, which sees isForm: false and no fields.
    }
  }
  return { fields, isForm: false };
}

function send(response: ServerResponse, status: number, type: string, body: string): true {
  response.writeHead(status, {
    'Content-Type': `${type}; charset=utf-8`,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  response.end(body);
  return true;
}

const sendJson = (response: ServerResponse, body: unknown, status = 200) =>
  send(response, status, 'application/json', JSON.stringify(body));

function redirect(response: ServerResponse, location: string): true {
  response.writeHead(302, { Location: location });
  response.end();
  return true;
}

export function createMockHandler(config: MockConfig): MockHandler {
  const gateway = new Gateway(config);

  /** The address callers should use: PUBLIC_URL, or whatever host this request came to. */
  function getBaseUrl(request: IncomingMessage): string {
    if (config.publicUrl) return config.publicUrl;
    const first = (name: string) => String(request.headers[name] ?? '').split(',')[0].trim();
    const host = first('x-forwarded-host') || request.headers.host || 'localhost';
    const forwarded = first('x-forwarded-proto');
    const isSecure = forwarded ? forwarded === 'https' : 'encrypted' in request.socket;
    return `${isSecure ? 'https' : 'http'}://${host}`;
  }

  async function handleMockApi(
    request: IncomingMessage,
    response: ServerResponse,
    path: string,
    query: URLSearchParams,
  ): Promise<boolean> {
    if (path === '/mock/health') return sendJson(response, { status: 'ok' });

    if (path === '/mock/info') {
      const baseUrl = getBaseUrl(request);
      return sendJson(response, {
        baseUrl,
        isLocal: isLocalHost(new URL(baseUrl).hostname),
        demoStore: config.stores ? null : DEMO_STORE,
        sessionTtlMinutes: config.sessionTtlMs / 60_000,
        refundSettleSeconds: config.refundSettleMs / 1000,
        ipnTimeoutSeconds: config.ipnTimeoutMs / 1000,
      });
    }

    if (path === '/mock/sessions' && request.method === 'POST') {
      const { fields } = await readFields(request, query);
      const sessions = gateway.listSessions(fields.store_id ?? '', fields.store_passwd ?? '');
      return sessions
        ? sendJson(response, { sessions })
        : sendJson(response, { error: 'The store ID or password is not right.' }, 401);
    }

    const receiver = /^\/mock\/receiver\/(success|fail|cancel|ipn)$/.exec(path);
    if (receiver) {
      const { fields } = await readFields(request, query);
      if (receiver[1] === 'ipn') return send(response, 200, 'text/plain', 'IPN received');
      const session = gateway.store.sessions.find(
        (item) => item.result !== null && item.result.verify_sign === fields.verify_sign,
      );
      return send(response, 200, 'text/html', renderReceiverPage(receiver[1], fields, session, config.basePath));
    }

    const match = /^\/mock\/session\/([0-9A-Fa-f]{32})(?:\/(attempt|complete|expire|ipn))?$/.exec(path);
    if (!match) return sendJson(response, { error: 'Not found' }, 404);
    const session = gateway.store.getSession(match[1].toUpperCase());
    if (!session) return sendJson(response, { error: 'This payment session does not exist.' }, 404);

    const action = match[2];
    if (!action) return sendJson(response, gateway.describeCheckout(session));
    if (request.method !== 'POST') return sendJson(response, { error: 'Use POST.' }, 405);

    const { fields } = await readFields(request, query);
    if (action === 'attempt') {
      gateway.markAttempted(session);
      return sendJson(response, { status: session.status });
    }
    if (action === 'complete') {
      const result = await gateway.complete(session, fields);
      return sendJson(response, result, 'error' in result ? 400 : 200);
    }
    if (action === 'expire') await gateway.expire(session);
    else await gateway.deliverIpn(session);
    return sendJson(response, { status: session.status, ipn: session.ipn[0] ?? null });
  }

  async function route(request: IncomingMessage, response: ServerResponse): Promise<boolean> {
    const url = new URL(request.url ?? '/', 'http://localhost');
    const { basePath } = config;
    const path =
      basePath && url.pathname.startsWith(`${basePath}/`) ? url.pathname.slice(basePath.length) : url.pathname;

    if (path.startsWith('/mock/')) return handleMockApi(request, response, path, url.searchParams);

    switch (path) {
      case '/gwprocess/v4/api.php': {
        const { fields, isForm } = await readFields(request, url.searchParams);
        if (!isForm || request.method !== 'POST') {
          return sendJson(response, { ...gateway.createSession({}, ''), failedreason: NOT_FORM_DATA });
        }
        return sendJson(response, gateway.createSession(fields, getBaseUrl(request)));
      }
      case '/validator/api/validationserverAPI.php':
        return sendJson(response, gateway.validate((await readFields(request, url.searchParams)).fields));
      case '/validator/api/merchantTransIDvalidationAPI.php':
        return sendJson(response, gateway.merchantQuery((await readFields(request, url.searchParams)).fields));
      case '/gwprocess/v4/bankgw/indexhtml.php': {
        const session = gateway.store.getSession(url.searchParams.get('SESSIONKEY') ?? '');
        if (!session) return send(response, 404, 'text/plain', 'This payment session does not exist.');
        return redirect(
          response,
          basePath + checkoutPath(session) + methodPath(url.searchParams.get('cardname') ?? ''),
        );
      }
    }

    const logo = path.startsWith(LOGO_PATH) && readLogo(path.slice(LOGO_PATH.length));
    if (logo) {
      response.writeHead(200, { 'Content-Type': logo.type, 'Cache-Control': 'public, max-age=86400' });
      response.end(logo.content);
      return true;
    }

    if (/^\/(gwprocess|validator)\//.test(path)) return sendJson(response, { error: 'Not found' }, 404);
    return false;
  }

  return {
    gateway,
    handle: async (request, response) => {
      try {
        return await route(request, response);
      } catch (error) {
        if (error instanceof BodyTooLargeError) {
          response.setHeader('Connection', 'close');
          return sendJson(response, { error: 'The request body is larger than 1 MB.' }, 413);
        }
        console.error('[mock]', error);
        return sendJson(response, { error: 'The mock server hit an unexpected error. See its log.' }, 500);
      }
    },
  };
}
