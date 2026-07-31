import { TimeRange } from '@core/domain/value-objects/time-range.vo';
import { DurationPolicy } from './duration.policy';

describe('DurationPolicy (RN-03)', () => {
  it('rejects durations shorter than 1 hour', () => {
    expect(DurationPolicy.validate(TimeRange.of('10:00', '10:30')).valid).toBe(false);
  });

  it('accepts exactly the minimum duration', () => {
    expect(DurationPolicy.validate(TimeRange.of('10:00', '11:00')).valid).toBe(true);
  });

  it('accepts exactly the maximum duration', () => {
    expect(DurationPolicy.validate(TimeRange.of('08:00', '14:00')).valid).toBe(true);
  });

  it('rejects durations longer than 6 hours', () => {
    expect(DurationPolicy.validate(TimeRange.of('08:00', '15:00')).valid).toBe(false);
  });
});
