import { TestBed } from '@angular/core/testing';
import { ButtonComponent } from './button.component';

describe('ButtonComponent', () => {
  it('emits clicked when enabled and clicked', () => {
    const fixture = TestBed.createComponent(ButtonComponent);
    const clicks: void[] = [];
    fixture.componentRef.instance.clicked.subscribe(() => clicks.push(undefined));
    fixture.detectChanges();

    (fixture.nativeElement as HTMLElement).querySelector('button')!.click();

    expect(clicks.length).toBe(1);
  });

  it('does not emit clicked when disabled', () => {
    const fixture = TestBed.createComponent(ButtonComponent);
    fixture.componentRef.setInput('disabled', true);
    const clicks: void[] = [];
    fixture.componentRef.instance.clicked.subscribe(() => clicks.push(undefined));
    fixture.detectChanges();

    (fixture.nativeElement as HTMLElement).querySelector('button')!.click();

    expect(clicks.length).toBe(0);
  });

  it('does not emit clicked when loading', () => {
    const fixture = TestBed.createComponent(ButtonComponent);
    fixture.componentRef.setInput('loading', true);
    const clicks: void[] = [];
    fixture.componentRef.instance.clicked.subscribe(() => clicks.push(undefined));
    fixture.detectChanges();

    (fixture.nativeElement as HTMLElement).querySelector('button')!.click();

    expect(clicks.length).toBe(0);
  });

  it('renders a disabled attribute in the DOM when disabled', () => {
    const fixture = TestBed.createComponent(ButtonComponent);
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    const button = (fixture.nativeElement as HTMLElement).querySelector('button')!;
    expect(button.disabled).toBe(true);
  });
});
