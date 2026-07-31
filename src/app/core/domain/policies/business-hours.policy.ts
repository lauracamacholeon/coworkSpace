import { TimeRange } from '@core/domain/value-objects/time-range.vo';
import { ValidationResult, fail, ok } from '@core/domain/value-objects/validation-result.vo';

/**
 * RN-02: Restricción de Horarios.
 * Las reservas solo pueden realizarse en horario laboral (08:00–20:00).
 */
export class BusinessHoursPolicy {
  static readonly OPENING_TIME = '08:00';
  static readonly CLOSING_TIME = '20:00';

  private static readonly businessHours = TimeRange.of(
    BusinessHoursPolicy.OPENING_TIME,
    BusinessHoursPolicy.CLOSING_TIME,
  );

  static validate(range: TimeRange): ValidationResult {
    if (!range.isChronological()) {
      return fail('La hora de fin debe ser posterior a la hora de inicio.');
    }
    if (!range.isWithin(BusinessHoursPolicy.businessHours)) {
      return fail(
        `La reserva debe estar dentro del horario laboral (${BusinessHoursPolicy.OPENING_TIME}–${BusinessHoursPolicy.CLOSING_TIME}).`,
      );
    }
    return ok();
  }
}
