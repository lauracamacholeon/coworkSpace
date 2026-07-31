import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { environment } from '@env/environment';

export type NotificationTone = 'success' | 'error' | 'info';

const PANEL_CLASS: Record<NotificationTone, string> = {
  success: 'cw-snackbar--success',
  error: 'cw-snackbar--error',
  info: 'cw-snackbar--info',
};

/**
 * NotificationService wraps Angular Material's MatSnackBar so the rest of
 * the app depends on a small, semantic API (success/error/info) instead of
 * Material's lower-level `open()` signature — and so the auto-dismiss delay
 * comes from environment config rather than being hardcoded at each call
 * site.
 */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly snackBar = inject(MatSnackBar);

  show(message: string, tone: NotificationTone = 'info'): void {
    this.snackBar.open(message, 'Cerrar', {
      duration: environment.toastDurationMs,
      panelClass: PANEL_CLASS[tone],
      horizontalPosition: 'end',
      verticalPosition: 'bottom',
    });
  }

  success(message: string): void {
    this.show(message, 'success');
  }

  error(message: string): void {
    this.show(message, 'error');
  }
}
