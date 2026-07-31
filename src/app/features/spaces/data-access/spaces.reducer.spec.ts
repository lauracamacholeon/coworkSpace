import { Space } from '@core/domain/entities/space.entity';
import { SpaceStatus } from '@core/domain/enums/space-status.enum';
import { SpaceType } from '@core/domain/enums/space-type.enum';
import { SpacesApiActions } from './spaces.actions';
import { spacesFeature } from './spaces.reducer';
import { initialSpacesState } from './spaces.state';

const { reducer, selectAllSpaces } = spacesFeature;

const space: Space = {
  id: '1',
  name: 'Sala Aurora',
  type: SpaceType.MeetingRoom,
  capacity: 6,
  pricePerHour: 25,
  features: [],
  status: SpaceStatus.Available,
};

describe('spaces reducer', () => {
  it('sets loading on loadSpaces', () => {
    const state = reducer(initialSpacesState, SpacesApiActions.loadSpaces());
    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('stores spaces sorted by name on loadSpacesSuccess', () => {
    const zSpace = { ...space, id: '2', name: 'Zeta' };
    const state = reducer(initialSpacesState, SpacesApiActions.loadSpacesSuccess({ spaces: [zSpace, space] }));
    expect(state.loading).toBe(false);
    expect(selectAllSpaces.projector(state).map((s) => s.name)).toEqual(['Sala Aurora', 'Zeta']);
  });

  it('stores the error message on loadSpacesFailure', () => {
    const state = reducer(initialSpacesState, SpacesApiActions.loadSpacesFailure({ error: 'boom' }));
    expect(state.loading).toBe(false);
    expect(state.error).toBe('boom');
  });
});
