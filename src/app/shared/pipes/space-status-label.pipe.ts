import { Pipe, PipeTransform } from '@angular/core';
import { SPACE_STATUS_LABELS, SpaceStatus } from '@core/domain/enums/space-status.enum';

@Pipe({ name: 'spaceStatusLabel', standalone: true })
export class SpaceStatusLabelPipe implements PipeTransform {
  transform(value: SpaceStatus): string {
    return SPACE_STATUS_LABELS[value] ?? value;
  }
}
