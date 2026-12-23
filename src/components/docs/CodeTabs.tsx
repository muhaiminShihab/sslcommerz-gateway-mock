import { useId, type KeyboardEvent } from 'react';
import { cn } from '@/utils/cn';
import { CodeBlock } from './CodeBlock';
import { LANGUAGES, useDocs, type LanguageId } from './DocsContext';

export interface CodeSample {
  title: string;
  code: string;
}

interface CodeTabsProps {
  label: string;
  samples: Partial<Record<LanguageId, CodeSample>>;
}

interface LanguageTabsProps extends CodeTabsProps {
  language: LanguageId;
  setLanguage: (language: LanguageId) => void;
}

/** One example in several languages. Choosing a language changes every example on the docs page. */
export function CodeTabs(props: CodeTabsProps) {
  const { language, setLanguage } = useDocs();
  return <LanguageTabs {...props} language={language} setLanguage={setLanguage} />;
}

/** The same tabs for a page that keeps the chosen language itself. */
export function LanguageTabs({ label, samples, language, setLanguage }: LanguageTabsProps) {
  const id = useId();
  const available = LANGUAGES.filter((item) => samples[item.id]);
  const current = available.find((item) => item.id === language) ?? available[0];
  const sample = samples[current.id]!;

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const index = (available.indexOf(current) + step + available.length) % available.length;
    setLanguage(available[index].id);
    event.currentTarget.querySelectorAll('button')[index].focus();
  }

  return (
    <div>
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={handleKeyDown}
        className="mb-2 flex flex-wrap gap-1"
      >
        {available.map((item) => {
          const isCurrent = item.id === current.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`${id}-${item.id}`}
              aria-selected={isCurrent}
              aria-controls={`${id}-panel`}
              tabIndex={isCurrent ? 0 : -1}
              onClick={() => setLanguage(item.id)}
              className={cn(
                'min-h-11 rounded-lg px-4 text-sm font-semibold transition-colors duration-150',
                isCurrent ? 'bg-brand text-white' : 'bg-soft text-ink hover:bg-soft-deep',
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${current.id}`}>
        <CodeBlock title={sample.title} code={sample.code} />
      </div>
    </div>
  );
}
