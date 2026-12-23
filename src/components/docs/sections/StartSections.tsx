import { CodeTabs } from '../CodeTabs';
import { useDocs } from '../DocsContext';
import { Code, FieldTable, Note, Section, SectionLink } from '../parts';
import { CodeBlock } from '../CodeBlock';
import { connectSamples } from '@/data/docsExamples';

export function QuickStart() {
  const { info } = useDocs();
  return (
    <Section id="quick-start" title="Quick start">
      <p>
        This server answers like the SSLCommerz sandbox: the same paths, form fields, JSON answers, IPN
        and return requests. Change the address your code calls and the rest of your integration stays
        as it is. No money moves and nothing is sent to SSLCommerz.
      </p>
      <FieldTable
        caption="Addresses to change"
        rows={[
          { name: 'https://sandbox.sslcommerz.com', tag: 'Replace this', text: 'The address in your code today.' },
          { name: info.baseUrl, tag: 'With this', text: 'The address of this mock. Keep every path after it the same.' },
        ]}
      />
      <h3 className="pt-2 text-lg font-semibold">What happens in a payment</h3>
      <ol className="list-decimal space-y-1.5 pl-5 marker:font-semibold marker:text-brand">
        <li>
          Your server posts the order to <SectionLink to="create-session">api.php</SectionLink> and gets a{' '}
          <Code>GatewayPageURL</Code>.
        </li>
        <li>You redirect the customer there. They pay with a test card, wallet or bank.</li>
        <li>
          The mock posts the result to your <SectionLink to="ipn">ipn_url</SectionLink>, server to server.
        </li>
        <li>
          The customer's browser posts the same fields to your{' '}
          <SectionLink to="return-urls">success, fail or cancel URL</SectionLink>.
        </li>
        <li>
          Your server confirms the payment with the <SectionLink to="validate">validation API</SectionLink> and
          delivers the order.
        </li>
      </ol>
    </Section>
  );
}

export function Connect() {
  const { info } = useDocs();
  return (
    <Section id="connect" title="Connect your code">
      <p>
        SSLCommerz's own libraries have the sandbox address written into them. These are the smallest changes
        that make it a setting, so you can switch back by removing one environment variable.
      </p>
      <CodeTabs label="Library" samples={connectSamples(info.baseUrl)} />
      <p>
        <strong className="font-semibold">WooCommerce:</strong> the official plugin has the address in{' '}
        <Code>lib/sslcommerz-class.php</Code> and <Code>lib/sslcommerz_ipn.php</Code>. Replace{' '}
        <Code>https://sandbox.sslcommerz.com</Code> in both on your test site. A plugin update undoes the change.
      </p>
      <Note>
        Never point a live site at this mock. Anyone who opens its payment page can mark an order as paid.
      </Note>
    </Section>
  );
}

export function Credentials() {
  const { info } = useDocs();
  const { demoStore } = info;
  return (
    <Section id="credentials" title="Store credentials">
      {demoStore ? (
        <>
          <p>
            Keep the sandbox store ID and password you already use. Any pair works, and the password you send when
            creating a session is the one used to sign its result.
          </p>
          <FieldTable
            caption="Demo store"
            rows={[
              { name: demoStore.id, tag: 'store_id', text: 'A demo store for trying the examples on this page.' },
              {
                name: demoStore.password,
                tag: 'store_passwd',
                text: 'Always checked. Send a wrong password with this store to test a credential error.',
              },
            ]}
          />
        </>
      ) : (
        <p>
          This server accepts only the stores its owner listed in the <Code>STORES</Code> setting. Use the store ID
          and password you were given.
        </p>
      )}
      <Note>Do not send live SSLCommerz credentials here. The sandbox pair is all the mock needs.</Note>
    </Section>
  );
}

export function RunAndHost() {
  const { info } = useDocs();
  return (
    <Section id="hosting" title="Run it or host it">
      <p>It is one Node.js process with no database. It needs Node.js 22.22 or newer.</p>
      <CodeBlock
        title="Terminal"
        code={`npm install
npm run build
npm start          # http://localhost:4000

npm run dev        # for working on the mock itself, http://localhost:5173`}
      />
      <p>
        To use it from a website on the internet, run the same commands on any host that keeps a Node.js process
        running, such as a VPS, Render or Railway, and set <Code>PUBLIC_URL</Code>. A serverless host does not fit:
        payments are kept in memory and in one file on disk. Vercel can show these pages, but not the API: it also
        refuses every address that ends in <Code>.php</Code>.
      </p>
      <FieldTable
        caption="Environment settings"
        rows={[
          { name: 'PORT', tag: 'Default 4000', text: 'Port to listen on.' },
          {
            name: 'PUBLIC_URL',
            tag: 'Default: the address of each request',
            text: (
              <>
                The address customers use, such as <Code>https://pay.example.com</Code>. It may have a path, such as{' '}
                <Code>https://example.com/sslcommerz</Code>.
              </>
            ),
          },
          {
            name: 'STORES',
            tag: 'Default: any store',
            text: (
              <>
                Accept only these stores: <Code>shop1:password1,shop2:password2</Code>. Set it on a public server.
              </>
            ),
          },
          {
            name: 'SESSION_TTL_MINUTES',
            tag: 'Default 30',
            text: 'How long an unpaid session stays open. 0 keeps it open.',
          },
          { name: 'IPN_TIMEOUT_SECONDS', tag: 'Default 10', text: 'How long to wait for your IPN route.' },
          { name: 'REFUND_SETTLE_SECONDS', tag: 'Default 30', text: 'How long a refund stays in processing.' },
          {
            name: 'DATA_FILE',
            tag: 'Default .data/sessions.json',
            text: 'Where the last 300 sessions are kept. Store passwords are saved only as hashes.',
          },
          {
            name: 'ALLOW_PRIVATE_CALLBACKS',
            tag: 'Default: only on a local address',
            text: 'Set to 1 to let a public server send IPNs to private network addresses.',
          },
        ]}
      />
      <p>
        <strong className="font-semibold">Your site runs in Docker or Laravel Sail?</strong> The container reaches
        your computer as <Code>host.docker.internal</Code>, but your browser does not. Set{' '}
        <Code>SSLCZ_BASE_URL=http://host.docker.internal:4000</Code> in your app and{' '}
        <Code>PUBLIC_URL=http://localhost:4000</Code> on the mock.
      </p>
      <p>
        <strong className="font-semibold">IPN and localhost:</strong> a mock on your computer can reach a site on
        your computer. A mock on the internet cannot, the same as the real sandbox.
        {info.isLocal ? ' This server is running on a local address.' : ' This server is running on a public address.'}
      </p>
    </Section>
  );
}
