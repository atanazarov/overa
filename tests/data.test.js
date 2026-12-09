import { describe, expect, it } from 'vitest';
import { getWeatherLabel } from '../js/weather.js';
import { parseCbuRate, parseGoldPricePerGram } from '../js/rates.js';

describe('weather labels', () => {
  it('maps clear weather codes', () => {
    expect(getWeatherLabel(0)).toEqual(['Ochiq havo', '☀️']);
  });

  it('uses a safe fallback for unknown codes', () => {
    expect(getWeatherLabel(999)).toEqual(['O‘zgaruvchan', '🌤️']);
  });
});

describe('Central Bank rate parsing', () => {
  it('finds USD in the official JSON array', () => {
    expect(parseCbuRate([
      { Ccy: 'EUR', Rate: '13000.00' },
      { Ccy: 'USD', Rate: '12101.96' }
    ])).toBe(12101.96);
  });

  it('rejects missing or invalid rates', () => {
    expect(() => parseCbuRate([], 'USD')).toThrow();
    expect(() => parseCbuRate({ Ccy: 'USD', Rate: '0' })).toThrow();
  });

  it('converts the official five-gram gold bar price to one gram', () => {
    expect(parseGoldPricePerGram(['5 gramm', '8 068 000 so‘m'])).toBe(1613600);
  });

  it('rejects missing gold prices', () => {
    expect(() => parseGoldPricePerGram(['5 gramm', 'Narx mavjud emas'])).toThrow();
  });
});
