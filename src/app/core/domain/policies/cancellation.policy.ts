import { ReservationStatus } from '@core/domain/enums/reservation-status.enum';

/**
 * RN-04: Cancelación con Regla de Tiempo.
 * - Con más de 24h de anticipación: cancelación sin penalización.
 * - Con menos de 24h: se marca como "Cancelada con penalización".
 */
export class CancellationPolicy {
  static readonly PENALTY_WINDOW_HOURS = 24;

  static resolveStatus(reservationDate: string, reservationStartTime: string, now: Date = new Date()): ReservationStatus {
    const reservationStart = new Date(`${reservationDate}T${reservationStartTime}:00`);
    const hoursUntilReservation = (reservationStart.getTime() - now.getTime()) / (1000 * 60 * 60);

    return hoursUntilReservation >= CancellationPolicy.PENALTY_WINDOW_HOURS
      ? ReservationStatus.Cancelled
      : ReservationStatus.CancelledWithPenalty;
  }
}
