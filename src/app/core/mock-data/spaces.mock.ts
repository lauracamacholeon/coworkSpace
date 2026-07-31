import { Space } from '@core/domain/entities/space.entity';
import { SpaceFeature } from '@core/domain/enums/space-feature.enum';
import { SpaceStatus } from '@core/domain/enums/space-status.enum';
import { SpaceType } from '@core/domain/enums/space-type.enum';

export const MOCK_SPACES: readonly Space[] = [
  {
    id: '1',
    name: 'Sala Aurora',
    type: SpaceType.MeetingRoom,
    capacity: 6,
    pricePerHour: 25,
    features: [SpaceFeature.Wifi, SpaceFeature.Projector],
    status: SpaceStatus.Available,
  },
  {
    id: '2',
    name: 'Sala Nebula',
    type: SpaceType.ConferenceRoom,
    capacity: 20,
    pricePerHour: 75,
    features: [SpaceFeature.Wifi, SpaceFeature.VideoConference, SpaceFeature.Whiteboard],
    status: SpaceStatus.Available,
  },
  {
    id: '3',
    name: 'Hub Creativo',
    type: SpaceType.PrivateOffice,
    capacity: 4,
    pricePerHour: 40,
    features: [SpaceFeature.Wifi, SpaceFeature.Whiteboard],
    status: SpaceStatus.Available,
  },
  {
    id: '4',
    name: 'Espacio Open',
    type: SpaceType.SharedDesk,
    capacity: 1,
    pricePerHour: 10,
    features: [SpaceFeature.Wifi],
    status: SpaceStatus.Available,
  },
  {
    id: '5',
    name: 'Sala Zen',
    type: SpaceType.MeetingRoom,
    capacity: 8,
    pricePerHour: 35,
    features: [SpaceFeature.Wifi, SpaceFeature.Projector, SpaceFeature.Whiteboard],
    status: SpaceStatus.Available,
  },
];
