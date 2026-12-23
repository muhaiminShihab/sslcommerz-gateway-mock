import { ExternalLink } from 'lucide-react';
import { useState } from 'react';
import {
  CURRENCY_RATES,
  MAX_BDT,
  MAX_LENGTHS,
  MIN_BDT,
  RECOMMENDED_FIELDS,
  REQUIRED_BY_PROFILE,
  REQUIRED_FIELDS,
  REQUIRED_WHEN_SHIPPED,
} from '@/data/apiRules';
import { CARD_BRANDS } from '@/data/cardBrands';
import { createSamples, FAILED_SESSION_ANSWER, SESSION_ANSWER } from '@/data/docsExamples';
import { MOBILE_PROVIDERS } from '@/data/paymentMethods';
import { DEMO_OTPS } from '@/data/sandbox';
import { formatCardNumber } from '@/utils/card';
import { CodeBlock } from '../CodeBlock';
import { CodeTabs } from '../CodeTabs';
import { useDocs, useExampleStore } from '../DocsContext';
import { Code, Endpoint, FieldTable, Section, SectionLink, SubHeading, type FieldRow } from '../parts';
import { TryIt } from '../TryIt';

const PATH = '/gwprocess/v4/api.php';

const FIELD_NOTES: Record<string, string> = {
  total_amount: `At most two decimals, from ${MIN_BDT} to ${MAX_BDT.toLocaleString('en-US')} BDT after conversion.`,
  currency: `One of ${Object.keys(CURRENCY_RATES).join(', ')}.`,
  tran_id: 'Your order ID. Use a new one for each attempt.',
  success_url: 'The browser posts here after a successful payment.',
  fail_url: 'The browser posts here after a failed payment.',
  cancel_url: 'The browser posts here when the customer cancels.',
  cus_name: 'Customer name.',
  cus_email: 'Customer email.',
  cus_add1: 'Customer address.',
  cus_country: 'Customer country.',
  cus_phone: 'Customer phone number.',
  shipping_method: 'YES, NO or Courier.',
  product_name: 'Shown on the payment page.',
  product_category: 'For example Electronic.',
  product_profile:
    'general, physical-goods, non-physical-goods, airline-tickets, travel-vertical or telecom-vertical.',
};

const REQUIRED_ROWS: FieldRow[] = REQUIRED_FIELDS.map((name) => ({
  name,
  tag: MAX_LENGTHS[name] ? `Up to ${MAX_LENGTHS[name]} characters` : undefined,
  text: FIELD_NOTES[name],
}));

const OPTIONAL_ROWS: FieldRow[] = [
  { name: 'ipn_url', text: 'Your server route for the result. Without it no IPN is sent.' },
  {
    name: 'multi_card_name',
    text: (
      <>
        Limits the payment methods. Group names: <Code>visacard</Code>, <Code>mastercard</Code>, <Code>amexcard</Code>,{' '}
        <Code>othercard</Code>, <Code>mobilebank</Code>, <Code>internetbank</Code>. Single channels also work, such as{' '}
        <Code>bkash,nagad,brac_visa</Code>.
      </>
    ),
  },
  { name: 'emi_option', text: '1 shows the EMI tab. 0 or empty hides it.' },
  { name: 'emi_max_inst_option', text: 'Longest plan to offer, in months.' },
  { name: 'emi_selected_inst', text: 'Offer only this plan length.' },
  { name: 'value_a to value_d', text: 'Your own data, returned unchanged in the IPN and every answer.' },
];

const RESPONSE_ROWS: FieldRow[] = [
  { name: 'status', text: 'SUCCESS or FAILED. The HTTP status is 200 in both cases.' },
  { name: 'failedreason', text: 'What was wrong. Empty on success.' },
  { name: 'sessionkey', text: '32 characters. Keep it to query the payment later.' },
  { name: 'GatewayPageURL', text: 'Redirect the customer here.' },
  { name: 'desc', text: 'Every available method, with a logo and a link that opens it directly.' },
];

const createOrderId = () => `DOCS-${Date.now()}`;

function OrderForm() {
  const { info } = useDocs();
  const [orderId, setOrderId] = useState(createOrderId);
  const receiver = `${info.baseUrl}/mock/receiver`;

  return (
    <TryIt
      key={info.baseUrl + info.demoStore?.id}
      title="Try it: create a payment"
      method="POST"
      path={PATH}
      // Each payment needs its own order ID, so the next request is ready with a new one.
      onSent={() => setOrderId(createOrderId())}
      fields={[
        { name: 'store_id', value: info.demoStore?.id ?? '' },
        { name: 'store_passwd', value: info.demoStore?.password ?? '' },
        { name: 'total_amount', value: '1150.00' },
        { name: 'currency', value: 'BDT' },
        { name: 'tran_id', value: orderId },
        { name: 'success_url', value: `${receiver}/success` },
        { name: 'fail_url', value: `${receiver}/fail` },
        { name: 'cancel_url', value: `${receiver}/cancel` },
        { name: 'ipn_url', value: `${receiver}/ipn` },
        { name: 'cus_name', value: 'Test Customer', isExtra: true },
        { name: 'cus_email', value: 'customer@example.com', isExtra: true },
        { name: 'cus_add1', value: 'Dhaka', isExtra: true },
        { name: 'cus_city', value: 'Dhaka', isExtra: true },
        { name: 'cus_postcode', value: '1000', isExtra: true },
        { name: 'cus_country', value: 'Bangladesh', isExtra: true },
        { name: 'cus_phone', value: '01711111111', isExtra: true },
        { name: 'shipping_method', value: 'NO', isExtra: true },
        { name: 'num_of_item', value: '1', isExtra: true },
        { name: 'product_name', value: 'Computer' },
        { name: 'product_category', value: 'Electronic', isExtra: true },
        { name: 'product_profile', value: 'general', isExtra: true },
        { name: 'emi_option', value: '0' },
        { name: 'multi_card_name', value: '' },
        { name: 'value_a', value: '', isExtra: true },
      ]}
      renderResult={(body) =>
        typeof body.GatewayPageURL === 'string' && body.GatewayPageURL ? (
          <a
            href={body.GatewayPageURL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-ok px-6 font-semibold text-white transition hover:brightness-90"
          >
            Open the payment page
            <ExternalLink className="size-4" aria-hidden />
          </a>
        ) : null
      }
    />
  );
}

export function CreateSession() {
  const { info } = useDocs();
  const store = useExampleStore();
  return (
    <Section id="create-session" title="Create a payment session">
      <Endpoint method="POST" path={PATH} />
      <p>
        Call this from your server, not from the browser. Send form data: <Code>application/x-www-form-urlencoded</Code>{' '}
        or <Code>multipart/form-data</Code>. JSON bodies are refused.
      </p>
      <CodeTabs label="Language" samples={createSamples(info.baseUrl, store)} />

      <SubHeading>Required fields</SubHeading>
      <p>
        <Code>store_id</Code> and <Code>store_passwd</Code>, plus:
      </p>
      <FieldTable caption="Required fields" rows={REQUIRED_ROWS} />

      <SubHeading>Required in some cases</SubHeading>
      <FieldTable
        caption="Conditionally required fields"
        rows={[
          { name: 'shipping_method = YES', text: <FieldNames names={REQUIRED_WHEN_SHIPPED} /> },
          ...Object.entries(REQUIRED_BY_PROFILE).map(([profile, names]) => ({
            name: profile,
            tag: 'product_profile',
            text: <FieldNames names={names} />,
          })),
        ]}
      />
      <p>
        SSLCommerz's notes also call <FieldNames names={RECOMMENDED_FIELDS} /> mandatory, but its own examples leave
        them out. The mock accepts the request and shows a warning in the <strong>Inspector</strong>. Over-long values
        are treated the same way.
      </p>

      <SubHeading>Optional fields</SubHeading>
      <FieldTable caption="Optional fields" rows={OPTIONAL_ROWS} />

      <SubHeading>Answer</SubHeading>
      <FieldTable caption="Response fields" rows={RESPONSE_ROWS} />
      <CodeBlock title="Success (desc shortened)" code={SESSION_ANSWER(info.baseUrl)} />
      <CodeBlock title="Failure (empty fields left out)" code={FAILED_SESSION_ANSWER} />

      <OrderForm />
    </Section>
  );
}

function FieldNames({ names }: { names: string[] }) {
  return names.map((name, index) => (
    <span key={name}>
      {index > 0 && ', '}
      <Code>{name}</Code>
    </span>
  ));
}

export function PaymentPage() {
  const { info } = useDocs();
  return (
    <Section id="payment-page" title="The payment page">
      <p>
        <Code>GatewayPageURL</Code> opens the checkout. The page only accepts these test values and refuses everything
        else, so a real card cannot be used by accident.
      </p>
      <FieldTable
        caption="Test values"
        rows={[
          ...CARD_BRANDS.map((brand) => ({
            name: formatCardNumber(brand.testNumber),
            tag: brand.name,
            text: `Any future expiry date and any ${brand.cvvLength}-digit code. Or press "Fill demo card".`,
          })),
          ...MOBILE_PROVIDERS.map((provider) => ({
            name: provider.demoAccount,
            tag: provider.name,
            text: 'Demo wallet number. The OTP below comes next.',
          })),
          { name: DEMO_OTPS.join(' or '), tag: 'OTP', text: 'For cards, EMI and wallets. Banks have no login step.' },
        ]}
      />
      <SubHeading>Choosing the result</SubHeading>
      <p>
        The last step of every payment has a <strong>Demo payment result</strong> choice: success, failure or
        cancelled. <strong>Test controls</strong> at the top of the page has the same choice, and can also set the
        failure reason, slow the payment down, or mark it as risky (<Code>risk_level</Code> 1).
      </p>
      <p>
        A session is used once. Opening a finished one shows its status and a button back to your site. An unpaid
        session closes after {info.sessionTtlMinutes || 'an unlimited number of'} minutes and your IPN route receives{' '}
        <Code>UNATTEMPTED</Code>, or <Code>EXPIRED</Code> if the customer had already pressed pay. See{' '}
        <SectionLink to="ipn">IPN</SectionLink>.
      </p>
    </Section>
  );
}
