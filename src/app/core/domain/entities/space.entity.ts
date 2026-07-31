import { SpaceFeature } from '@core/domain/enums/space-feature.enum';
import { SpaceStatus } from '@core/domain/enums/space-status.enum';
import { SpaceType } from '@core/domain/enums/space-type.enum';

/**
 * Space is a domain entity representing a bookable coworking resource.
 * It is a plain, framework-agnostic TypeScript type so that domain rules
 * that depend on it can be unit tested without Angular.
 */
export interface Space {
  readonly id: string;
  readonly name: string;
  readonly type: SpaceType;
  readonly capacity: number;
  readonly pricePerHour: number;
  readonly features: readonly SpaceFeature[];
  readonly status: SpaceStatus;
}

export type SpaceId = Space['id'];
