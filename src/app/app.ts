import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ShellComponent } from '@layout/shell.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ShellComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<cw-shell />`,
})
export class App {}
