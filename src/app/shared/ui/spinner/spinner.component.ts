import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

/** Thin wrapper so callers depend on `cw-spinner`, not directly on Material internals. */
@Component({
  selector: 'cw-spinner',
  standalone: true,
  imports: [MatProgressSpinnerModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<mat-progress-spinner
    class="cw-spinner"
    [diameter]="size()"
    mode="indeterminate"
    color="primary"
  />`,
  styles: [
    `
      .cw-spinner {
        margin: 1.5rem auto;
      }
    `,
  ],
})
export class SpinnerComponent {
  readonly size = input(28);
}
