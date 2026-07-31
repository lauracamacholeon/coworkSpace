import { Pipe, PipeTransform } from '@angular/core';
import { SPACE_TYPE_LABELS, SpaceType } from '@core/domain/enums/space-type.enum';

@Pipe({ name: 'spaceTypeLabel', standalone: true })
export class SpaceTypeLabelPipe implements PipeTransform {
  transform(value: SpaceType): string {
    return SPACE_TYPE_LABELS[value] ?? value;
  }
}
