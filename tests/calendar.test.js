import { describe, expect, it } from 'vitest';
import { getCalendarDays } from '../js/calendar.js';

describe('getCalendarDays', () => {
  it('starts weeks on Monday', () => {
    expect(getCalendarDays(2026, 11)[0]).toBeNull();
  });

  it('returns the correct number of days for leap-year February', () => {
    expect(getCalendarDays(2024, 1).filter(Number.isInteger)).toHaveLength(29);
  });

  it('returns 31 days for January', () => {
    expect(getCalendarDays(2026, 0).filter(Number.isInteger)).toHaveLength(31);
  });

  it('keeps calendar cells aligned to full weeks', () => {
    expect(getCalendarDays(2026, 11).length % 7).toBe(0);
  });
});
