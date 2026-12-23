import { ChevronDown, LoaderCircle, Play } from 'lucide-react';
import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { Button } from '@/components/common/Button';
import { appUrl } from '@/utils/appBase';
import { CodeBlock } from './CodeBlock';
import { useDocs, type LastPayment } from './DocsContext';

export interface TryField {
  name: string;
  /** Starting value. Fields named after the last payment are filled from it instead. */
  value?: string;
  /** Already filled in sensibly, so it is folded away. */
  isExtra?: boolean;
}

interface TryItProps {
  title: string;
  method: 'GET' | 'POST';
  path: string;
  fields: TryField[];
  /** Shown under the form while a needed value is missing. */
  hint?: string;
  onSent?: () => void;
  /** Extra content for a finished request, such as a link to the gateway. */
  renderResult?: (body: Record<string, unknown>) => ReactNode;
}

interface Answer {
  status: number;
  durationMs: number;
  text: string;
  body: Record<string, unknown> | null;
}

/** Sends a real request to this mock and shows the exact answer. */
export function TryIt({ title, method, path, fields, hint, onSent, renderResult }: TryItProps) {
  const uid = useId();
  const { lastPayment, refreshLastPayment } = useDocs();
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSending, setSending] = useState(false);

  const valueOf = (field: TryField) =>
    edits[field.name] ?? field.value ?? lastPayment[field.name as keyof LastPayment] ?? '';
  const isMissingValue = fields.some((field) => field.value === undefined && !valueOf(field));

  const extraFields = fields.filter((field) => field.isExtra);

  const renderInputs = (list: TryField[]) => (
    <div className="grid gap-3 sm:grid-cols-2">
      {list.map((field) => (
        <div key={field.name} className="min-w-0">
          <label htmlFor={`${uid}-${field.name}`} className="mb-1 block font-mono text-[13px] font-semibold">
            {field.name}
          </label>
          <input
            id={`${uid}-${field.name}`}
            value={valueOf(field)}
            onChange={(event) => setEdits((current) => ({ ...current, [field.name]: event.target.value }))}
            autoComplete="off"
            spellCheck={false}
            className="h-11 w-full rounded-lg bg-white px-3 font-mono text-base ring-1 ring-control sm:text-[13px]"
          />
        </div>
      ))}
    </div>
  );

  async function send(event: FormEvent) {
    event.preventDefault();
    setSending(true);
    setError(null);
    const params = new URLSearchParams(fields.map((field) => [field.name, valueOf(field)]));
    const startedAt = performance.now();
    try {
      const response =
        method === 'GET'
          ? await fetch(`${appUrl(path)}?${params}`)
          : await fetch(appUrl(path), { method, body: params });
      const text = await response.text();
      let body: Answer['body'] = null;
      try {
        body = JSON.parse(text) as Record<string, unknown>;
      } catch {
        // Shown as plain text below.
      }
      setAnswer({
        status: response.status,
        durationMs: Math.round(performance.now() - startedAt),
        text: body ? JSON.stringify(body, null, 2) : text,
        body,
      });
      refreshLastPayment();
      onSent?.();
    } catch {
      setError('The mock server is not answering. Check that it is still running.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="rounded-lg bg-soft p-4 sm:p-5">
      <h3 className="text-lg font-semibold">{title}</h3>
      <form onSubmit={send} noValidate className="mt-3">
        {renderInputs(fields.filter((field) => !field.isExtra))}
        {extraFields.length > 0 && (
          <details className="group mt-3">
            <summary className="inline-flex min-h-11 list-none items-center gap-1.5 font-semibold text-brand">
              <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
              {extraFields.length} more fields
            </summary>
            <div className="mt-2">{renderInputs(extraFields)}</div>
          </details>
        )}
        {hint && isMissingValue && <p className="mt-3 text-sm text-muted">{hint}</p>}
        <Button type="submit" className="mt-4 min-h-12" disabled={isSending}>
          {isSending ? (
            <LoaderCircle className="size-4 animate-spin" aria-hidden />
          ) : (
            <Play className="size-4" aria-hidden />
          )}
          Send request
        </Button>
      </form>

      <div aria-live="polite">
        {error && <p className="mt-4 text-bad">{error}</p>}
        {answer && !error && (
          <div className="mt-4 space-y-3">
            {answer.body && renderResult?.(answer.body)}
            <CodeBlock title={`HTTP ${answer.status}, ${answer.durationMs} ms`} code={answer.text} />
          </div>
        )}
      </div>
    </div>
  );
}
