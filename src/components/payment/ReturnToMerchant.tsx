import { LoaderCircle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/common/Button';
import type { CheckoutSession, MerchantReturn, PaymentSelection } from '@/types';
import { completeCheckout } from '@/utils/mockApi';
import type { SimulatedResult } from '@/utils/simulation';

interface ReturnToMerchantProps {
  session: CheckoutSession;
  /** How the payment ended. Null for a session that is already finished. */
  result: SimulatedResult | null;
  method: PaymentSelection | null;
}

/** Inside the EasyCheckout popup the merchant's page is the parent, so the result goes there. */
const FORM_TARGET = window.self === window.top ? '_self' : '_top';

/**
 * The last step of an API payment: the server sends the IPN, then the browser
 * posts the same fields to the merchant's success, fail or cancel URL.
 */
export function ReturnToMerchant({ session, result, method }: ReturnToMerchantProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [answer, setAnswer] = useState<MerchantReturn | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(1);

  useEffect(() => {
    let isCurrent = true;
    setError(null);
    completeCheckout(session.key, result, method).then(
      (value) => isCurrent && setAnswer(value),
      (reason: Error) => isCurrent && setError(reason.message),
    );
    return () => {
      isCurrent = false;
    };
  }, [session.key, result, method, attempt]);

  useEffect(() => {
    if (answer) formRef.current?.submit();
  }, [answer]);

  if (error) {
    return (
      <div role="alert" className="py-4 text-center">
        <h1 className="text-2xl font-semibold">The result was not sent</h1>
        <p className="mt-1 text-muted">{error}</p>
        <Button className="mt-5 w-full" onClick={() => setAttempt((count) => count + 1)}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="py-4 text-center">
      <LoaderCircle className="mx-auto size-10 animate-spin text-(--accent)" aria-hidden />
      <h1 className="mt-4 text-2xl font-semibold">Returning to {session.storeName}</h1>
      <p role="status" className="mt-1 text-muted">
        {answer ? 'Opening the merchant page.' : 'Sending the result to the merchant.'}
      </p>
      {answer && (
        <form ref={formRef} method="post" action={answer.redirect_url} target={FORM_TARGET}>
          {Object.entries(answer.fields).map(([name, value]) => (
            <input key={name} type="hidden" name={name} value={value} />
          ))}
          <Button type="submit" variant="soft" className="mt-5 w-full">
            Continue
          </Button>
        </form>
      )}
    </div>
  );
}
