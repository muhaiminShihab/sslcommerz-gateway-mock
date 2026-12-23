import { SIGNATURE_SAMPLES, VALID_RESULT } from '@/data/docsExamples';
import { CodeBlock } from '../CodeBlock';
import { CodeTabs } from '../CodeTabs';
import { useDocs } from '../DocsContext';
import { Code, FieldTable, Note, Section, SectionLink, SubHeading } from '../parts';

export function Ipn() {
  const { info } = useDocs();
  return (
    <Section id="ipn" title="IPN: the server-to-server result">
      <p>
        As soon as a payment ends, the mock posts the result to your <Code>ipn_url</Code> as form data. It waits up to{' '}
        {info.ipnTimeoutSeconds} seconds for your answer and only then sends the customer back, so the order can be
        updated before the customer arrives.
      </p>
      <CodeBlock title="Fields posted for a successful payment" code={VALID_RESULT} />
      <SubHeading>Status</SubHeading>
      <FieldTable
        caption="Result statuses"
        rows={[
          {
            name: 'VALID',
            text: (
              <>
                Paid. Confirm it with the <SectionLink to="validate">validation API</SectionLink> before you deliver.
              </>
            ),
          },
          {
            name: 'FAILED',
            text: (
              <>
                Declined. <Code>error</Code> says why. There is no <Code>val_id</Code> and the card fields are empty.
              </>
            ),
          },
          {
            name: 'CANCELLED',
            text: (
              <>
                The customer pressed cancel. <Code>error</Code> is "Cancelled by User" and there are no card fields.
              </>
            ),
          },
          { name: 'UNATTEMPTED', text: 'The session ran out before the customer tried to pay. IPN only.' },
          { name: 'EXPIRED', text: 'The session ran out after the customer pressed pay. IPN only.' },
        ]}
      />
      <SubHeading>Amounts</SubHeading>
      <FieldTable
        caption="Amount fields"
        rows={[
          { name: 'amount', text: 'Always in BDT.' },
          { name: 'currency_amount', text: 'The amount in the currency you asked for, named in currency_type.' },
          { name: 'store_amount', text: 'What you would receive after a 2.5% gateway fee.' },
        ]}
      />
      <Note>
        The IPN carries no cookies and no CSRF token. In Laravel, exclude the IPN and return routes from CSRF checks.
        If an IPN does not arrive, open the Inspector: it shows the answer or error your server gave.
      </Note>
    </Section>
  );
}

export function ReturnUrls() {
  return (
    <Section id="return-urls" title="Success, fail and cancel URLs">
      <p>
        The customer's browser sends the same fields as the IPN to one of your three URLs, as a form <Code>POST</Code>.
        A route that only accepts <Code>GET</Code> answers with 404 or 405.
      </p>
      <p>
        Because the request comes from another site, browsers leave out cookies marked <Code>SameSite=Lax</Code>, which
        is the usual default for sessions. The customer can look logged out on this one request. Find the order by{' '}
        <Code>tran_id</Code> instead of the session, then redirect to a normal page.
      </p>
    </Section>
  );
}

export function Signature() {
  return (
    <Section id="signature" title="Check the signature">
      <p>
        <Code>verify_sign</Code> proves that the fields came from the gateway. To check it, take the fields named in{' '}
        <Code>verify_key</Code>, add <Code>store_passwd</Code> with the MD5 of your store password, sort by name, join
        as <Code>name=value</Code> with <Code>&amp;</Code> and take the MD5 of the result.
      </p>
      <CodeTabs label="Language" samples={SIGNATURE_SAMPLES} />
      <p>
        <Code>verify_sign_sha2</Code> is the same with SHA-256 in both places. Use the values exactly as posted: turning
        empty strings into null or trimming spaces breaks the check.
      </p>
    </Section>
  );
}
