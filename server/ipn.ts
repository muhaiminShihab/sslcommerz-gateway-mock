import { lookup } from 'node:dns';
import * as http from 'node:http';
import * as https from 'node:https';
import type { LookupFunction } from 'node:net';
import { isIP } from 'node:net';
import { isLocalHost, isPrivateAddress } from './config.ts';
import type { Fields, IpnDelivery } from './store.ts';

const BODY_PREVIEW = 2000;

const BLOCKED = 'Private addresses are blocked on a public server. Set ALLOW_PRIVATE_CALLBACKS=1 to allow them.';

/** Refuses private addresses at connect time, so a public host cannot be used to reach its own network. */
const guardedLookup: LookupFunction = (hostname, options, callback) => {
  lookup(hostname, { ...options, all: true }, (error, addresses) => {
    if (error) return callback(error, '', 0);
    if (addresses.some((item) => isPrivateAddress(item.address))) return callback(new Error(BLOCKED), '', 0);
    if (options.all) return callback(null, addresses);
    callback(null, addresses[0].address, addresses[0].family);
  });
};

function explain(status: number): string | null {
  if (status >= 200 && status < 300) return null;
  if (status === 419) return 'Status 419 is Laravel refusing a request without a CSRF token. Exclude the IPN route from CSRF checks.';
  if (status === 403) return 'Status 403 often means a CSRF check or a firewall. IPN requests carry no cookies or tokens.';
  if (status >= 300 && status < 400) return 'The IPN route redirected. Redirects are not followed; check for a login or HTTPS redirect.';
  if (status === 404) return 'No route at this address. Check ipn_url.';
  if (status === 405) return 'The route exists but does not accept POST.';
  return `The merchant server answered with status ${status}.`;
}

function explainConnection({ code, message }: NodeJS.ErrnoException): string {
  if (code === 'ECONNREFUSED') return 'Nothing is running at this address (ECONNREFUSED). Check the port and that your site is started.';
  if (code === 'ENOTFOUND') return 'This host name was not found (ENOTFOUND). Check ipn_url.';
  return message || code || 'The connection failed.';
}

/** One POST with the signed fields. Never throws: problems are part of the record. */
export function sendIpn(
  url: string,
  fields: Fields,
  options: { timeoutMs: number; allowPrivate: boolean },
): Promise<IpnDelivery> {
  const startedAt = Date.now();
  const body = new URLSearchParams(fields).toString();

  return new Promise((resolve) => {
    let preview = '';
    let httpStatus: number | null = null;
    const finish = (error: string | null) => {
      clearTimeout(timer);
      resolve({
        at: startedAt,
        url,
        ok: error === null,
        httpStatus,
        body: preview,
        error,
        durationMs: Date.now() - startedAt,
      });
    };

    const target = new URL(url);
    const hostname = target.hostname.replace(/^\[|\]$/g, '');
    const timer = setTimeout(() => {
      finish(`No answer within ${options.timeoutMs / 1000} seconds.`);
      request.destroy();
    }, options.timeoutMs);

    const client = target.protocol === 'https:' ? https : http;
    const request = client.request(target, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Content-Length': Buffer.byteLength(body),
        'User-Agent': 'SSLCommerz-Gateway-Mock',
      },
      ...(options.allowPrivate ? {} : { lookup: guardedLookup }),
      // Local sites such as https://shop.test use certificates Node does not know.
      ...(client === https && isLocalHost(hostname) ? { rejectUnauthorized: false } : {}),
    });

    request.on('response', (response) => {
      httpStatus = response.statusCode ?? null;
      response.setEncoding('utf8');
      response.on('data', (chunk: string) => {
        if (preview.length < BODY_PREVIEW) preview = (preview + chunk).slice(0, BODY_PREVIEW);
      });
      response.on('end', () => finish(explain(httpStatus ?? 0)));
      response.on('error', (error) => finish(error.message));
    });
    request.on('error', (error: NodeJS.ErrnoException) => finish(explainConnection(error)));

    if (!options.allowPrivate && isIP(hostname) && isPrivateAddress(hostname)) {
      request.destroy(new Error(BLOCKED));
      return;
    }
    request.end(body);
  });
}
