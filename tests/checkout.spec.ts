import type { Locator } from '@playwright/test';
import { test, expect } from '../fixtures';
import { CUSTOMER, PRODUCTS } from '../fixtures/test-data';

test.describe('Checkout', () => {
  test.beforeEach(async ({ inventoryPage, cartPage }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart(PRODUCTS.backpack);
    await inventoryPage.openCart();
    await cartPage.checkout();
  });

  test('completes the full happy path', async ({ checkoutPage, page }) => {
    await checkoutPage.fillInfo(CUSTOMER);
    await expect(page).toHaveURL(/checkout-step-two/);
    await expect(checkoutPage.summaryItems).toHaveCount(1);
    await checkoutPage.finish();
    await expect(page).toHaveURL(/checkout-complete/);
    await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
  });

  test('order summary total equals subtotal plus tax', async ({ checkoutPage }) => {
    await checkoutPage.fillInfo(CUSTOMER);
    const money = async (l: Locator) =>
      Number((await l.innerText()).match(/\$([\d.]+)/)![1]);
    const subtotal = await money(checkoutPage.subtotal);
    const tax = await money(checkoutPage.tax);
    const total = await money(checkoutPage.total);
    expect(total).toBeCloseTo(subtotal + tax, 2);
  });

  for (const [missing, info, message] of [
    ['first name', { ...CUSTOMER, firstName: '' }, 'First Name is required'],
    ['last name', { ...CUSTOMER, lastName: '' }, 'Last Name is required'],
    ['postal code', { ...CUSTOMER, postalCode: '' }, 'Postal Code is required'],
  ] as const) {
    test(`requires ${missing}`, async ({ checkoutPage }) => {
      await checkoutPage.fillInfo(info);
      await expect(checkoutPage.error).toContainText(message);
    });
  }
});
