import type { ReactNode } from 'react';
import { appUrl } from '@/utils/appBase';
import { ROUTES } from '@/utils/routes';
import { CopyButton } from './CodeBlock';
import { useDocs } from './DocsContext';

export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-4 rounded-xl bg-white p-5 sm:scroll-mt-20 sm:p-8">
      <h2 id={`${id}-heading`} className="text-2xl font-bold">
        {title}
      </h2>
      <div className="mt-3 space-y-4">{children}</div>
    </section>
  );
}

export function SubHeading({ children }: { children: ReactNode }) {
  return <h3 className="pt-3 text-lg font-semibold">{children}</h3>;
}

export function Code({ children }: { children: ReactNode }) {
  return (
    <code className="rounded-sm bg-soft px-1.5 py-0.5 font-mono text-[0.86em] wrap-anywhere">{children}</code>
  );
}

/** Link to a section. The full path is needed because of <base> in index.html. */
export function SectionLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <a href={`${appUrl(ROUTES.docs)}#${to}`} className="font-semibold text-brand underline underline-offset-4">
      {children}
    </a>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return <div className="rounded-lg bg-hold-soft px-5 py-3.5 text-hold">{children}</div>;
}

export function Endpoint({ method, path }: { method: string; path: string }) {
  const { info } = useDocs();
  const url = info.baseUrl + path;
  return (
    <div className="flex flex-wrap items-center gap-x-3 rounded-lg bg-brand-soft pl-4 sm:flex-nowrap">
      <span className="text-sm font-bold text-brand">{method}</span>
      <code className="order-last w-full min-w-0 pr-4 pb-3 font-mono text-[13px] break-all sm:order-none sm:flex-1 sm:py-2.5 sm:pr-0">
        {url}
      </code>
      <CopyButton text={url} className="ml-auto text-brand hover:bg-white" />
    </div>
  );
}

export interface FieldRow {
  name: string;
  /** Short status such as "Required" or "Optional". */
  tag?: string;
  text: ReactNode;
}

export function FieldTable({ caption, rows }: { caption: string; rows: FieldRow[] }) {
  return (
    <table className="block w-full text-left sm:table">
      <caption className="sr-only">{caption}</caption>
      <thead className="sr-only">
        <tr>
          <th scope="col">Name</th>
          <th scope="col">Meaning</th>
        </tr>
      </thead>
      <tbody className="block sm:table-row-group">
        {rows.map((row) => (
          <tr key={row.name} className="block border-t border-line py-3 sm:table-row">
            <th scope="row" className="block pr-6 align-top font-normal sm:table-cell sm:w-60 sm:py-3">
              <code className="font-mono text-[13px] font-semibold wrap-anywhere">{row.name}</code>
              {row.tag && <span className="ml-2 text-sm text-muted sm:ml-0 sm:block">{row.tag}</span>}
            </th>
            <td className="block align-top sm:table-cell sm:py-3">{row.text}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
