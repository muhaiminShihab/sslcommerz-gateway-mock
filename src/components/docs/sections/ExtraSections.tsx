import { Link } from 'react-router';
import { FAILURE_REASONS } from '@/data/failureReasons';
import { HEADLESS_ANSWER, headlessSample, POPUP_ANSWER, popupSample } from '@/data/docsExamples';
import { appUrl } from '@/utils/appBase';
import { ROUTES } from '@/utils/routes';
import { CodeBlock } from '../CodeBlock';
import { useDocs } from '../DocsContext';
import { Code, FieldTable, Section, SubHeading } from '../parts';

export function Popup() {
  const { info } = useDocs();
  return (
    <Section id="popup" title="EasyCheckout popup">
      <p>
        If your page opens SSLCommerz in a popup, load the script from here instead of{' '}
        <Code>sandbox.sslcommerz.com</Code>. The button stays the same.
      </p>
      <CodeBlock title="Your page" code={popupSample(info.baseUrl)} />
      <p>
        A click posts <Code>token</Code>, <Code>order</Code> and <Code>cart_json</Code> to your endpoint. It must create
        a session and answer with:
      </p>
      <CodeBlock title="Answer of your endpoint" code={POPUP_ANSWER} />
      <p>After payment the whole page, not only the popup, goes to your return URL.</p>
    </Section>
  );
}

export function Headless() {
  const { info } = useDocs();
  return (
    <Section id="automated-tests" title="Automated tests">
      <p>
        This route exists only in the mock. It finishes a session without a browser, so a test suite can cover the full
        payment, including the IPN.
      </p>
      <CodeBlock title="Terminal" code={headlessSample(info.baseUrl)} />
      <FieldTable
        caption="Fields"
        rows={[
          { name: 'outcome', text: 'success, failed or cancelled.' },
          { name: 'method', text: 'A method such as visa, mastercard, bkash, nagad, rocket, city or brac.' },
          {
            name: 'reason',
            text: (
              <>
                For a failure: your own text, or one of{' '}
                {FAILURE_REASONS.map((reason, index) => (
                  <span key={reason.id}>
                    {index > 0 && ', '}
                    <Code>{reason.id}</Code>
                  </span>
                ))}
                .
              </>
            ),
          },
          { name: 'risk', text: '1 marks a successful payment as risky.' },
          { name: 'emi_months, emi_bank', text: 'Reports an EMI plan, for example 6 and City Bank.' },
        ]}
      />
      <CodeBlock title="Answer" code={HEADLESS_ANSWER} />
      <p>
        Post <Code>fields</Code> to <Code>redirect_url</Code> to play the customer's return.{' '}
        <Code>POST /mock/session/YOUR_SESSIONKEY/expire</Code> ends a session as a timeout.
      </p>
      <SubHeading>Postman</SubHeading>
      <p>
        <a
          href={appUrl('/sslcommerz-mock.postman_collection.json')}
          download
          className="font-semibold text-brand underline underline-offset-4"
        >
          Download the Postman collection
        </a>
        . It runs every API on this page in order. Change its <Code>base_url</Code> variable to send the same requests
        to another server.
      </p>
      <SubHeading>Inspector</SubHeading>
      <p>
        The{' '}
        <Link to={ROUTES.inspector} className="font-semibold text-brand underline underline-offset-4">
          Inspector
        </Link>{' '}
        lists the payments of a store with the fields you sent, the result, each IPN with your server's answer, and
        every API call.
      </p>
    </Section>
  );
}

const SOURCE_LINK = 'font-semibold text-brand underline underline-offset-4';

export function Differences() {
  return (
    <Section id="differences" title="How close this is to the real sandbox">
      <p>
        SSLCommerz's documentation site refused our requests, so this mock was built from SSLCommerz's own libraries on
        GitHub and from payloads recorded in open-source ones. It has not been compared side by side with the live
        sandbox. Run your final test there before you go live.
      </p>

      <SubHeading>Taken from those sources</SubHeading>
      <FieldTable
        caption="Confirmed behaviour"
        rows={[
          {
            name: 'Paths and request fields',
            text: (
              <>
                Official{' '}
                <a className={SOURCE_LINK} href="https://github.com/sslcommerz/SSLCommerz-NodeJS">
                  Node.js
                </a>
                ,{' '}
                <a className={SOURCE_LINK} href="https://github.com/sslcommerz/SSLCommerz-PHP">
                  PHP
                </a>
                ,{' '}
                <a className={SOURCE_LINK} href="https://github.com/sslcommerz/SSLCommerz-Laravel">
                  Laravel
                </a>{' '}
                and{' '}
                <a className={SOURCE_LINK} href="https://github.com/sslcommerz/SSLCommerz-Python">
                  Python
                </a>{' '}
                libraries.
              </>
            ),
          },
          {
            name: 'verify_sign, verify_sign_sha2',
            text: 'Reproduces both signatures of the signed sample in the official Python library.',
          },
          {
            name: 'Fields of each status',
            text: (
              <>
                VALID, FAILED, CANCELLED and UNATTEMPTED payloads recorded in{' '}
                <a className={SOURCE_LINK} href="https://github.com/monim67/sslcommerz-sdk">
                  sslcommerz-sdk
                </a>
                .
              </>
            ),
          },
          { name: 'IDs, dates and the 2.5% fee', text: 'The same shapes as in the official sample.' },
        ]}
      />

      <SubHeading>Chosen for this mock</SubHeading>
      <FieldTable
        caption="Mock choices"
        rows={[
          {
            name: 'failedreason wording',
            text: 'Only the store credential message is known. The other messages are ours. Do not match on their text.',
          },
          {
            name: 'Which fields are refused',
            text: 'The real API may be stricter or looser about single customer and product fields.',
          },
          { name: 'Currency rates', text: 'Fixed, for example 1 USD = 120 BDT, so tests repeat exactly.' },
          { name: 'Card issuer values', text: 'Plausible examples. Do not build logic on exact bank names.' },
          { name: 'Time limits', text: 'When a session expires and when a refund settles. Both are settings.' },
          {
            name: 'EXPIRED fields, unknown IDs, emi_amount',
            text: 'EXPIRED uses the UNATTEMPTED fields, unknown session keys answer INVALID_TRANSACTION, and emi_amount is the monthly amount.',
          },
        ]}
      />

      <SubHeading>Not included</SubHeading>
      <p>
        Saved cards and tokens, direct card payments (<Code>is_direct_pay_enable</Code> is always 0), the invoice API,
        discount campaigns, <Code>format=xml</Code> and the merchant panel. <Code>allowed_bin</Code> and{' '}
        <Code>cart</Code> are accepted but have no effect.
      </p>
    </Section>
  );
}
