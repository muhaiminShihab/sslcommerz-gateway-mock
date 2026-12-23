import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { TransactionGate } from './components/payment/TransactionGate';
import { AppLayout } from './layouts/AppLayout';
import { BankPaymentPage } from './pages/BankPaymentPage';
import { CardVerificationPage } from './pages/CardVerificationPage';
import { GatewayPage } from './pages/GatewayPage';
import { MerchantCheckoutPage } from './pages/MerchantCheckoutPage';
import { MobilePaymentPage } from './pages/MobilePaymentPage';
import { PaymentCancelledPage } from './pages/PaymentCancelledPage';
import { PaymentFailedPage } from './pages/PaymentFailedPage';
import { PaymentSuccessPage } from './pages/PaymentSuccessPage';
import { ProcessingPage } from './pages/ProcessingPage';
import { ReturningPage } from './pages/ReturningPage';
import { ROUTES } from './utils/routes';

// These pages are not part of a payment, so a customer never downloads them.
const LandingPage = lazy(() => import('./pages/LandingPage'));
const DocsPage = lazy(() => import('./pages/DocsPage'));
const InspectorPage = lazy(() => import('./pages/InspectorPage'));

/** Choosing a method and paying: the same pages for the demo shop and for API payments. */
const PAYMENT_ROUTES = (
  <>
    <Route element={<TransactionGate allow="initiated" />}>
      <Route path={ROUTES.gateway} element={<GatewayPage />} />
      <Route path={`${ROUTES.gateway}/mobile/:providerId`} element={<MobilePaymentPage />} />
      <Route path={`${ROUTES.gateway}/bank/:bankId`} element={<BankPaymentPage />} />
      <Route path={ROUTES.verify} element={<CardVerificationPage />} />
    </Route>
    <Route element={<TransactionGate allow="processing" />}>
      <Route path={ROUTES.processing} element={<ProcessingPage />} />
    </Route>
  </>
);

/** Pages below a GatewayPageURL. A finished payment leaves for the merchant's website. */
export function GatewayRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        {PAYMENT_ROUTES}
        <Route element={<TransactionGate allow="returning" />}>
          <Route path={ROUTES.returning} element={<ReturningPage />} />
        </Route>
        <Route path="*" element={<Navigate to={ROUTES.gateway} replace />} />
      </Route>
    </Routes>
  );
}

export function App() {
  return (
    <Routes>
      <Route
        path={ROUTES.home}
        element={
          <Suspense>
            <LandingPage />
          </Suspense>
        }
      />
      <Route
        path={ROUTES.docs}
        element={
          <Suspense>
            <DocsPage />
          </Suspense>
        }
      />
      <Route
        path={ROUTES.inspector}
        element={
          <Suspense>
            <InspectorPage />
          </Suspense>
        }
      />

      <Route element={<AppLayout />}>
        <Route path={ROUTES.merchant} element={<MerchantCheckoutPage />} />
        {PAYMENT_ROUTES}
        <Route element={<TransactionGate allow="success" />}>
          <Route path={ROUTES.success} element={<PaymentSuccessPage />} />
        </Route>
        <Route element={<TransactionGate allow="failed" />}>
          <Route path={ROUTES.failed} element={<PaymentFailedPage />} />
        </Route>
        <Route element={<TransactionGate allow="cancelled" />}>
          <Route path={ROUTES.cancelled} element={<PaymentCancelledPage />} />
        </Route>

        <Route path="*" element={<Navigate to={ROUTES.home} replace />} />
      </Route>
    </Routes>
  );
}
