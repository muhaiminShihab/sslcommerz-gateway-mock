import { DetailList } from '@/components/common/DetailList';
import type { Customer } from '@/types';

export function CustomerCard({ customer }: { customer: Customer }) {
  return (
    <section className="rounded-xl bg-white p-5 sm:p-6" aria-labelledby="customer-heading">
      <h2 id="customer-heading" className="mb-2 text-lg font-semibold">
        Customer information
      </h2>
      <DetailList
        items={[
          { label: 'Name', value: customer.name },
          { label: 'Email', value: customer.email },
          { label: 'Phone', value: customer.phone },
          { label: 'Address', value: customer.address },
        ]}
      />
    </section>
  );
}
