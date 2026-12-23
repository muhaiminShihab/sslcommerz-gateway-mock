import { ChevronRight, Search } from 'lucide-react';
import { useId, useState } from 'react';
import { Link } from 'react-router';
import { MethodMark } from '@/components/common/MethodMark';
import { SoftField } from '@/components/motion-brew/soft-field';
import { BANKS } from '@/data/banks';
import { useCheckoutOptions } from '@/hooks/useCheckoutOptions';
import { bankPath } from '@/utils/routes';
import { MethodTile } from './MethodTile';

export function BankPanel() {
  const uid = useId();
  const [focused, setFocused] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const { allows } = useCheckoutOptions();
  const banks = BANKS.filter((bank) => allows(bank.id));
  const term = query.trim().toLowerCase();
  const listed = banks.filter((bank) =>
    term ? bank.name.toLowerCase().includes(term) : !bank.featured,
  );

  return (
    <>
      <SoftField
        uid={uid}
        id="bank-search"
        label="Find your bank"
        icon={<Search className="size-5" strokeWidth={1.75} />}
        value={query}
        valid={false}
        onChange={setQuery}
        focused={focused}
        setFocused={setFocused}
        inputProps={{ type: 'search' }}
      />

      {!term && (
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {banks.filter((bank) => bank.featured).map((bank) => (
            <MethodTile key={bank.id} to={bankPath(bank.id)} methodId={bank.id} name={bank.name} />
          ))}
        </div>
      )}

      <h2 className="mt-5 font-semibold">{term ? 'Matching banks' : 'Other banks'}</h2>
      {listed.length > 0 ? (
        <ul className="-mx-2 mt-1">
          {listed.map((bank) => (
            <li key={bank.id}>
              <Link
                to={bankPath(bank.id)}
                className="flex min-h-13 items-center gap-3 rounded-lg px-2 font-medium transition-colors duration-150 hover:bg-soft"
              >
                <MethodMark methodId={bank.id} className="size-8" />
                <span className="flex-1">{bank.name}</span>
                <ChevronRight className="size-4 text-muted" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-muted">No bank matches "{query.trim()}". Try a shorter name.</p>
      )}
    </>
  );
}
