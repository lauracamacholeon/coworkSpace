import { Space } from '@core/domain/entities/space.entity';
import { ValidationResult, fail, ok } from '@core/domain/value-objects/validation-result.vo';

/**
 * RN-05: Capacidad del Espacio.
 * No se permite crear una reserva para un número de personas mayor a la
 * capacidad máxima del espacio.
 */
export class CapacityPolicy {
  static validate(attendeesCount: number, space: Pick<Space, 'capacity' | 'name'>): ValidationResult {
    if (attendeesCount <= 0) {
      return fail('El número de personas debe ser mayor a cero.');
    }
    if (attendeesCount > space.capacity) {
      return fail(
        `El número de personas (${attendeesCount}) supera la capacidad máxima de "${space.name}" (${space.capacity}).`,
      );
    }
    return ok();
  }
}
