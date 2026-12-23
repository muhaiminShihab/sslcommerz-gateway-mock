import type { Fields, Session } from './store.ts';

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);

const TITLES: Record<string, string> = {
  success: 'success_url was called',
  fail: 'fail_url was called',
  cancel: 'cancel_url was called',
};

/**
 * Stands in for a merchant's return page, so the docs can be tried without a
 * website. It shows exactly what the browser posted.
 */
export function renderReceiverPage(
  kind: string,
  fields: Fields,
  session: Session | undefined,
  basePath: string,
): string {
  const names = Object.keys(fields);
  const isGenuine =
    session?.result != null && names.every((name) => session.result?.[name] === fields[name]);
  const signature =
    names.length === 0
      ? 'Nothing was posted. Open this page through a payment.'
      : isGenuine
        ? 'The signature matches a payment made on this mock.'
        : 'These fields do not match any payment made on this mock.';
  const rows = names
    .map((name) => `<tr><th scope="row">${escapeHtml(name)}</th><td>${escapeHtml(fields[name]) || '<i>empty</i>'}</td></tr>`)
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${TITLES[kind]} | SSLCommerz Gateway Mock</title>
<style>
  body { margin: 0; background: #eef2f8; color: #1c2738; font: 16px/1.5 system-ui, sans-serif; }
  main { max-width: 760px; margin: 0 auto; padding: 32px 16px 64px; }
  .card { background: #fff; border-radius: 16px; padding: 24px; }
  h1 { margin: 0 0 4px; font-size: 24px; }
  p { margin: 0 0 16px; }
  .note { border-radius: 8px; padding: 12px 16px; background: ${isGenuine ? '#e3f4ea' : '#fdf0d8'}; }
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  th, td { padding: 8px 0; border-top: 1px solid #dfe5ee; text-align: left; vertical-align: top; }
  th { width: 38%; padding-right: 12px; font-weight: 600; }
  td { font-family: ui-monospace, monospace; overflow-wrap: anywhere; }
  i { color: #5b687c; font-family: system-ui, sans-serif; }
  a { color: #1553b8; }
  nav { display: flex; gap: 20px; margin-top: 20px; }
</style>
</head>
<body>
<main>
  <div class="card">
    <h1>${TITLES[kind]}</h1>
    <p>This page stands in for your website. The browser just posted these fields to it.</p>
    <p class="note">${signature}</p>
    <table>${rows}</table>
  </div>
  <nav><a href="${basePath}/docs">API documentation</a><a href="${basePath}/inspector">Inspector</a></nav>
</main>
</body>
</html>`;
}
