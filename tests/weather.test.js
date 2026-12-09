import { describe, expect, it } from 'vitest';
import { getWeatherLabel } from '../js/weather.js';

describe('getWeatherLabel', () => {
  it('maps clear weather codes', () => {
    expect(getWeatherLabel(0)).toEqual(['Ochiq havo', '☀️']);
  });

  it('maps a thunderstorm code', () => {
    expect(getWeatherLabel(95)).toEqual(['Momaqaldiroq', '⛈️']);
  });

  it('uses a safe fallback for unknown codes', () => {
    expect(getWeatherLabel(999)).toEqual(['O‘zgaruvchan', '🌤️']);
  });
});
