import { createFeature, createReducer, createSelector, on } from '@ngrx/store';
import { SpacesApiActions } from './spaces.actions';
import { initialSpacesState, spacesAdapter } from './spaces.state';

const { selectAll, selectEntities } = spacesAdapter.getSelectors();

export const spacesFeature = createFeature({
  name: 'spaces',
  reducer: createReducer(
    initialSpacesState,
    on(SpacesApiActions.loadSpaces, (state) => ({ ...state, loading: true, error: null })),
    on(SpacesApiActions.loadSpacesSuccess, (state, { spaces }) =>
      spacesAdapter.setAll(spaces, { ...state, loading: false }),
    ),
    on(SpacesApiActions.loadSpacesFailure, (state, { error }) => ({ ...state, loading: false, error })),
  ),
  extraSelectors: ({ selectSpacesState }) => ({
    selectAllSpaces: createSelector(selectSpacesState, selectAll),
    selectSpaceEntities: createSelector(selectSpacesState, selectEntities),
  }),
});
