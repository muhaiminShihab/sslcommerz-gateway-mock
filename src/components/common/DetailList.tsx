import type { ReactNode } from 'react';

export interface DetailItem {
  label: string;
  value: ReactNode;
}

export function DetailList({ items, className = '' }: { items: DetailItem[]; className?: string }) {
  return (
    <dl className={`divide-y divide-line/70 ${className}`}>
      {items.map((item) => (
        <div key={item.label} className="flex items-baseline justify-between gap-6 py-3">
          <dt className="shrink-0 text-sm text-muted">{item.label}</dt>
          <dd className="min-w-0 text-right font-medium break-words tabular-nums">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
