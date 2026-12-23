import { CARD_ICONS, PROVIDER_ICONS } from '@/data/providerIcons';
import type { CardBrandId } from '@/types';

/* The provider's name is always written next to its mark, so the images have an empty alt. */

export function CardMark({ brandId, className = 'h-7 w-11' }: { brandId: CardBrandId; className?: string }) {
  return (
    <span
      className={`inline-block shrink-0 overflow-hidden rounded bg-white p-0.5 ring-1 ring-line ${className}`}
    >
      <img src={CARD_ICONS[brandId]} alt="" draggable={false} className="size-full object-contain" />
    </span>
  );
}

function isCardBrandId(id: string): id is CardBrandId {
  return id in CARD_ICONS;
}

/** Square mark for a wallet or bank; card brands keep their card shape. */
export function MethodMark({ methodId, className = 'size-11' }: { methodId: string; className?: string }) {
  if (isCardBrandId(methodId)) return <CardMark brandId={methodId} />;

  const icon = PROVIDER_ICONS[methodId];
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[16%] bg-white ring-1 ring-line ${className}`}
    >
      {icon && (
        <img
          src={icon.src}
          alt=""
          draggable={false}
          className={`object-contain ${icon.fullBleed ? 'size-full' : 'size-[80%]'}`}
        />
      )}
    </span>
  );
}
