/** The path the app is served under, without a trailing slash. Empty at the root of a domain. */
export const APP_BASE = new URL('.', document.baseURI).pathname.replace(/\/$/, '');

/** Address of a page or API route outside the router, e.g. from the hosted checkout. */
export const appUrl = (path: string) => `${APP_BASE}${path}`;

/** Splits a GatewayPageURL such as /EasyCheckOut/testbox<32 hex characters>/gateway. */
export function findCheckout(pathname: string): { basename: string; sessionKey: string } | null {
  const match = /^\/EasyCheckOut\/[^/]*?([0-9A-Fa-f]{32})(?=\/|$)/.exec(pathname.slice(APP_BASE.length));
  return match && { basename: APP_BASE + match[0], sessionKey: match[1].toUpperCase() };
}
