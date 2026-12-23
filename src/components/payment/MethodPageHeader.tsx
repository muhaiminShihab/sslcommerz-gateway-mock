import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router';
import { MethodMark } from '@/components/common/MethodMark';
import { useActiveTransaction } from '@/hooks/usePayment';
import { formatBDT } from '@/utils/format';
import { CancelPayment } from './CancelPayment';

interface MethodPageHeaderProps {
  methodId: string;
  title: string;
  backTo: string;
  backLabel?: string;
}

/** Header for the wallet, bank and card verification pages. */
export function MethodPageHeader({
  methodId,
  title,
  backTo,
  backLabel = 'Change method',
}: MethodPageHeaderProps) {
  const transaction = useActiveTransaction();

  return (
    <header>
      <div className="flex items-center justify-between p-1">
        <Link
          to={backTo}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-black/15 px-4 text-sm font-semibold transition duration-150 hover:bg-black/30 focus-visible:outline-white active:scale-95"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {backLabel}
        </Link>
        <CancelPayment />
      </div>
      <div className="px-3 pt-4 pb-5 text-center">
        <span className="inline-flex rounded-xl bg-white p-2 *:ring-0">
          <MethodMark methodId={methodId} className="size-12" />
        </span>
        <h1 className="mt-2 font-semibold">{title}</h1>
        <p className="text-4xl leading-tight font-bold tabular-nums">{formatBDT(transaction.amount)}</p>
        <p className="mt-0.5 text-sm text-white/90 tabular-nums">
          {transaction.merchantName}, invoice {transaction.orderId}
        </p>
      </div>
    </header>
  );
}
