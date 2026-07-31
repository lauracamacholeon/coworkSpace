import { Observable } from 'rxjs';
import { NewReservationInput, Reservation } from '@core/domain/entities/reservation.entity';
import { ReservationStatus } from '@core/domain/enums/reservation-status.enum';

/** Port for reservation persistence. See SpaceRepository for the rationale. */
export abstract class ReservationRepository {
  abstract findAll(): Observable<Reservation[]>;
  abstract create(input: NewReservationInput): Observable<Reservation>;
  abstract updateStatus(id: string, status: ReservationStatus): Observable<Reservation>;
}
