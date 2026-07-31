import { TimeRange } from './time-range.vo';

describe('TimeRange', () => {
  it('computes duration in hours', () => {
    expect(TimeRange.of('10:00', '12:00').durationInHours).toBe(2);
    expect(TimeRange.of('09:30', '10:00').durationInHours).toBe(0.5);
  });

  it('detects overlapping ranges', () => {
    const a = TimeRange.of('10:00', '12:00');
    expect(a.overlaps(TimeRange.of('11:00', '13:00'))).toBe(true);
    expect(a.overlaps(TimeRange.of('12:00', '14:00'))).toBe(false); // half-open: touching edges don't overlap
    expect(a.overlaps(TimeRange.of('08:00', '10:00'))).toBe(false);
    expect(a.overlaps(TimeRange.of('09:00', '13:00'))).toBe(true);
  });

  it('validates chronological order', () => {
    expect(TimeRange.of('10:00', '12:00').isChronological()).toBe(true);
    expect(TimeRange.of('12:00', '10:00').isChronological()).toBe(false);
  });

  it('checks containment within bounds', () => {
    const businessHours = TimeRange.of('08:00', '20:00');
    expect(TimeRange.of('09:00', '11:00').isWithin(businessHours)).toBe(true);
    expect(TimeRange.of('07:00', '11:00').isWithin(businessHours)).toBe(false);
    expect(TimeRange.of('18:00', '21:00').isWithin(businessHours)).toBe(false);
  });

  it('throws on invalid time format', () => {
    expect(() => TimeRange.of('25:00', '10:00')).toThrow();
    expect(() => TimeRange.of('10:00', 'abc')).toThrow();
  });
});
