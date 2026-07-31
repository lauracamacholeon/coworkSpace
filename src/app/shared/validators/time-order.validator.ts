import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Reactive Forms cross-field validator ensuring `endControlName` is
 * chronologically after `startControlName`. Applied at the form-group level
 * (RN-02/RN-03 numeric checks are handled by the domain policies; this is
 * pure UX-level form validation for immediate feedback).
 */
export function timeOrderValidator(startControlName: string, endControlName: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const start = group.get(startControlName)?.value;
    const end = group.get(endControlName)?.value;
    if (!start || !end) {
      return null;
    }
    return end > start ? null : { timeOrder: true };
  };
}
