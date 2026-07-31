import { TestBed } from '@angular/core/testing';
import { Reservation } from '@core/domain/entities/reservation.entity';
import { Space } from '@core/domain/entities/space.entity';
import { ReservationPurpose } from '@core/domain/enums/reservation-purpose.enum';
import { ReservationStatus } from '@core/domain/enums/reservation-status.enum';
import { SpaceStatus } from '@core/domain/enums/space-status.enum';
import { SpaceType } from '@core/domain/enums/space-type.enum';
import { ReservationValidatorService } from './reservation-validator.service';

const space: Space = {
  id: 'space-1',
  name: 'Sala Aurora',
  type: SpaceType.MeetingRoom,
  capacity: 6,
  pricePerHour: 25,
  features: [],
  status: SpaceStatus.Available,
};

const existingReservation: Reservation = {
  id: 'r1',
  spaceId: 'space-1',
  date: '2026-06-15',
  startTime: '10:00',
  endTime: '12:00',
  requesterName: 'María López',
  purpose: ReservationPurpose.Meeting,
  attendeesCount: 4,
  status: ReservationStatus.Confirmed,
  createdAt: '2026-06-10T09:00:00.000Z',
};

describe('ReservationValidatorService', () => {
  let service: ReservationValidatorService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ReservationValidatorService);
  });

  it('accepts a fully valid reservation', () => {
    const result = service.validate(
      { spaceId: 'space-1', date: '2026-06-15', startTime: '13:00', endTime: '14:00', attendeesCount: 3 },
      space,
      [existingReservation],
    );
    expect(result.valid).toBe(true);
  });

  it('rejects when the space does not exist', () => {
    const result = service.validate(
      { spaceId: 'unknown', date: '2026-06-15', startTime: '13:00', endTime: '14:00', attendeesCount: 3 },
      undefined,
      [],
    );
    expect(result.valid).toBe(false);
  });

  it('aggregates multiple violated rules at once', () => {
    // Outside business hours AND over capacity AND overlaps existing reservation.
    const result = service.validate(
      { spaceId: 'space-1', date: '2026-06-15', startTime: '19:00', endTime: '23:00', attendeesCount: 50 },
      space,
      [existingReservation],
    );
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(1);
  });

  it('rejects an overlapping reservation (RN-01)', () => {
    const result = service.validate(
      { spaceId: 'space-1', date: '2026-06-15', startTime: '11:00', endTime: '13:00', attendeesCount: 2 },
      space,
      [existingReservation],
    );
    expect(result.valid).toBe(false);
  });
});
