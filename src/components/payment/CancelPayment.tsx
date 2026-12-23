import { X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { usePayment } from '@/hooks/usePayment';

/** Cancel button for the coloured header band, with a confirmation step. */
export function CancelPayment() {
  const { cancelPayment, order } = usePayment();
  const [isAsking, setAsking] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setAsking(true)}
        className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg bg-black/15 px-4 text-sm font-semibold text-white transition duration-150 hover:bg-black/30 focus-visible:outline-white active:scale-95"
      >
        <X className="size-4" aria-hidden />
        <span className="max-[359px]:sr-only">Cancel</span>
      </button>
      {isAsking && (
        <Modal title="Cancel this payment?" onClose={() => setAsking(false)}>
          <p className="text-muted">
            You will leave the gateway without paying. Your order at {order.merchant.name} stays open.
          </p>
          <div className="mt-6 grid gap-2 sm:grid-cols-2">
            <Button variant="soft" onClick={cancelPayment}>
              Cancel payment
            </Button>
            <Button onClick={() => setAsking(false)}>Keep paying</Button>
          </div>
        </Modal>
      )}
    </>
  );
}
