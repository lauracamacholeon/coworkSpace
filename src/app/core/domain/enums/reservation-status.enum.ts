export enum ReservationStatus {
  Confirmed = 'CONFIRMADA',
  Cancelled = 'CANCELADA',
  CancelledWithPenalty = 'CANCELADA_CON_PENALIZACION',
  Completed = 'COMPLETADA',
}

export const RESERVATION_STATUS_LABELS: Record<ReservationStatus, string> = {
  [ReservationStatus.Confirmed]: 'Confirmada',
  [ReservationStatus.Cancelled]: 'Cancelada',
  [ReservationStatus.CancelledWithPenalty]: 'Cancelada con penalización',
  [ReservationStatus.Completed]: 'Completada',
};
