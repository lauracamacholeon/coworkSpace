import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Space } from '@core/domain/entities/space.entity';
import { SpaceStatus } from '@core/domain/enums/space-status.enum';
import { BadgeComponent, BadgeTone, ButtonComponent } from '@shared/ui';
import { SpaceFeatureLabelPipe, SpaceStatusLabelPipe, SpaceTypeLabelPipe } from '@shared/pipes';

const STATUS_TONE: Record<SpaceStatus, BadgeTone> = {
  [SpaceStatus.Available]: 'success',
  [SpaceStatus.Occupied]: 'danger',
  [SpaceStatus.Maintenance]: 'warning',
};

@Component({
  selector: 'cw-space-card',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, ButtonComponent, BadgeComponent, SpaceTypeLabelPipe, SpaceStatusLabelPipe, SpaceFeatureLabelPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './space-card.component.html',
  styleUrl: './space-card.component.scss',
})
export class SpaceCardComponent {
  readonly space = input.required<Space>();
  readonly reserve = output<Space>();

  protected readonly statusTone = STATUS_TONE;
  protected readonly SpaceStatus = SpaceStatus;

  onReserve(): void {
    this.reserve.emit(this.space());
  }
}
