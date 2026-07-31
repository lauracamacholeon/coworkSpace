import { ReservationPurpose } from '@core/domain/enums/reservation-purpose.enum';
import { ReservationStatus } from '@core/domain/enums/reservation-status.enum';
import { SpaceId } from './space.entity';

/**
 * Reservation is the core aggregate of the booking domain.
 * `date` uses ISO format (YYYY-MM-DD); `startTime`/`endTime` use 24h "HH:mm".
 */
export interface Reservation {
  readonly id: string;
  readonly spaceId: SpaceId;
  readonly date: string;
  readonly startTime: string;
  readonly endTime: string;
  readonly requesterName: string;
  readonly purpose: ReservationPurpose;
  readonly attendeesCount: number;
  readonly status: ReservationStatus;
  readonly createdAt: string;
}

export type ReservationId = Reservation['id'];

/** Data required from the user to create a new reservation (before an id is assigned). */
export type NewReservationInput = Omit<Reservation, 'id' | 'status' | 'createdAt'>;
