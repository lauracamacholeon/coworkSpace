import { TestBed } from '@angular/core/testing';
import { Reservation } from '@core/domain/entities/reservation.entity';
import { Space } from '@core/domain/entities/space.entity';
import { ReservationPurpose } from '@core/domain/enums/reservation-purpose.enum';
import { ReservationStatus } from '@core/domain/enums/reservation-status.enum';
import { SpaceStatus } from '@core/domain/enums/space-status.enum';
import { SpaceType } from '@core/domain/enums/space-type.enum';
import { OccupancyReportService } from './occupancy-report.service';

const spaceA: Space = {
  id: 'a',
  name: 'Sala A',
  type: SpaceType.MeetingRoom,
  capacity: 6,
  pricePerHour: 25,
  features: [],
  status: SpaceStatus.Available,
};

const spaceB: Space = { ...spaceA, id: 'b', name: 'Sala B' };

function reservation(overrides: Partial<Reservation>): Reservation {
  return {
    id: 'r',
    spaceId: 'a',
    date: '2026-06-15',
    startTime: '10:00',
    endTime: '12:00',
    requesterName: 'María López',
    purpose: ReservationPurpose.Meeting,
    attendeesCount: 2,
    status: ReservationStatus.Confirmed,
    createdAt: '2026-06-10T09:00:00.000Z',
    ...overrides,
  };
}

describe('OccupancyReportService (RF-05)', () => {
  let service: OccupancyReportService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(OccupancyReportService);
  });

  it('computes total reservations and hours booked for a single-day range', () => {
    const reservations = [
      reservation({ id: 'r1', startTime: '10:00', endTime: '12:00' }),
      reservation({ id: 'r2', startTime: '14:00', endTime: '15:00' }),
    ];
    const report = service.generate(spaceA, [spaceA], reservations, '2026-06-15', '2026-06-15');
    expect(report.totalReservations).toBe(2);
    expect(report.totalHoursBooked).toBe(3);
  });

  it('excludes cancelled reservations from the totals', () => {
    const reservations = [
      reservation({ id: 'r1', status: ReservationStatus.Cancelled }),
      reservation({ id: 'r2', status: ReservationStatus.CancelledWithPenalty }),
    ];
    const report = service.generate(spaceA, [spaceA], reservations, '2026-06-15', '2026-06-15');
    expect(report.totalReservations).toBe(0);
    expect(report.totalHoursBooked).toBe(0);
  });

  it('identifies the most occupied space among multiple spaces', () => {
    const reservations = [
      reservation({ id: 'r1', spaceId: 'a', startTime: '10:00', endTime: '11:00' }),
      reservation({ id: 'r2', spaceId: 'b', startTime: '09:00', endTime: '13:00' }),
    ];
    const report = service.generate(spaceA, [spaceA, spaceB], reservations, '2026-06-15', '2026-06-15');
    expect(report.mostOccupiedSpace?.spaceId).toBe('b');
  });

  it('returns null for most occupied space when only one space exists', () => {
    const reservations = [reservation({ id: 'r1' })];
    const report = service.generate(spaceA, [spaceA], reservations, '2026-06-15', '2026-06-15');
    expect(report.mostOccupiedSpace).toBeNull();
  });

  it('ignores reservations outside the requested date range', () => {
    const reservations = [reservation({ id: 'r1', date: '2026-07-01' })];
    const report = service.generate(spaceA, [spaceA], reservations, '2026-06-15', '2026-06-15');
    expect(report.totalReservations).toBe(0);
  });
});
