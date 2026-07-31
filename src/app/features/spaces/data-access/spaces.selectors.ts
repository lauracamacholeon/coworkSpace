import { createSelector } from '@ngrx/store';
import { spacesFeature } from './spaces.reducer';

export const {
  selectLoading: selectSpacesLoading,
  selectError: selectSpacesError,
  selectAllSpaces,
  selectSpaceEntities,
} = spacesFeature;

export const selectSpaceById = (id: string) =>
  createSelector(selectSpaceEntities, (entities) => entities[id]);
