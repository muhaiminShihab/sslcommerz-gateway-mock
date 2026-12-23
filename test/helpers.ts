import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { readConfig } from '../server/config.ts';
import { createMockHandler, type MockHandler } from '../server/handler.ts';

export const STORE = { store_id: 'testbox', store_passwd: 'qwerty' };

export type Json = Record<string, any>;

async function listen(server: Server): Promise<string> {
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

export interface TestMock {
  url: string;
  mock: MockHandler;
  close: () => void;
}

export async function startMock(env: Record<string, string> = {}): Promise<TestMock> {
  const mock = createMockHandler(readConfig(env, null));
  const server = createServer((request, response) => {
    void mock.handle(request, response).then((handled) => {
      if (!handled) response.writeHead(404).end('page');
    });
  });
  const url = await listen(server);
  return {
    url,
    mock,
    close: () => {
      mock.gateway.close();
      server.close();
      server.closeAllConnections();
    },
  };
}

/** A tiny merchant site that records what is posted to it. */
export async function startMerchant(answer: (fields: Json) => Promise<number> | number = () => 200) {
  const received: Json[] = [];
  const server = createServer(async (request, response) => {
    let body = '';
    for await (const chunk of request) body += chunk;
    const fields = Object.fromEntries(new URLSearchParams(body));
    received.push(fields);
    response.writeHead(await answer(fields)).end('merchant answer');
  });
  const url = await listen(server);
  return { url, received, close: () => server.close() };
}

export function orderFields(changes: Record<string, string> = {}): Record<string, string> {
  return {
    ...STORE,
    total_amount: '1150.00',
    currency: 'BDT',
    tran_id: 'ORDER-1',
    success_url: 'https://shop.example/success',
    fail_url: 'https://shop.example/fail',
    cancel_url: 'https://shop.example/cancel',
    cus_name: 'Test Customer',
    cus_email: 'customer@example.com',
    cus_add1: 'Dhaka',
    cus_city: 'Dhaka',
    cus_postcode: '1000',
    cus_country: 'Bangladesh',
    cus_phone: '01711111111',
    shipping_method: 'NO',
    num_of_item: '1',
    product_name: 'Computer',
    product_category: 'Electronic',
    product_profile: 'general',
    emi_option: '0',
    ...changes,
  };
}

export async function post(url: string, fields: Record<string, string>): Promise<Json> {
  const response = await fetch(url, { method: 'POST', body: new URLSearchParams(fields) });
  return (await response.json()) as Json;
}

export async function get(url: string, fields: Record<string, string>): Promise<Json> {
  const response = await fetch(`${url}?${new URLSearchParams(fields)}`);
  return (await response.json()) as Json;
}

export const createOrder = (mock: TestMock, changes?: Record<string, string>) =>
  post(`${mock.url}/gwprocess/v4/api.php`, orderFields(changes));

export const pay = (mock: TestMock, sessionKey: string, fields: Record<string, string> = {}) =>
  post(`${mock.url}/mock/session/${sessionKey}/complete`, { outcome: 'success', method: 'bkash', ...fields });

export const validate = (mock: TestMock, valId: string, store = STORE) =>
  get(`${mock.url}/validator/api/validationserverAPI.php`, { val_id: valId, ...store, v: '1', format: 'json' });

export const query = (mock: TestMock, fields: Record<string, string>, store = STORE) =>
  get(`${mock.url}/validator/api/merchantTransIDvalidationAPI.php`, { ...fields, ...store, format: 'json' });
