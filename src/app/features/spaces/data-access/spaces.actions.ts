import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Space } from '@core/domain/entities/space.entity';

export const SpacesApiActions = createActionGroup({
  source: 'Spaces API',
  events: {
    'Load Spaces': emptyProps(),
    'Load Spaces Success': props<{ spaces: Space[] }>(),
    'Load Spaces Failure': props<{ error: string }>(),
  },
});
