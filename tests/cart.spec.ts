import { test, expect } from '../fixtures';
import { PRODUCTS } from '../fixtures/test-data';

// Cart state lives in the browser (localStorage), so each test's fresh
// context starts with an empty cart: no cross-test pollution.
test.describe('Cart', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('badge starts empty', async ({ inventoryPage }) => {
    await expect(inventoryPage.cartBadge).toHaveCount(0);
  });

  test('adding items updates the badge', async ({ inventoryPage }) => {
    await inventoryPage.addToCart(PRODUCTS.backpack);
    await expect(inventoryPage.cartBadge).toHaveText('1');
    await inventoryPage.addToCart(PRODUCTS.bikeLight);
    await expect(inventoryPage.cartBadge).toHaveText('2');
  });

  test('cart page lists the added items', async ({ inventoryPage, cartPage }) => {
    await inventoryPage.addToCart(PRODUCTS.backpack);
    await inventoryPage.addToCart(PRODUCTS.onesie);
    await inventoryPage.openCart();
    await expect(cartPage.itemNames).toHaveText([PRODUCTS.backpack, PRODUCTS.onesie]);
  });

  test('removing from the inventory page clears the badge', async ({ inventoryPage }) => {
    await inventoryPage.addToCart(PRODUCTS.backpack);
    await inventoryPage.removeFromCart(PRODUCTS.backpack);
    await expect(inventoryPage.cartBadge).toHaveCount(0);
  });

  test('removing from the cart page removes the row', async ({ inventoryPage, cartPage }) => {
    await inventoryPage.addToCart(PRODUCTS.backpack);
    await inventoryPage.addToCart(PRODUCTS.bikeLight);
    await inventoryPage.openCart();
    await cartPage.remove(PRODUCTS.backpack);
    await expect(cartPage.itemNames).toHaveText([PRODUCTS.bikeLight]);
    await expect(inventoryPage.cartBadge).toHaveText('1');
  });
});
