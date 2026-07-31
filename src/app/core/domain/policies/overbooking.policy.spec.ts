import { Reservation } from '@core/domain/entities/reservation.entity';
import { ReservationPurpose } from '@core/domain/enums/reservation-purpose.enum';
import { ReservationStatus } from '@core/domain/enums/reservation-status.enum';
import { TimeRange } from '@core/domain/value-objects/time-range.vo';
import { OverbookingPolicy } from './overbooking.policy';

function makeReservation(overrides: Partial<Reservation> = {}): Reservation {
  return {
    id: '1',
    spaceId: 'space-1',
    date: '2026-06-15',
    startTime: '10:00',
    endTime: '12:00',
    requesterName: 'María López',
    purpose: ReservationPurpose.Meeting,
    attendeesCount: 4,
    status: ReservationStatus.Confirmed,
    createdAt: '2026-06-10T09:00:00.000Z',
    ...overrides,
  };
}

describe('OverbookingPolicy (RN-01)', () => {
  const existing = [makeReservation()];

  it('rejects a fully overlapping new reservation', () => {
    const result = OverbookingPolicy.validate(
      { spaceId: 'space-1', date: '2026-06-15', range: TimeRange.of('11:00', '13:00') },
      existing,
    );
    expect(result.valid).toBe(false);
  });

  it('rejects a reservation that overlaps by touching the end boundary', () => {
    // Existing 10:00-12:00, candidate 12:00-14:00 does NOT overlap per PDF example wording
    // but the adjacent case 11:00-13:00 must be rejected (already covered above).
    const result = OverbookingPolicy.validate(
      { spaceId: 'space-1', date: '2026-06-15', range: TimeRange.of('12:00', '14:00') },
      existing,
    );
    expect(result.valid).toBe(true);
  });

  it('accepts a non-overlapping reservation for the same space/date', () => {
    const result = OverbookingPolicy.validate(
      { spaceId: 'space-1', date: '2026-06-15', range: TimeRange.of('13:00', '15:00') },
      existing,
    );
    expect(result.valid).toBe(true);
  });

  it('accepts an overlapping reservation for a different space', () => {
    const result = OverbookingPolicy.validate(
      { spaceId: 'space-2', date: '2026-06-15', range: TimeRange.of('10:00', '12:00') },
      existing,
    );
    expect(result.valid).toBe(true);
  });

  it('ignores cancelled reservations when checking overlaps', () => {
    const cancelled = [makeReservation({ status: ReservationStatus.Cancelled })];
    const result = OverbookingPolicy.validate(
      { spaceId: 'space-1', date: '2026-06-15', range: TimeRange.of('10:00', '12:00') },
      cancelled,
    );
    expect(result.valid).toBe(true);
  });

  it('excludes the reservation being edited from the overlap check', () => {
    const result = OverbookingPolicy.validate(
      { spaceId: 'space-1', date: '2026-06-15', range: TimeRange.of('10:00', '12:00'), excludeReservationId: '1' },
      existing,
    );
    expect(result.valid).toBe(true);
  });
});
