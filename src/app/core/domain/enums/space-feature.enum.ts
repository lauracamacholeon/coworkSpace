export enum SpaceFeature {
  Wifi = 'WIFI',
  Projector = 'PROJECTOR',
  Whiteboard = 'WHITEBOARD',
  VideoConference = 'VIDEOCONFERENCE',
}

export const SPACE_FEATURE_LABELS: Record<SpaceFeature, string> = {
  [SpaceFeature.Wifi]: 'WiFi',
  [SpaceFeature.Projector]: 'Proyector',
  [SpaceFeature.Whiteboard]: 'Pizarra',
  [SpaceFeature.VideoConference]: 'Videoconferencia',
};
