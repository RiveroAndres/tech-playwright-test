/** Session of standard_user, written by the `setup` project and reused by all browser projects. */
export const STORAGE_STATE = 'playwright/.auth/standard_user.json';

export const PASSWORD = 'secret_sauce';

export const USERS = {
  standard: 'standard_user',
  lockedOut: 'locked_out_user',
  problem: 'problem_user',
  performanceGlitch: 'performance_glitch_user',
  error: 'error_user',
} as const;

export const PRODUCTS = {
  backpack: 'Sauce Labs Backpack',
  bikeLight: 'Sauce Labs Bike Light',
  onesie: 'Sauce Labs Onesie',
} as const;

export const CUSTOMER = {
  firstName: 'Ada',
  lastName: 'Lovelace',
  postalCode: '110111',
};
