import { describe, expect, it } from 'vitest';
import { getCalendarDays } from '../js/calendar.js';

describe('getCalendarDays', () => {
  it('returns leading empty cells for Monday-first calendar', () => {
    expect(getCalendarDays(2026, 11).slice(0, 1)).toEqual([null]);
  });

  it('returns the correct number of days for February in a leap year', () => {
    expect(getCalendarDays(2024, 1).filter((day) => day !== null)).toHaveLength(29);
  });

  it('returns 31 days for January', () => {
    expect(getCalendarDays(2026, 0).filter((day) => day !== null)).toHaveLength(31);
  });
});
