import { EntityState, createEntityAdapter } from '@ngrx/entity';
import { Space } from '@core/domain/entities/space.entity';

export interface SpacesState extends EntityState<Space> {
  readonly loading: boolean;
  readonly error: string | null;
}

export const spacesAdapter = createEntityAdapter<Space>({
  selectId: (space) => space.id,
  sortComparer: (a, b) => a.name.localeCompare(b.name),
});

export const initialSpacesState: SpacesState = spacesAdapter.getInitialState({
  loading: false,
  error: null,
});
