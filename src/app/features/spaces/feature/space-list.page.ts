import { ChangeDetectionStrategy, Component, OnInit, computed, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { Space } from '@core/domain/entities/space.entity';
import { SpaceStatus } from '@core/domain/enums/space-status.enum';
import { EmptyStateComponent, PageLoaderComponent } from '@shared/ui';
import { NotificationService } from '@shared/notifications/notification.service';
import { ReservationFormDialogComponent } from '@features/reservations/ui';
import { ReservationsApiActions, selectAllReservations } from '@features/reservations/data-access';
import { SpacesApiActions, selectAllSpaces, selectSpacesError, selectSpacesLoading } from '../data-access';
import { SpaceCardComponent } from '../ui';

@Component({
  selector: 'cw-space-list-page',
  standalone: true,
  imports: [SpaceCardComponent, PageLoaderComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './space-list.page.html',
  styleUrl: './space-list.page.scss',
})
export class SpaceListPage implements OnInit {
  private readonly store = inject(Store);
  private readonly dialog = inject(MatDialog);
  private readonly route = inject(ActivatedRoute);
  private readonly notifications = inject(NotificationService);

  protected readonly spaces = toSignal(this.store.select(selectAllSpaces), { initialValue: [] as Space[] });
  protected readonly loading = toSignal(this.store.select(selectSpacesLoading), { initialValue: true });
  protected readonly error = toSignal(this.store.select(selectSpacesError), { initialValue: null });
  // Kept "warm" so the reservation dialog's overbooking check has fresh data
  // regardless of which page the user opened it from.
  protected readonly allReservations = toSignal(this.store.select(selectAllReservations), { initialValue: [] });

  protected readonly availableCount = computed(
    () => this.spaces().filter((s) => s.status === SpaceStatus.Available).length,
  );

  ngOnInit(): void {
    this.store.dispatch(SpacesApiActions.loadSpaces());
    this.store.dispatch(ReservationsApiActions.loadReservations());

    const notFoundId = this.route.snapshot.queryParamMap.get('spaceNotFound');
    if (notFoundId) {
      this.notifications.error(`El espacio "${notFoundId}" no existe o ya no está disponible.`);
    }
  }

  openReservationDialog(space: Space): void {
    this.dialog.open(ReservationFormDialogComponent, {
      data: { spaces: this.spaces(), preselectedSpaceId: space.id },
      width: 'min(560px, 92vw)',
      autoFocus: 'first-tabbable',
    });
  }
}
