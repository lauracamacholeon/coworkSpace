import { Reservation } from '@core/domain/entities/reservation.entity';
import { ReservationPurpose } from '@core/domain/enums/reservation-purpose.enum';
import { ReservationStatus } from '@core/domain/enums/reservation-status.enum';

/**
 * Mock reservations are seeded relative to "today" (not hardcoded calendar
 * dates) so the demo always has something visible in the default calendar
 * view (today .. +N days) and reports window, no matter when the app is
 * actually run. Hardcoded past dates (e.g. a fixed "2026-06-15") silently
 * age out of every date-range view over time, making the whole calendar and
 * "occupied" highlighting look broken even though nothing is actually wrong
 * — that's exactly what happened here.
 *
 * These are small local helpers (rather than importing from `shared/utils`)
 * to keep `core` from depending on `shared` — core/mock-data is still part
 * of the core layer and shouldn't reach "up" into shared, even for a
 * one-line date utility.
 */
function daysFromNow(offset: number): string {
  const now = new Date();
  now.setDate(now.getDate() + offset);
  const localMidnightUtcOffset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - localMidnightUtcOffset).toISOString().slice(0, 10);
}

function hoursAgoIso(hours: number): string {
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
}

export const MOCK_RESERVATIONS: readonly Reservation[] = [
  {
    id: '1',
    spaceId: '1',
    date: daysFromNow(0),
    startTime: '10:00',
    endTime: '12:00',
    requesterName: 'María López',
    purpose: ReservationPurpose.Meeting,
    attendeesCount: 4,
    status: ReservationStatus.Confirmed,
    createdAt: hoursAgoIso(120),
  },
  {
    id: '2',
    spaceId: '2',
    date: daysFromNow(1),
    startTime: '14:00',
    endTime: '17:00',
    requesterName: 'Carlos Ruiz',
    purpose: ReservationPurpose.Training,
    attendeesCount: 15,
    status: ReservationStatus.Confirmed,
    createdAt: hoursAgoIso(96),
  },
  {
    id: '3',
    spaceId: '3',
    date: daysFromNow(2),
    startTime: '09:00',
    endTime: '11:00',
    requesterName: 'Ana Torres',
    purpose: ReservationPurpose.IndividualWork,
    attendeesCount: 1,
    status: ReservationStatus.Confirmed,
    createdAt: hoursAgoIso(72),
  },
  {
    id: '4',
    spaceId: '1',
    date: daysFromNow(3),
    startTime: '15:00',
    endTime: '16:00',
    requesterName: 'Jorge Salinas',
    purpose: ReservationPurpose.Meeting,
    attendeesCount: 3,
    status: ReservationStatus.Confirmed,
    createdAt: hoursAgoIso(48),
  },
  {
    id: '5',
    spaceId: '5',
    date: daysFromNow(-1),
    startTime: '11:00',
    endTime: '13:00',
    requesterName: 'Valentina Ríos',
    purpose: ReservationPurpose.Event,
    attendeesCount: 6,
    status: ReservationStatus.Completed,
    createdAt: hoursAgoIso(240),
  },
];