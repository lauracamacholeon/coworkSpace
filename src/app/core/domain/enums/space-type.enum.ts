export enum SpaceType {
  MeetingRoom = 'MEETING_ROOM',
  SharedDesk = 'SHARED_DESK',
  PrivateOffice = 'PRIVATE_OFFICE',
  ConferenceRoom = 'CONFERENCE_ROOM',
}

export const SPACE_TYPE_LABELS: Record<SpaceType, string> = {
  [SpaceType.MeetingRoom]: 'Sala de reuniones',
  [SpaceType.SharedDesk]: 'Escritorio compartido',
  [SpaceType.PrivateOffice]: 'Oficina privada',
  [SpaceType.ConferenceRoom]: 'Sala de conferencias',
};
