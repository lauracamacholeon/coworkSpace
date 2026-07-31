import { TimeRange } from '@core/domain/value-objects/time-range.vo';
import { BusinessHoursPolicy } from './business-hours.policy';

describe('BusinessHoursPolicy (RN-02)', () => {
  it('accepts a reservation fully inside 08:00-20:00', () => {
    expect(BusinessHoursPolicy.validate(TimeRange.of('09:00', '11:00')).valid).toBe(true);
  });

  it('rejects a reservation starting before opening time', () => {
    const result = BusinessHoursPolicy.validate(TimeRange.of('07:00', '09:00'));
    expect(result.valid).toBe(false);
  });

  it('rejects a reservation ending after closing time', () => {
    const result = BusinessHoursPolicy.validate(TimeRange.of('19:00', '21:00'));
    expect(result.valid).toBe(false);
  });

  it('accepts a reservation touching the exact boundaries', () => {
    expect(BusinessHoursPolicy.validate(TimeRange.of('08:00', '20:00')).valid).toBe(true);
  });

  it('rejects a non-chronological range', () => {
    expect(BusinessHoursPolicy.validate(TimeRange.of('12:00', '10:00')).valid).toBe(false);
  });
});
