import { FormBuilder } from '@angular/forms';
import { timeOrderValidator } from './time-order.validator';

describe('timeOrderValidator', () => {
  const fb = new FormBuilder();

  it('is invalid when end is before or equal to start', () => {
    const group = fb.group(
      { startTime: ['12:00'], endTime: ['10:00'] },
      { validators: timeOrderValidator('startTime', 'endTime') },
    );
    expect(group.errors).toEqual({ timeOrder: true });
  });

  it('is valid when end is after start', () => {
    const group = fb.group(
      { startTime: ['10:00'], endTime: ['12:00'] },
      { validators: timeOrderValidator('startTime', 'endTime') },
    );
    expect(group.errors).toBeNull();
  });
});
