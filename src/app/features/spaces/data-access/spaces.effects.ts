import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap } from 'rxjs';
import { SpaceRepository } from '@core/infrastructure/repositories/space.repository';
import { SpacesApiActions } from './spaces.actions';

@Injectable()
export class SpacesEffects {
  private readonly actions$ = inject(Actions);
  private readonly spaceRepository = inject(SpaceRepository);

  loadSpaces$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SpacesApiActions.loadSpaces),
      switchMap(() =>
        this.spaceRepository.findAll().pipe(
          map((spaces) => SpacesApiActions.loadSpacesSuccess({ spaces })),
          catchError((error: Error) =>
            of(SpacesApiActions.loadSpacesFailure({ error: error.message ?? 'No se pudieron cargar los espacios.' })),
          ),
        ),
      ),
    ),
  );
}
