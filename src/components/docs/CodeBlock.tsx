import { Check, Copy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '@/utils/cn';

export function CopyButton({ text, className }: { text: string; className?: string }) {
  const [isCopied, setCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) return;
    const timer = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(timer);
  }, [isCopied]);

  // Browsers only offer the clipboard on HTTPS and localhost.
  if (!navigator.clipboard) return null;

  const Icon = isCopied ? Check : Copy;
  return (
    <button
      type="button"
      onClick={() => navigator.clipboard.writeText(text).then(() => setCopied(true))}
      className={cn(
        'inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold transition-colors duration-150',
        className,
      )}
    >
      <Icon className="size-4" aria-hidden />
      <span aria-live="polite">{isCopied ? 'Copied' : 'Copy'}</span>
    </button>
  );
}

interface CodeBlockProps {
  code: string;
  /** Names the block for the reader, e.g. a file name or "Response". */
  title: string;
  className?: string;
}

export function CodeBlock({ code, title, className }: CodeBlockProps) {
  return (
    <figure className={cn('overflow-hidden rounded-lg bg-ink text-white', className)}>
      <figcaption className="flex min-h-11 items-center justify-between gap-3 border-b border-white/12 pl-4 text-sm">
        <span className="min-w-0 truncate py-2 font-medium">{title}</span>
        <CopyButton text={code} className="hover:bg-white/12 focus-visible:-outline-offset-2 focus-visible:outline-sandbox" />
      </figcaption>
      {/* Focusable, so the keyboard can scroll long lines. */}
      <pre
        tabIndex={0}
        role="region"
        aria-label={title}
        className="max-h-120 overflow-auto p-4 font-mono text-[13px] leading-6 focus-visible:-outline-offset-2 focus-visible:outline-sandbox"
      >
        <code>{code}</code>
      </pre>
    </figure>
  );
}
