#  E2E suite using Playwright + TypeScript

Automated end-to-end test suite for SauceDemo covering authentication, product catalogue, cart operations, checkout flows, and edge-case user behaviors.

# Prerequisites

Node.js: v18 or newer (developed and verified on Node v22)

# Setup:
```
npm install
npx playwright install --with-deps
```

# Running Tests

Run the full suite (Chromium & Firefox in parallel)
```
npx playwright test
```

# Expected output:
 Running 53 tests using 6 workers

  ok  1 [setup] › tests\auth.setup.ts:6:1 › authenticate as standard_user (14.4s)
...
  53 passed (2.4m)

# Run specific tests

```
npx playwright test tests/cart.spec.ts
npx playwright test -g "adding items updates the badge"
npx playwright test --project=chromium
```

Set `CI=1` to enable `retries: 1` and a lower worker count.

## Reports and artifacts

```bash
npx playwright show-report      # opens the HTML report generated in playwright-report/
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

Page Objects (pages/) encapsulate data-test locators and intent-level user actions, keeping all assertions strictly inside spec files. Page objects are injected via a custom Playwright fixture (fixtures/index.ts using test.extend), eliminating manual instantiation across tests. Authentication runs once in a setup project that persists session cookies via storageState for both Chromium and Firefox workers, while auth specs opt out using a loggedOut fixture override. Test isolation relies on Playwright creating a fresh BrowserContext per test alongside SauceDemo's client-side browser storage, making fullyParallel: true completely safe. Given the time constraint, I prioritized deterministic E2E coverage and resilient handling for error_user (asserting invariants and logging intermittent checkout errors) over pixel-diff visual testing. All selectors and error strings were manually verified against the live application rather than trusted blindly from LLM output

## Onboarding a Junior Engineer

I would start with a 30-minute walkthrough: run the suite locally, inspect the HTML report, and trace a single test from the spec through the custom fixture down to the Page Object so they understand where each responsibility lives. Their first task would be small and low-risk—such as adding a sorting edge-case test using existing Page Objects—reviewed via pull request against a clear checklist (no waitForTimeout calls, locators strictly inside Page Objects, assertions only in specs, and behavior-focused test names).

To support self-service onboarding, I would add a CONTRIBUTING.md containing that PR checklist, a one-page architecture diagram mapping setup → storageState → workers, a reference table of SauceDemo test accounts, and a quick debugging guide covering --ui, --debug, and the Trace Viewer.

To prevent test data pollution in a shared public environment like SauceDemo, tests never rely on persistent server state; because SauceDemo stores cart and session data in browser storage, Playwright's isolated BrowserContext per test guarantees a clean slate on every run. I would enforce strict rules against cross-test dependencies, centralize test constants in fixtures/test-data.ts, and prohibit real personal data in checkout forms. For applications backed by a shared database, I would extend this pattern with timestamped test entities, API-level teardown hooks in fixtures, and a dedicated staging tenant.

## Verification and limitations

I manually inspected the live DOM (data-test attributes, exact validation messages, cart totals, problem_user broken image sources, error_user form behavior, and the ~5s performance_glitch_user delay) to validate and correct the initial LLM-generated code. See llm-prompts.md for the prompt log and manual adjustments made.

If I had more time, I would add:

Automated visual regression or broken-image assertions (naturalWidth === 0) specifically targeting problem_user.

A GitHub Actions CI workflow running the suite on pull requests and uploading playwright-report/ as an artifact.

Allure reporting integration alongside the native HTML reporter for historical trend tracking.

## Project layout

```
├── playwright.config.ts   # Browser projects, timeouts, retries, and reporter config
├── pages/                 # Page Object Models (Login, Inventory, Cart, Checkout)
├── fixtures/              # Custom test.extend fixtures and centralized test data
├── tests/                 # Auth setup and feature E2E specs
└── llm-prompts.md         # Log of LLM prompts and manual engineering refinements

```
