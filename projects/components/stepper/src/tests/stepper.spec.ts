import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { provideFrameUI } from '@frame-ui-ng/components/theme';
import { FrStepperModule } from '../../stepper.module';

@Component({
  imports: [FrStepperModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div frStepper #stepper="frStepper" [(step)]="step" [linear]="linear()">
      <ol frStepperList aria-label="Checkout">
        <li frStep>Address</li>
        <li frStep [invalid]="invalid()">Payment</li>
        <li frStep>Review</li>
      </ol>
      <section [frStepPanel]="0">One</section>
      <section [frStepPanel]="1">Two</section>
      <section [frStepPanel]="2">Three</section>
      <button id="back" (click)="stepper.previous()"></button>
      <button id="next" (click)="stepper.next()"></button>
    </div>
  `,
})
class StepperHostComponent {
  readonly step = signal(0);
  readonly linear = signal(false);
  readonly invalid = signal(false);
}

describe('Stepper', () => {
  function create() {
    const fixture = TestBed.createComponent(StepperHostComponent);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const steps = () => [...element.querySelectorAll<HTMLButtonElement>('li button')];
    const click = (target: HTMLElement) => {
      target.click();
      fixture.detectChanges();
    };

    return {
      fixture,
      host: fixture.componentInstance,
      element,
      steps,
      click,
      next: element.querySelector<HTMLElement>('#next')!,
      back: element.querySelector<HTMLElement>('#back')!,
    };
  }

  it('moves between the steps and shows one panel', () => {
    const { host, element, steps, click, next, back } = create();
    const panel = () => element.querySelector('section:not([hidden])')?.textContent;

    expect(steps()[0].getAttribute('aria-current')).toBe('step');
    click(back);
    expect(host.step()).toBe(0);

    click(next);
    expect(panel()).toBe('Two');
    expect(steps()[0].textContent).toContain('Completed');
    expect(steps()[1].getAttribute('aria-current')).toBe('step');

    click(steps()[2]);
    click(next);
    expect(host.step()).toBe(2);
    expect(panel()).toBe('Three');
  });

  it('blocks the steps ahead when linear', () => {
    const { fixture, host, steps, click, next } = create();
    host.linear.set(true);
    fixture.detectChanges();

    expect(steps().map((step) => step.disabled)).toEqual([false, true, true]);
    click(next);
    expect(steps().map((step) => step.disabled)).toEqual([false, false, true]);
  });

  it('says that a step needs attention', () => {
    const { fixture, host, steps } = create();
    host.invalid.set(true);
    fixture.detectChanges();

    expect(steps()[1].textContent).toContain('Needs attention');
  });

  it.each([
    [false, '2'],
    [true, '!'],
  ])('shows the number of an invalid step unless errors are marked (%s)', (errorMarker, text) => {
    TestBed.configureTestingModule({ providers: [provideFrameUI({ errorMarker })] });
    const { fixture, host, steps } = create();
    host.invalid.set(true);
    host.step.set(2);
    fixture.detectChanges();

    const indicator = steps()[1].querySelector('.frame-stepper__indicator')!;
    expect(indicator.textContent.trim()).toBe(text);
    expect(indicator.querySelector('svg')).toBeNull();
  });
});
