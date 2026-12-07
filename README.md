# SauceDemo E2E suite (Playwright + TypeScript)

E2E tests for https://www.saucedemo.com covering login/logout, catalogue, cart, checkout and the special user accounts.

## Prerequisites

- Node.js 18 or newer (developed on Node 22)
- Install dependencies and browsers:

```bash
npm install
npx playwright install --with-deps
```

## Run

All tests (Chromium + Firefox, parallel):

```bash
npx playwright test
```

Expected output: a `setup` test that logs in once, followed by the specs on both browsers, ending with a line like `NN passed`. A few `console.log` lines show the measured performance timing.

Single file, single test, single browser:

```bash
npx playwright test tests/cart.spec.ts
npx playwright test -g "adding items updates the badge"
npx playwright test --project=chromium
```

Set `CI=1` to enable `retries: 1` and a lower worker count.

## Reports and artifacts

```bash
npx playwright show-report      # opens the HTML report (playwright-report/)
```

Screenshots of failing tests (`screenshot: 'only-on-failure'`) and traces are written to `test-results/`.

## Configuration notes (timeouts)

| Setting | Value | Why |
|---|---|---|
| `timeout` | 30s (default, explicit) | Longest legit flow is a full checkout. |
| `expect.timeout` | 7s (default 5s) | The public host is occasionally slow; avoids flakes without hiding real failures. |
| `navigationTimeout` | 20s | `performance_glitch_user` adds ~5s per load. |
| `actionTimeout` | 10s | Fail fast on missing elements instead of waiting the whole test timeout. |

## Design decisions

Page Objects (`pages/`) expose locators and intent-level actions only; assertions stay in the specs. They are injected through a custom fixture (`fixtures/index.ts`, `test.extend`), so tests never construct them by hand. Authentication happens once in a `setup` project and the session cookie is saved with `storageState`; Chromium and Firefox both depend on it. Auth tests opt out of that state with `test.use(loggedOut)`. Isolation comes from SauceDemo itself: the cart lives in browser storage, and Playwright gives every test a fresh context, so tests share nothing and `fullyParallel: true` is safe. Trade-offs: the shared `standard_user` cookie is read-only for tests, and `error_user` is intermittent by design, so that test asserts invariants and records the outcome instead of asserting the bug. Selectors were checked manually against the live site (see below).

## Onboarding a Junior Engineer

I would start with a 30-minute walkthrough: run the suite, open the HTML report, then trace one test from spec to fixture to Page Object so they see where each responsibility lives. Their first task would be small and safe: add one test using existing Page Objects and a pull request reviewed against a short checklist (no fixed sleeps, locators only in Page Objects, assertions only in specs, descriptive test names). Documentation I would add: a CONTRIBUTING file with that checklist, a one-page map of the folders, a table of the test users and what each is for, and notes on debugging with `--ui`, `--debug` and the trace viewer. To prevent data pollution in a shared public environment like SauceDemo, tests never depend on server state: SauceDemo keeps cart and session in the browser, so each test gets a fresh context and cleans up by being discarded. I would forbid tests that rely on data from another test, keep credentials and constants in one file, never use real personal data in forms (the suite uses fake names and zip codes), and run `fullyParallel` only on tests that share no state. For apps with a real backend I would add per-test unique data (timestamped names), API cleanup in fixtures and a dedicated test tenant.

## Verification and limitations

I explored the live site manually (error messages, `data-test` ids, sort values, totals, `problem_user` images, `error_user` checkout, ~5s `performance_glitch_user` delay) and aligned the tests with what I saw. Next steps if I had more time: visual assertions for `problem_user`, a GitHub Actions workflow, and Allure reporting.

## Project layout

```
playwright.config.ts
pages/       LoginPage, InventoryPage, CartPage, CheckoutPage
fixtures/    index.ts (test.extend), test-data.ts
tests/       auth.setup.ts, auth/catalog/cart/checkout/special-users specs
llm-prompts.md
```
