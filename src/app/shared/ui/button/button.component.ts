import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

/**
 * Thin, semantic wrapper around Angular Material's button directives.
 * Keeping our own `cw-button` API (variant/loading inputs) means callers
 * don't need to know Material's `mat-flat-button` vs `mat-stroked-button`
 * distinction, and swapping the underlying design system later only touches
 * this one file.
 */
@Component({
  selector: 'cw-button',
  standalone: true,
  imports: [NgTemplateOutlet, MatButtonModule, MatProgressSpinnerModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './button.component.html',
  styles: [
    `
      /*
       * Custom elements default to CSS display:inline, so a parent setting
       * width:100% on <cw-button> would silently do nothing. inline-block
       * lets the host shrink-wrap its content by default (same visual
       * result as before) while still respecting an explicit width from a
       * parent's responsive rules (e.g. ".cw-form__actions cw-button {
       * width: 100% }" on mobile) — the inner button then fills that box.
       */
      :host {
        display: inline-block;
      }
      button {
        width: 100%;
      }
    `,
  ],
})
export class ButtonComponent {
  readonly variant = input<ButtonVariant>('primary');
  readonly type = input<'button' | 'submit'>('button');
  readonly disabled = input(false);
  readonly loading = input(false);
  readonly clicked = output<void>();

  onClick(): void {
    if (!this.disabled() && !this.loading()) {
      this.clicked.emit();
    }
  }
}