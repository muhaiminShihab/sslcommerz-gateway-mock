import { useRef } from 'react';
import { Button } from '@/components/common/Button';
import { SlideCommit } from '@/components/motion-brew/slide-commit';
import { PageOutcomePicker } from '@/components/sandbox/OutcomePicker';

interface SlideToPayProps {
  label: string;
  onConfirm: () => void;
}

/** Choose the demo result, then slide to confirm. A plain button serves anyone who cannot drag. */
export function SlideToPay({ label, onConfirm }: SlideToPayProps) {
  const isConfirmed = useRef(false);

  function confirmOnce() {
    if (isConfirmed.current) return;
    isConfirmed.current = true;
    onConfirm();
  }

  return (
    <div className="text-center">
      <PageOutcomePicker className="mb-4" />
      <SlideCommit
        className="w-full"
        label={label}
        pendingLabel="Authorising"
        doneLabel="Authorised"
        resetAfter={0}
        onDone={confirmOnce}
      />
      <Button variant="quiet" className="mt-1" onClick={confirmOnce}>
        Confirm without sliding
      </Button>
    </div>
  );
}
