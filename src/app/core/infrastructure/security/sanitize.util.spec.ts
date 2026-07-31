import { sanitizePlainText } from './sanitize.util';

describe('sanitizePlainText', () => {
  it('trims surrounding whitespace', () => {
    expect(sanitizePlainText('  María López  ')).toBe('María López');
  });

  it('strips angle brackets to neutralize markup injection', () => {
    expect(sanitizePlainText('<script>alert(1)</script>')).toBe('scriptalert(1)/script');
  });

  it('truncates to the maximum length', () => {
    expect(sanitizePlainText('a'.repeat(300), 10)).toHaveLength(10);
  });
});
