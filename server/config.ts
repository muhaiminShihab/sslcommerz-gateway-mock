import { BlockList, isIP } from 'node:net';

/** The published demo store. Its password is always checked, so a wrong one can be tested. */
export const DEMO_STORE = { id: 'testbox', password: 'qwerty' };

export interface MockConfig {
  /** Public address with an optional path, no trailing slash. Null: taken from each request. */
  publicUrl: string | null;
  /** Path part of publicUrl, e.g. "/sslcommerz". Empty at the root of a domain. */
  basePath: string;
  /** When set, only these stores are accepted. Null: any store ID and password work. */
  stores: Map<string, string> | null;
  /** Where sessions are kept between restarts. Null: memory only. */
  dataFile: string | null;
  sessionTtlMs: number;
  ipnTimeoutMs: number;
  refundSettleMs: number;
  /** Null: allowed only while the mock itself runs on a local address. */
  allowPrivateCallbacks: boolean | null;
}

type Env = Record<string, string | undefined>;

function readNumber(env: Env, name: string, fallback: number): number {
  const raw = env[name]?.trim();
  if (!raw) return fallback;
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0) throw new Error(`${name} must be a number, 0 or more.`);
  return value;
}

function readStores(raw: string | undefined): Map<string, string> | null {
  if (!raw?.trim()) return null;
  const stores = new Map<string, string>();
  for (const entry of raw.split(',')) {
    const [id, ...password] = entry.trim().split(':');
    if (!id || password.length === 0) throw new Error('STORES must look like id:password,id:password');
    stores.set(id, password.join(':'));
  }
  return stores;
}

export function readConfig(env: Env, defaultDataFile: string | null): MockConfig {
  const publicUrl = env.PUBLIC_URL?.trim().replace(/\/+$/, '') || null;
  const flag = env.ALLOW_PRIVATE_CALLBACKS?.trim();
  return {
    publicUrl,
    basePath: publicUrl ? new URL(publicUrl).pathname.replace(/\/+$/, '') : '',
    stores: readStores(env.STORES),
    dataFile: env.DATA_FILE?.trim() || defaultDataFile,
    sessionTtlMs: readNumber(env, 'SESSION_TTL_MINUTES', 30) * 60_000,
    ipnTimeoutMs: readNumber(env, 'IPN_TIMEOUT_SECONDS', 10) * 1000,
    refundSettleMs: readNumber(env, 'REFUND_SETTLE_SECONDS', 30) * 1000,
    allowPrivateCallbacks: flag ? flag === '1' || flag === 'true' : null,
  };
}

const PRIVATE_ADDRESSES = new BlockList();
for (const [network, prefix] of [
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10],
  ['127.0.0.0', 8],
  ['169.254.0.0', 16],
  ['172.16.0.0', 12],
  ['192.168.0.0', 16],
] as const) {
  PRIVATE_ADDRESSES.addSubnet(network, prefix, 'ipv4');
}
PRIVATE_ADDRESSES.addAddress('::', 'ipv6');
PRIVATE_ADDRESSES.addAddress('::1', 'ipv6');
PRIVATE_ADDRESSES.addSubnet('fc00::', 7, 'ipv6');
PRIVATE_ADDRESSES.addSubnet('fe80::', 10, 'ipv6');

export function isPrivateAddress(address: string): boolean {
  const family = isIP(address);
  if (family === 0) return false;
  return PRIVATE_ADDRESSES.check(address, family === 4 ? 'ipv4' : 'ipv6');
}

/** True for localhost, private addresses and names that only resolve on a local network. */
export function isLocalHost(hostname: string): boolean {
  const host = hostname.replace(/^\[|\]$/g, '').toLowerCase();
  if (isIP(host)) return isPrivateAddress(host);
  return !host.includes('.') || /\.(localhost|local|test|internal|lan)$/.test(host);
}
