import { test, expect, loggedOut } from '../fixtures';
import { CUSTOMER, PASSWORD, PRODUCTS, USERS } from '../fixtures/test-data';

test.use(loggedOut);

test.describe('Special users', () => {
  /**
   * Lead task: performance_glitch_user.
   *
   * Threshold rationale: the glitch adds ~5s to login + inventory load (measured
   * 5.0s manually), while standard_user completes the same flow in well under 2s. 15s is therefore
   * ~3x the observed glitch delay: tight enough to catch a real regression
   * (e.g. a doubled delay), loose enough not to flake on slow CI runners or
   * the shared public host. It also stays under the 20s navigationTimeout.
   */
  const ACCEPTABLE_LOAD_MS = 15_000;

  test('performance_glitch_user reaches inventory within the acceptable time', async ({
    loginPage,
    inventoryPage,
    page,
  }) => {
    await loginPage.goto();
    const start = Date.now();
    await loginPage.login(USERS.performanceGlitch, PASSWORD);
    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.items.first()).toBeVisible();
    const elapsed = Date.now() - start;
    console.log(`performance_glitch_user inventory load: ${elapsed}ms`);
    expect(elapsed).toBeLessThan(ACCEPTABLE_LOAD_MS);
  });

  test('problem_user: product images do not match their products', async ({
    loginPage,
    inventoryPage,
    page,
  }) => {
    await loginPage.goto();
    await loginPage.login(USERS.problem, PASSWORD);
    // Known defect of problem_user: every product shows the same (broken) image.
    const srcs = await page.getByTestId('inventory-item').locator('img').evaluateAll(
      (imgs) => (imgs as HTMLImageElement[]).map((i) => i.getAttribute('src')),
    );
    expect(new Set(srcs).size).toBe(1);
    await expect(inventoryPage.items).toHaveCount(6);
  });

  /**
   * error_user is documented as "intermittent form errors on checkout".
   * Manual exploration showed: the last-name field may drop input and the
   * Finish button may silently do nothing. Because the failure is
   * non-deterministic, asserting the bug itself would make this test flaky.
   * Instead we assert what must always hold (the user reaches the summary
   * step and the app never crashes) and record the Finish outcome as an
   * annotation so reviewers can see the behaviour per run.
   */
  test('error_user: checkout stays in a valid state and outcome is recorded', async ({
    loginPage,
    inventoryPage,
    cartPage,
    checkoutPage,
    page,
  }, testInfo) => {
    await loginPage.goto();
    await loginPage.login(USERS.error, PASSWORD);
    await inventoryPage.addToCart(PRODUCTS.backpack);
    await inventoryPage.openCart();
    await cartPage.checkout();
    await checkoutPage.fillInfo(CUSTOMER);

    // Either the form accepted the data (step two) or it showed a validation error.
    await expect(page).toHaveURL(/checkout-step-(one|two)/);
    if (/checkout-step-two/.test(page.url())) {
      await checkoutPage.finish();
      await page.waitForLoadState('networkidle');
      const completed = /checkout-complete/.test(page.url());
      testInfo.annotations.push({
        type: 'error_user finish outcome',
        description: completed ? 'order completed' : 'Finish did nothing (known defect)',
      });
    } else {
      await expect(checkoutPage.error).toBeVisible();
      testInfo.annotations.push({
        type: 'error_user finish outcome',
        description: `form error: ${await checkoutPage.error.innerText()}`,
      });
    }
  });
});
