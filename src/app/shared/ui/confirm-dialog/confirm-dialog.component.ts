import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';

export interface ConfirmDialogData {
  readonly title: string;
  readonly message: string;
  readonly confirmLabel?: string;
  readonly cancelLabel?: string;
  /** Renders the confirm button in the "warn" (destructive) color when true. */
  readonly destructive?: boolean;
  readonly icon?: IconDefinition;
}

/**
 * Generic, reusable confirmation dialog. Any destructive or hard-to-undo
 * action in the app (currently: cancelling a reservation) opens this via
 * `MatDialog.open(ConfirmDialogComponent, { data })` and awaits
 * `afterClosed()` resolving to `true` before dispatching the real action —
 * keeps the "are you sure?" UX consistent instead of every call site
 * building its own dialog.
 */
@Component({
  selector: 'cw-confirm-dialog',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule, FaIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2 matDialogTitle class="cw-confirm__title">
      @if (data.icon) {
        <fa-icon [icon]="data.icon" [class.cw-confirm__icon--warn]="data.destructive" aria-hidden="true" />
      }
      {{ data.title }}
    </h2>
    <mat-dialog-content>
      <p>{{ data.message }}</p>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button matButton [mat-dialog-close]="false">{{ data.cancelLabel ?? 'Volver' }}</button>
      <button
        matButton="filled"
        [color]="data.destructive ? 'warn' : 'primary'"
        [mat-dialog-close]="true"
        cdkFocusInitial
      >
        {{ data.confirmLabel ?? 'Confirmar' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [
    `
      .cw-confirm__title {
        display: flex;
        align-items: center;
        gap: 0.6rem;
      }
      .cw-confirm__icon--warn {
        color: var(--mat-sys-error);
      }

      @media (max-width: 520px) {
        mat-dialog-actions {
          flex-direction: column-reverse;
          align-items: stretch;
        }
        mat-dialog-actions button {
          width: 100%;
        }
      }
    `,
  ],
})
export class ConfirmDialogComponent {
  readonly dialogRef = inject(MatDialogRef<ConfirmDialogComponent, boolean>);
  readonly data = inject<ConfirmDialogData>(MAT_DIALOG_DATA);
}