import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faBars, faBuilding, faDoorOpen, faCalendarDays, faChartColumn, faSun, faMoon } from '@shared/icons/icons';
import { ThemeService } from '@core/theme/theme.service';
import { environment } from '@env/environment';

@Component({
  selector: 'cw-shell',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatButtonModule,
    MatSidenavModule,
    MatListModule,
    MatTooltipModule,
    FaIconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss',
})
export class ShellComponent {
  protected readonly theme = inject(ThemeService);
  protected readonly mobileMenuOpen = signal(false);
  protected readonly appVersion = environment.appVersion;
  protected readonly currentYear = new Date().getFullYear();

  protected readonly icons = {
    bars: faBars,
    building: faBuilding,
    doorOpen: faDoorOpen,
    calendarDays: faCalendarDays,
    chartColumn: faChartColumn,
    sun: faSun,
    moon: faMoon,
  };

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }
}
