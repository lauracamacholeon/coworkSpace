import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { NewReservationInput } from '@core/domain/entities/reservation.entity';
import { Space } from '@core/domain/entities/space.entity';
import {
  RESERVATION_PURPOSE_LABELS,
  ReservationPurpose,
} from '@core/domain/enums/reservation-purpose.enum';
import { BusinessHoursPolicy } from '@core/domain/policies/business-hours.policy';
import { DurationPolicy } from '@core/domain/policies/duration.policy';
import { sanitizePlainText } from '@core/infrastructure/security/sanitize.util';
import { ButtonComponent } from '@shared/ui';
import { timeOrderValidator } from '@shared/validators';
import { toIsoDate } from '@shared/utils';

@Component({
  selector: 'cw-reservation-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatDatepickerModule,
    ButtonComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './reservation-form.component.html',
  styleUrl: './reservation-form.component.scss',
})
export class ReservationFormComponent {
  private readonly fb = inject(FormBuilder);

  readonly spaces = input.required<readonly Space[]>();
  readonly preselectedSpaceId = input<string | null>(null);
  readonly submitting = input(false);
  readonly serverErrors = input<readonly string[]>([]);
  readonly submitted = output<NewReservationInput>();
  readonly cancelled = output<void>();

  protected readonly minDate = new Date();
  protected readonly openingTime = BusinessHoursPolicy.OPENING_TIME;
  protected readonly closingTime = BusinessHoursPolicy.CLOSING_TIME;
  protected readonly minHours = DurationPolicy.MIN_HOURS;
  protected readonly maxHours = DurationPolicy.MAX_HOURS;
  protected readonly purposeOptions = Object.entries(RESERVATION_PURPOSE_LABELS) as [ReservationPurpose, string][];

  protected readonly form = this.fb.nonNullable.group(
    {
      spaceId: ['', Validators.required],
      date: [this.minDate, Validators.required],
      startTime: [this.openingTime, Validators.required],
      endTime: ['10:00', Validators.required],
      requesterName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
      purpose: [ReservationPurpose.Meeting, Validators.required],
      attendeesCount: [1, [Validators.required, Validators.min(1)]],
    },
    { validators: timeOrderValidator('startTime', 'endTime') },
  );

  private readonly selectedSpaceId = toSignal(this.form.controls.spaceId.valueChanges, {
    initialValue: this.form.controls.spaceId.value,
  });

  protected readonly selectedSpace = computed(() =>
    this.spaces().find((s) => s.id === this.selectedSpaceId()),
  );

  constructor() {
    effect(() => {
      const spaceId = this.preselectedSpaceId();
      if (spaceId) {
        this.form.controls.spaceId.setValue(spaceId);
        this.form.controls.spaceId.disable();
      }
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    this.submitted.emit({
      spaceId: raw.spaceId,
      date: toIsoDate(raw.date),
      startTime: raw.startTime,
      endTime: raw.endTime,
      requesterName: sanitizePlainText(raw.requesterName),
      purpose: raw.purpose,
      attendeesCount: raw.attendeesCount,
    });
  }

  onCancel(): void {
    this.cancelled.emit();
  }
}
