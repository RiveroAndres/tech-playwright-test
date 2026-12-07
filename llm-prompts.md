# LLM prompts and how I validated the output

I used Claude to scaffold this repo. Prompts are listed in order, with what I reviewed or changed.

1. **Analyse the exercise.** "Analiza esta prueba tecnica, antes de empezar, explicame todo lo que debo saber" (attached the Nuaav brief).
   - Used the answer as a checklist. Noted the brief was ambiguous about candidate level and had corrupted text in a few bullets.
2. **Build the suite.** "Bueno, comencemos, que necesitamos" - asked for the full repo: config, POMs, fixtures, storageState, tests, README.
   - Generated everything at Lead level (superset of Mid/Senior).

## What I validated / corrected

- The generated test for checkout totals referenced a method that did not exist (`page_tax`); I replaced it with a `tax` locator on `CheckoutPage`.
- `tsconfig` used a removed option (`moduleResolution: node`); changed to `bundler`.
- The generated `error_user` test assumed a retry loop would eventually succeed. Exploring the real site showed `Finish` silently does nothing and the last-name field drops input, so I rewrote the test to assert invariants and record the outcome.
- The assumed error messages, `data-test` ids, sort values, `problem_user` image behaviour and the ~5s `performance_glitch_user` delay were checked by hand against saucedemo.com, not taken on trust.
- Moved `STORAGE_STATE` out of `playwright.config.ts` into `fixtures/test-data.ts` to avoid tests importing the config.
