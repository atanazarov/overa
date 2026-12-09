import { describe, expect, it } from 'vitest';
import { verifyAdminPin } from '../js/auth.js';

describe('verifyAdminPin', () => {
  it('accepts the configured four-digit PIN', () => {
    expect(verifyAdminPin('7378')).toBe(true);
  });

  it('rejects incorrect and incomplete PIN values', () => {
    expect(verifyAdminPin('0000')).toBe(false);
    expect(verifyAdminPin('737')).toBe(false);
    expect(verifyAdminPin('73780')).toBe(false);
    expect(verifyAdminPin('')).toBe(false);
  });
});
