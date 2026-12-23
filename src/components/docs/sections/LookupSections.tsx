import {
  REFUND_ANSWER,
  REFUND_STATUS_ANSWER,
  TRANSACTION_ANSWER,
  validateSamples,
} from '@/data/docsExamples';
import { CodeBlock } from '../CodeBlock';
import { CodeTabs } from '../CodeTabs';
import { useDocs, useExampleStore } from '../DocsContext';
import { Code, Endpoint, FieldTable, Section, SectionLink, SubHeading } from '../parts';
import { TryIt, type TryField } from '../TryIt';

const VALIDATION_PATH = '/validator/api/validationserverAPI.php';
const MERCHANT_PATH = '/validator/api/merchantTransIDvalidationAPI.php';

const NEEDS_PAYMENT = 'Make a test payment under "Create a payment session" first. The value is filled in for you.';

function useStoreFields(): TryField[] {
  const { info } = useDocs();
  return [
    { name: 'store_id', value: info.demoStore?.id ?? '' },
    { name: 'store_passwd', value: info.demoStore?.password ?? '' },
    { name: 'format', value: 'json' },
  ];
}

export function Validate() {
  const { info } = useDocs();
  const storeFields = useStoreFields();
  return (
    <Section id="validate" title="Validate a payment">
      <Endpoint method="GET" path={VALIDATION_PATH} />
      <p>
        Ask the gateway whether a <Code>val_id</Code> is a real payment, then compare the order ID, currency and amount
        with your own order. Do this in the IPN route and again on the success page.
      </p>
      <CodeTabs label="Language" samples={validateSamples(info.baseUrl, useExampleStore())} />
      <FieldTable
        caption="Validation statuses"
        rows={[
          { name: 'VALID', text: 'Paid, and this is the first time you ask.' },
          {
            name: 'VALIDATED',
            text: 'Paid, and you asked before. This is normal on the success page when the IPN route has already validated. Accept both.',
          },
          { name: 'INVALID_TRANSACTION', text: 'No successful payment of this store has that val_id.' },
          { name: 'FAILED', text: 'The store ID or password is wrong. APIConnect is also FAILED.' },
        ]}
      />
      <p>
        The answer has the same fields as the <SectionLink to="ipn">IPN</SectionLink>, without the signature, plus{' '}
        <Code>validated_on</Code>, <Code>APIConnect</Code> and the EMI fields <Code>emi_instalment</Code>,{' '}
        <Code>emi_amount</Code>, <Code>emi_description</Code> and <Code>emi_issuer</Code>.
      </p>
      <TryIt
        title="Try it: validate your last test payment"
        method="GET"
        path={VALIDATION_PATH}
        fields={[{ name: 'val_id' }, ...storeFields]}
        hint={NEEDS_PAYMENT}
      />
    </Section>
  );
}

export function QueryTransaction() {
  const storeFields = useStoreFields();
  return (
    <Section id="query" title="Look up a transaction">
      <Endpoint method="GET" path={MERCHANT_PATH} />
      <p>Use this when an IPN never arrived or an order looks stuck. Send one of:</p>
      <FieldTable
        caption="Query fields"
        rows={[
          {
            name: 'tran_id',
            text: (
              <>
                Finds every attempt with this order ID, newest first, in <Code>element</Code>.{' '}
                <Code>no_of_trans_found</Code> is 0 when there is none.
              </>
            ),
          },
          {
            name: 'sessionkey',
            text: (
              <>
                Finds one session. The answer is a single flat object, and <Code>status</Code> is <Code>PENDING</Code>{' '}
                until the customer pays.
              </>
            ),
          },
        ]}
      />
      <CodeBlock title="Answer for tran_id" code={TRANSACTION_ANSWER} />
      <p>
        <Code>APIConnect</Code> is <Code>DONE</Code>, <Code>FAILED</Code> for wrong credentials, or{' '}
        <Code>INVALID_REQUEST</Code> when no lookup field was sent.
      </p>
      <TryIt
        title="Try it: find by tran_id"
        method="GET"
        path={MERCHANT_PATH}
        fields={[{ name: 'tran_id' }, ...storeFields]}
        hint={NEEDS_PAYMENT}
      />
      <TryIt
        title="Try it: find by sessionkey"
        method="GET"
        path={MERCHANT_PATH}
        fields={[{ name: 'sessionkey' }, ...storeFields]}
        hint={NEEDS_PAYMENT}
      />
    </Section>
  );
}

export function Refunds() {
  const { info } = useDocs();
  const storeFields = useStoreFields();
  return (
    <Section id="refund" title="Refund a payment">
      <Endpoint method="GET" path={MERCHANT_PATH} />
      <FieldTable
        caption="Refund fields"
        rows={[
          { name: 'bank_tran_id', tag: 'Required', text: 'From the IPN or the validation answer.' },
          { name: 'refund_amount', tag: 'Required', text: 'In BDT. Part refunds work until the full amount is used.' },
          { name: 'refund_remarks', tag: 'Optional', text: 'The reason for the refund.' },
          {
            name: 'refund_trans_id',
            tag: 'Optional',
            text: 'Your ID for this refund. Sending the same one again does not refund twice.',
          },
          { name: 'refe_id', tag: 'Optional', text: 'Accepted and ignored.' },
        ]}
      />
      <CodeBlock title="Answer" code={REFUND_ANSWER} />
      <FieldTable
        caption="Refund statuses"
        rows={[
          { name: 'success', text: 'The refund was started. Keep refund_ref_id.' },
          { name: 'processing', text: 'This refund_trans_id was already used. You get the first refund_ref_id again.' },
          { name: 'failed', text: 'Not started. errorReason says why.' },
        ]}
      />
      <TryIt
        title="Try it: refund your last test payment"
        method="GET"
        path={MERCHANT_PATH}
        fields={[
          { name: 'bank_tran_id' },
          { name: 'refund_amount', value: '100.00' },
          { name: 'refund_remarks', value: 'Out of stock' },
          ...storeFields,
        ]}
        hint={NEEDS_PAYMENT}
      />

      <SubHeading>Refund status</SubHeading>
      <p>
        Call the same address with <Code>refund_ref_id</Code>. The status is <Code>processing</Code> for the first{' '}
        {info.refundSettleSeconds} seconds, then <Code>refunded</Code>.
      </p>
      <CodeBlock title="Answer" code={REFUND_STATUS_ANSWER} />
      <TryIt
        title="Try it: check your last refund"
        method="GET"
        path={MERCHANT_PATH}
        fields={[{ name: 'refund_ref_id' }, ...storeFields]}
        hint="Refund a test payment first. The value is filled in for you."
      />
    </Section>
  );
}
