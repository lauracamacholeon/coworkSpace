export enum ReservationPurpose {
  Meeting = 'MEETING',
  IndividualWork = 'INDIVIDUAL_WORK',
  Training = 'TRAINING',
  Event = 'EVENT',
}

export const RESERVATION_PURPOSE_LABELS: Record<ReservationPurpose, string> = {
  [ReservationPurpose.Meeting]: 'Reunión',
  [ReservationPurpose.IndividualWork]: 'Trabajo individual',
  [ReservationPurpose.Training]: 'Capacitación',
  [ReservationPurpose.Event]: 'Evento',
};
