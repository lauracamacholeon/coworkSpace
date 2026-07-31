import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { OccupancyReportService } from '@core/domain/services/occupancy-report.service';
import { EmptyStateComponent } from '@shared/ui';
import { addDaysIso, formatIsoDate, fromIsoDate, toIsoDate, todayIso } from '@shared/utils';
import { SpacesApiActions, selectAllSpaces } from '@features/spaces/data-access';
import { ReservationsApiActions, selectAllReservations } from '@features/reservations/data-access';
import { environment } from '@env/environment';

@Component({
  selector: 'cw-report-page',
  standalone: true,
  imports: [EmptyStateComponent, MatFormFieldModule, MatSelectModule, MatInputModule, MatDatepickerModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './report.page.html',
  styleUrl: './report.page.scss',
})
export class ReportPage implements OnInit {
  private readonly store = inject(Store);
  private readonly occupancyReportService = inject(OccupancyReportService);

  protected readonly spaces = toSignal(this.store.select(selectAllSpaces), { initialValue: [] });
  protected readonly reservations = toSignal(this.store.select(selectAllReservations), { initialValue: [] });

  protected readonly selectedSpaceId = signal<string>('');
  protected readonly rangeStart = signal(addDaysIso(todayIso(), -environment.defaultReportRangeDays));
  protected readonly rangeEnd = signal(todayIso());

  protected readonly rangeStartDate = computed(() => fromIsoDate(this.rangeStart()));
  protected readonly rangeEndDate = computed(() => fromIsoDate(this.rangeEnd()));

  /**
   * The occupancy report is *derived* data with no independent lifecycle of
   * its own (no create/update/delete, nothing to persist) — it is entirely a
   * pure function of spaces + reservations, both of which already live in
   * the NgRx store. Modeling it as a `computed()` signal instead of a third
   * NgRx feature slice avoids duplicating state and keeps the report always
   * in sync with the underlying data without an extra action/reducer/effect
   * chain that would add no value here.
   */
  protected readonly report = computed(() => {
    const space = this.spaces().find((s) => s.id === this.selectedSpaceId());
    if (!space) {
      return null;
    }
    return this.occupancyReportService.generate(
      space,
      this.spaces(),
      this.reservations(),
      this.rangeStart(),
      this.rangeEnd(),
    );
  });

  protected readonly formatIsoDate = formatIsoDate;

  ngOnInit(): void {
    this.store.dispatch(SpacesApiActions.loadSpaces());
    this.store.dispatch(ReservationsApiActions.loadReservations());
  }

  onSpaceChange(value: string): void {
    this.selectedSpaceId.set(value);
  }

  onRangeStartChange(value: Date | null): void {
    if (value) {
      this.rangeStart.set(toIsoDate(value));
    }
  }

  onRangeEndChange(value: Date | null): void {
    if (value) {
      this.rangeEnd.set(toIsoDate(value));
    }
  }
}
