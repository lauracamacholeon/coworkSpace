import { Space } from '@core/domain/entities/space.entity';
import { SpaceType } from '@core/domain/enums/space-type.enum';
import { SpaceStatus } from '@core/domain/enums/space-status.enum';
import { CapacityPolicy } from './capacity.policy';

const space: Space = {
  id: '1',
  name: 'Sala Aurora',
  type: SpaceType.MeetingRoom,
  capacity: 6,
  pricePerHour: 25,
  features: [],
  status: SpaceStatus.Available,
};

describe('CapacityPolicy (RN-05)', () => {
  it('accepts attendee counts within capacity', () => {
    expect(CapacityPolicy.validate(6, space).valid).toBe(true);
    expect(CapacityPolicy.validate(1, space).valid).toBe(true);
  });

  it('rejects attendee counts above capacity', () => {
    expect(CapacityPolicy.validate(7, space).valid).toBe(false);
  });

  it('rejects zero or negative attendee counts', () => {
    expect(CapacityPolicy.validate(0, space).valid).toBe(false);
    expect(CapacityPolicy.validate(-2, space).valid).toBe(false);
  });
});
