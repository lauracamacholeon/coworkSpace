import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { filter, map, take } from 'rxjs';
import { SpacesApiActions } from './spaces.actions';
import { selectAllSpaces, selectSpacesLoading } from './spaces.selectors';

/**
 * spaceExistsGuard: prevents navigating to `/espacios/:spaceId/calendario`
 * for a space id that doesn't exist (typo'd URL, deep link to a deleted
 * space, etc.). Ensures the spaces slice is loaded — dispatching the load
 * action if the store is still empty — then waits for `loading` to settle
 * before checking membership, so a cold page refresh doesn't race the guard
 * against the initial fetch. Redirects to the space list with a query flag
 * on failure instead of letting the page render an "undefined" space.
 */
export const spaceExistsGuard: CanActivateFn = (route) => {
  const store = inject(Store);
  const router = inject(Router);
  const spaceId = route.paramMap.get('spaceId');

  store.dispatch(SpacesApiActions.loadSpaces());

  return store.select(selectSpacesLoading).pipe(
    filter((loading) => !loading),
    take(1),
    map(() => {
      let exists = false;
      store
        .select(selectAllSpaces)
        .pipe(take(1))
        .subscribe((spaces) => {
          exists = spaces.some((space) => space.id === spaceId);
        });

      return exists ? true : router.createUrlTree(['/espacios'], { queryParams: { spaceNotFound: spaceId } });
    }),
  );
};
