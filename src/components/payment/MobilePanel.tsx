import { MOBILE_PROVIDERS } from '@/data/paymentMethods';
import { useCheckoutOptions } from '@/hooks/useCheckoutOptions';
import { mobilePath } from '@/utils/routes';
import { MethodTile } from './MethodTile';

export function MobilePanel() {
  const { allows } = useCheckoutOptions();

  return (
    <>
      <h2 className="mb-3 font-semibold">Choose your mobile wallet</h2>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {MOBILE_PROVIDERS.filter((provider) => allows(provider.id)).map((provider) => (
          <MethodTile
            key={provider.id}
            to={mobilePath(provider.id)}
            methodId={provider.id}
            name={provider.name}
          />
        ))}
      </div>
    </>
  );
}
