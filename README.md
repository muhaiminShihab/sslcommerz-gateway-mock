# SSLCommerz Payment Gateway Mock

A stand-in for the SSLCommerz v4 sandbox: the API, the payment page, the IPN and the return to your site. Change the base URL in your integration and test against this when the sandbox is down.

```
https://sandbox.sslcommerz.com/gwprocess/v4/api.php
http://localhost:4000/gwprocess/v4/api.php
```

**This is a demo.** It is not affiliated with SSLCommerz, sends nothing to SSLCommerz and never moves money. Do not enter real card, wallet or bank details, and do not send live store credentials. The forms only accept the demo values listed below.

## Run it

Requires Node.js 22.22 or newer.

```bash
npm install
npm run build
npm start
```

| Address | What it is |
| --- | --- |
| http://localhost:4000 | Base URL for your integration, and a page that explains the mock |
| http://localhost:4000/shop | Demo shop, for paying without writing any code |
| http://localhost:4000/docs | API documentation with request forms that call this server |
| http://localhost:4000/inspector | Every request, IPN delivery and API call of a store |

| Command | What it does |
| --- | --- |
| `npm start` | Serves the API and the built pages on port 4000 |
| `npm run dev` | The same on port 5173, with live reload, for working on the mock |
| `npm run build` | Type-checks and builds the pages to `dist/` |
| `npm test` | Runs the API contract tests |
| `npm run typecheck` | Runs TypeScript only |

## API

| Path | Use |
| --- | --- |
| `POST /gwprocess/v4/api.php` | Create a payment session |
| `GET /validator/api/validationserverAPI.php` | Validate a `val_id` |
| `GET /validator/api/merchantTransIDvalidationAPI.php` | Find a transaction, refund it, check a refund |
| `/embed.min.js` | EasyCheckout popup |

The two validator paths also accept `POST`, because the official Node.js library sends it.

Any store ID and password work. The demo store is `testbox` / `qwerty`, and its password is always checked, so credential errors can be tested too. `/docs` has the fields, answers and code for Laravel, PHP, Node.js, Python and cURL, including how to set the base URL in SSLCommerz's own libraries.

For automated tests, `POST /mock/session/<sessionkey>/complete` with `outcome=success`, `failed` or `cancelled` finishes a payment without a browser. A Postman collection is served at `/sslcommerz-mock.postman_collection.json`.

### Host it

Run the three commands above on any host that keeps a Node.js process running, and set at least these two:

| Setting | Meaning |
| --- | --- |
| `PUBLIC_URL` | Address customers use, for example `https://pay.example.com` or `https://example.com/sslcommerz` |
| `STORES` | The only stores to accept, for example `shop1:password1,shop2:password2` |

A serverless host does not fit, because sessions live in memory and in one file (`.data/sessions.json`). On Vercel, `vercel.json` makes the pages and the demo shop work, but not the API: Vercel also answers every address that ends in `.php` with 403. The other settings are listed under "Run it or host it" in `/docs`.

Never connect a live site to this mock. Anyone who opens its payment page can mark an order as paid.

## Payment flow

An API payment opens at its `GatewayPageURL`, goes through steps 2 to 4, and then posts the result to your site. The demo shop runs all five steps in the browser without the API.

1. **Merchant checkout** (`/shop`). Shows the order, customer and total. **Pay Now** creates a transaction with a unique ID and opens the gateway.
2. **Gateway** (`/gateway`). The customer picks Cards, Mobile Banking, Net Banking or EMI. The chosen tab is kept in the URL.
3. **Method step**
   - Mobile wallet: demo number, then OTP, then slide to pay.
   - Card: card form, then a 3-D Secure style OTP step.
   - Bank: choose a demo account, then slide to authorise. No bank login is shown.
   - EMI: choose the issuing bank and plan, then the card steps.
4. **Processing** (`/gateway/processing`). Lists three checks and waits for the delay set in Test controls. The checks are timed to that delay; they do not contact anything.
5. **Result**, demo shop only (`/payment/success`, `/payment/failed` or `/payment/cancelled`). From here the customer can retry or return to the merchant.

The last step before paying has a **Demo payment result** choice: success, failure or cancelled. It sits above the slider for wallets and banks, and above the OTP for cards and EMI (on the card form when the OTP step is off). It is the same setting as in Test controls.

OTP boxes check the code as soon as the last digit is entered. Sliders also work with Enter or Space, and each has a **Confirm without sliding** button.

A retry keeps the order ID and creates a new transaction ID. Pages follow the transaction status, so opening a URL out of order, or pressing Back after paying, leads to the page that matches the current state.

## Demo values

| Field | Value |
| --- | --- |
| Visa | `4111 1111 1111 1111` |
| Mastercard | `5111 1111 1111 1111` |
| American Express | `3711 111111 11111` |
| UnionPay | `6200 0000 0000 0005` |
| Expiry / CVV | Any future date / any 3 digits (4 for Amex) |
| OTP | `123456` or `111111` |
| bKash / Nagad / Rocket / Upay | `01700000001` / `01700000002` / `01700000003` / `01700000004` |

Every form has a button that fills these in.

## Test controls

Open **Test controls** in the top bar to:

- set the next result: success, failure or cancelled (also on the last payment step)
- choose the failure reason
- change the processing delay
- turn the card OTP step on or off
- jump to any payment method
- in an API payment: mark a successful payment as risky (`risk_level` 1)
- in the demo shop: switch the sample order (the larger orders unlock the 18 and 24 month EMI plans), reset the transaction, start a new payment and see recent attempts

## Supported payment methods

| Category | Methods |
| --- | --- |
| Mobile Banking | bKash, Nagad, Rocket, Upay |
| Cards | Visa, Mastercard, American Express, UnionPay |
| Net Banking | City Bank, BRAC Bank, Dutch-Bangla Bank, Eastern Bank, Islami Bank, Bank Asia, Mutual Trust Bank, AB Bank, Prime Bank, Southeast Bank |
| EMI | 3, 6, 9, 12, 18 and 24 months through City Bank, BRAC Bank, Eastern Bank, Dutch-Bangla Bank and Mutual Trust Bank |

## Design

The interface is built from [Motion Brew](https://motion-brew.com) components (MIT License, Copyright (c) 2026 Md Eftakher), copied into `src/components/motion-brew/` and adapted. Cards are flat, with no shadows, and the gateway keeps the SSLCommerz-style blue. Wallet and bank pages use that provider's colour.

| File | Based on | Used for |
| --- | --- | --- |
| `liquid-tabs.tsx` | LiquidTabs | Payment method tabs |
| `soft-field.tsx`, `pay-button.tsx` | PaymentForm | Card form, wallet number, bank search |
| `otp-code.tsx` | OtpCode | Wallet OTP and card verification |
| `slide-commit.tsx` | SlideCommit | Wallet and bank confirmation |
| `verify-flow.tsx`, `result-seal.tsx` | VerifyFlow | Processing checks, wallet steps, result seal |
| `rolling-stepper.tsx` | RollingStepper | Order quantity |
| `blur-accordion.tsx` | BlurAccordion | FAQ |

Each file keeps its license header and says what was changed. The main change is in the card form: browser card autofill is off, and only the demo cards are accepted. The animated icons come from [lucide-animated](https://lucide-animated.com) (MIT License).

Animations use `motion` and `gsap`. They are reduced when the system asks for less motion.

## Provider icons

The wallet, card and bank icons in `src/assets/providers/` are official artwork. Where the source was a full logo, only the symbol was kept; shapes and colours were not changed. `src/data/providerIcons.ts` maps each method ID to its file.

| Icons | Source |
| --- | --- |
| bKash, Rocket, Upay | The provider's app icon on the App Store |
| Nagad | nagad.com.bd |
| American Express | americanexpress.com |
| BRAC Bank, Mutual Trust Bank | bracbank.com, mutualtrustbank.com |
| Visa, Mastercard, UnionPay, Dutch-Bangla Bank, AB Bank, Bank Asia, Southeast Bank | Vector logo on Wikimedia Commons |
| City Bank, Eastern Bank, Islami Bank, Prime Bank | Vector logo on English Wikipedia |

These logos are trademarks of their owners. Using them here does not imply any partnership or approval. Check each owner's brand rules before using them outside this demo.

## Assumptions

The SSLCommerz developer documentation returned HTTP 403 when this was built, and no live sandbox session was available to compare against. The API follows SSLCommerz's own libraries on GitHub and payloads recorded in open-source ones. "How close this is to the real sandbox" in `/docs` lists what comes from those sources and what was chosen here. As a result:

- **Run a final test on the real sandbox** before you go live.
- **Error wording** in `failedreason` is ours, except the store credential message. Do not match on the text.
- **Currency rates, card issuer names and time limits** are fixed values chosen for this mock.

- **Layout is an approximation.** The centred card, merchant logo, Support/FAQ row, method tabs and blue colour follow general knowledge of the SSLCommerz checkout. They were not checked against the live page.
- **Test cards and OTPs** for Visa, Mastercard and Amex come from search results quoting the SSLCommerz v4 documentation. The UnionPay number is a common gateway test number, not one from SSLCommerz.
- **Amex CVV** is 4 digits here, as on real cards. The SSLCommerz test value is reported as 3 digits.
- **Wallets and card brands:** the SSLCommerz website shows bKash, Nagad, Rocket, Upay, Visa, Mastercard and UnionPay. Amex appears in its test card list.
- **Banks:** the bank list is plausible but was not confirmed against the current SSLCommerz gateway list.
- **EMI** banks, rates, plans and minimum amounts are invented. SSLCommerz offers EMI inside its card flow; here it is a separate tab.
- **Wallet and bank pages** are generic. They do not copy the real bKash, Nagad or bank pages, and the wallet PIN step is left out on purpose.
- **Provider icons** are the providers' own artwork (see [Provider icons](#provider-icons)). The SSLCOMMERZ wordmark in the header is plain text, not the official logo.
- **ID formats** in the demo shop (`MOCK-…`, `BANK…`, `ORD-…`) are invented. API payments use the same formats as SSLCommerz.

## Limitations

- Not included: saved cards, direct card payments, the invoice API, discount campaigns, `format=xml` and the merchant panel. `allowed_bin` and `cart` are accepted but have no effect.
- Only the last 300 sessions are kept.
- The demo shop keeps its state in memory. A page refresh starts over with a new order.
- The interface is in English only.
- The tests cover the API, not the pages.

## Landing page

`/` explains the mock to people who have not seen it. Its text and the payment walkthrough are in `src/data/landing.ts`.

Set `REPO_URL` in `src/data/project.ts` once the repository is public. The page then shows GitHub links and starts its commands with `git clone`.

## Project structure

```
server/         The API: sessions, results and signatures, IPN, storage, production server
test/           API contract tests
public/         Popup script, demo store logo, Postman collection
src/
  components/
    landing/      Sections of the landing page
    docs/         Documentation sections, code tabs and request forms
    inspector/    Session details for the Inspector
    common/       Button, Modal, method marks and other shared parts
    motion-brew/  Adapted Motion Brew components
    checkout/     Merchant checkout sections
    payment/      Gateway header, method panels, card form, OTP step and slider
    results/      Result card used by all three outcomes
    sandbox/      Top bar and Test controls
  pages/        One file per route
  layouts/      App frame, gateway card and developer pages
  context/      Payment state (reducer) and sandbox settings
  hooks/        Access to state, card checkout, page title
  data/         Merchants, orders, methods, banks, EMI plans, failure reasons, API rules, docs examples
  types/        Shared types
  utils/        Simulation, calls to the mock API, routes, IDs, card validation, EMI maths, formatting
```

How a payment ends is decided in one place: `simulatePayment` in `src/utils/simulation.ts`.

The payment methods and the field rules of `api.php` live in `src/data/`, and the server, the pages and the docs all read them from there.

Card details stay inside the card form. Only the brand and last four digits of the test card reach the rest of the app, and the server is told only which method was used.

## License

[MIT](LICENSE), Copyright (c) 2026 Md Muhaiminul Islam Shihab.

- The components in `src/components/motion-brew/` keep their own MIT notices (see [Design](#design)).
- The license does not cover the wallet, card and bank logos in `src/assets/providers/`. They are trademarks of their owners (see [Provider icons](#provider-icons)).
- Packages installed from npm keep their own licenses.
