import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { App } from './App';
import { PaymentProvider } from './context/PaymentContext';
import { SandboxProvider } from './context/SandboxContext';
import './index.css';
import { HostedCheckout } from './pages/HostedCheckout';
import { APP_BASE, findCheckout } from './utils/appBase';

// A GatewayPageURL opens a merchant's payment. Every other address is a page of the mock itself.
const checkout = findCheckout(window.location.pathname);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={checkout?.basename ?? (APP_BASE || '/')}>
      <SandboxProvider>
        {checkout ? (
          <HostedCheckout sessionKey={checkout.sessionKey} />
        ) : (
          <PaymentProvider>
            <App />
          </PaymentProvider>
        )}
      </SandboxProvider>
    </BrowserRouter>
  </StrictMode>,
);
