import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LottiePlayerComponent } from '../lottie-player/lottie-player.component';

@Component({
  selector: 'cw-empty-state',
  standalone: true,
  imports: [LottiePlayerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './empty-state.component.html',
  styleUrl: './empty-state.component.scss',
})
export class EmptyStateComponent {
  readonly title = input('No hay resultados');
  readonly description = input('');
  readonly icon = input('📭');
  /** Set to false for tight inline spots where the animation would feel oversized. */
  readonly animated = input(true);
}
