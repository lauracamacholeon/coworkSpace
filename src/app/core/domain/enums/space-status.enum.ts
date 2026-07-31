export enum SpaceStatus {
  Available = 'AVAILABLE',
  Occupied = 'OCCUPIED',
  Maintenance = 'MAINTENANCE',
}

export const SPACE_STATUS_LABELS: Record<SpaceStatus, string> = {
  [SpaceStatus.Available]: 'Disponible',
  [SpaceStatus.Occupied]: 'Ocupado',
  [SpaceStatus.Maintenance]: 'En mantenimiento',
};
