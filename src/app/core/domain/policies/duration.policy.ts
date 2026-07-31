import { TimeRange } from '@core/domain/value-objects/time-range.vo';
import { ValidationResult, fail, ok } from '@core/domain/value-objects/validation-result.vo';

/**
 * RN-03: Duración Mínima y Máxima.
 * Mínimo 1 hora, máximo 6 horas por reserva.
 */
export class DurationPolicy {
  static readonly MIN_HOURS = 1;
  static readonly MAX_HOURS = 6;

  static validate(range: TimeRange): ValidationResult {
    const hours = range.durationInHours;
    if (hours < DurationPolicy.MIN_HOURS) {
      return fail(`La duración mínima de una reserva es ${DurationPolicy.MIN_HOURS} hora.`);
    }
    if (hours > DurationPolicy.MAX_HOURS) {
      return fail(`La duración máxima de una reserva es ${DurationPolicy.MAX_HOURS} horas.`);
    }
    return ok();
  }
}
