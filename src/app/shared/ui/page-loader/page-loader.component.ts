import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LottiePlayerComponent } from '../lottie-player/lottie-player.component';
import { SpinnerComponent } from '../spinner/spinner.component';

/**
 * Full-page/section loading indicator. The branded Lottie animation is
 * deferred (`@defer (on immediate)` still keeps it out of the *initial*
 * application bundle — it only loads once this component itself is reached,
 * which for lazy-loaded feature pages is already after the route chunk
 * downloads) with a plain Material spinner as the `@placeholder`, so there's
 * never a blank gap while `lottie-web` streams in.
 */
@Component({
  selector: 'cw-page-loader',
  standalone: true,
  imports: [LottiePlayerComponent, SpinnerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @defer (on immediate) {
      <cw-lottie-player path="lottie/loading-dots.json" [width]="120" [height]="60" />
    } @placeholder {
      <cw-spinner [size]="36" />
    } @loading (minimum 100ms) {
      <cw-spinner [size]="36" />
    }
  `,
})
export class PageLoaderComponent {}
