import { Pipe, PipeTransform } from '@angular/core';
import { SPACE_FEATURE_LABELS, SpaceFeature } from '@core/domain/enums/space-feature.enum';

@Pipe({ name: 'spaceFeatureLabel', standalone: true })
export class SpaceFeatureLabelPipe implements PipeTransform {
  transform(value: SpaceFeature): string {
    return SPACE_FEATURE_LABELS[value] ?? value;
  }
}
