import { Link } from 'react-router';
import { MethodMark } from '@/components/common/MethodMark';

/** A wallet or bank in the method grid. */
export function MethodTile({ to, methodId, name }: { to: string; methodId: string; name: string }) {
  return (
    <Link
      to={to}
      className="group flex min-h-28 flex-col items-center justify-center gap-2.5 rounded-lg bg-soft px-2 py-3 text-center text-sm leading-tight font-semibold transition duration-150 hover:bg-soft-deep active:scale-[0.97]"
    >
      <MethodMark
        methodId={methodId}
        className="size-12 transition-transform duration-200 group-hover:scale-110"
      />
      {name}
    </Link>
  );
}
