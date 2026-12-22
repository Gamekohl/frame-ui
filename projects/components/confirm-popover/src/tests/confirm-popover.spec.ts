import { Component, signal, ChangeDetectionStrategy } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { FrConfirmPopover } from '../confirm-popover';

@Component({
  imports: [FrConfirmPopover],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <div
      role="button"
      tabindex="0"
      [frConfirmPopover]="{
        title: 'Archive project?',
        description: 'The project can be restored from settings.',
        cancelLabel: 'Keep',
        confirmLabel: 'Archive',
      }"
      (frConfirmPopoverConfirmed)="confirmed.set(true)"
    >
      Project card
    </div>
  `,
})
class CardTriggerHostComponent {
  readonly confirmed = signal(false);
}

@Component({
  imports: [FrConfirmPopover],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <button
      frConfirmPopover="Ship release?"
      frConfirmPopoverDescription="The team will be notified."
      type="button"
    >
      Ship
    </button>
  `,
})
class StringTriggerHostComponent {}

@Component({
  imports: [FrConfirmPopover],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <button
      frConfirmPopoverTitle="Discard draft?"
      frConfirmPopoverDescription="Your local edits will be removed."
      frConfirmPopoverCancelLabel="Keep editing"
      frConfirmPopoverConfirmLabel="Discard"
      type="button"
    >
      Discard draft
    </button>
  `,
})
class IndividualInputsHostComponent {}

@Component({
  imports: [FrConfirmPopover],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<button frConfirmPopover type="button">Delete</button>`,
})
class BareTriggerHostComponent {}

describe('FrConfirmPopover', () => {
  afterEach(() => {
    document.querySelectorAll('.cdk-overlay-container').forEach((element) => element.remove());
  });

  it('has the default title when the trigger has no value', async () => {
    const fixture = TestBed.createComponent(BareTriggerHostComponent);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('button').click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(document.querySelector('.frame-popover__title')?.textContent?.trim()).toBe('Are you sure?');
  });

  it('opens from a non-button host element', async () => {
    const fixture = TestBed.createComponent(CardTriggerHostComponent);
    fixture.detectChanges();

    const trigger = fixture.nativeElement.querySelector('[role="button"]') as HTMLElement;
    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const panel = document.querySelector('.frame-confirm-popover__content') as HTMLElement;

    expect(panel).not.toBeNull();
    expect(panel.textContent).toContain('Archive project?');
    expect(panel.textContent).toContain('The project can be restored from settings.');
    expect(trigger.getAttribute('data-state')).toBe('open');
  });

  it('emits confirmed and closes when the confirm action is selected', async () => {
    const fixture = TestBed.createComponent(CardTriggerHostComponent);
    fixture.detectChanges();

    const trigger = fixture.nativeElement.querySelector('[role="button"]') as HTMLElement;
    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const confirmButton = Array.from(document.querySelectorAll('button.frame-button')).find(
      (button) => button.textContent?.includes('Archive'),
    ) as HTMLButtonElement;
    confirmButton.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.componentInstance.confirmed()).toBe(true);
    expect(document.querySelector('.frame-confirm-popover__content')).toBeNull();
  });

  it('supports string shorthand with individual input overrides', async () => {
    const fixture = TestBed.createComponent(StringTriggerHostComponent);
    fixture.detectChanges();

    const trigger = fixture.debugElement.query(By.directive(FrConfirmPopover))
      .nativeElement as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const panel = document.querySelector('.frame-confirm-popover__content') as HTMLElement;

    expect(panel.textContent).toContain('Ship release?');
    expect(panel.textContent).toContain('The team will be notified.');
  });

  it('supports individual inputs without the base frConfirmPopover input', async () => {
    const fixture = TestBed.createComponent(IndividualInputsHostComponent);
    fixture.detectChanges();

    const trigger = fixture.debugElement.query(By.directive(FrConfirmPopover))
      .nativeElement as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const panel = document.querySelector('.frame-confirm-popover__content') as HTMLElement;

    expect(panel.textContent).toContain('Discard draft?');
    expect(panel.textContent).toContain('Your local edits will be removed.');
    expect(panel.textContent).toContain('Keep editing');
    expect(panel.textContent).toContain('Discard');
  });

  it('leaves Escape to the surrounding overlay while closed', () => {
    const fixture = TestBed.createComponent(CardTriggerHostComponent);
    fixture.detectChanges();

    const popover = fixture.debugElement
      .query(By.directive(FrConfirmPopover))
      .injector.get(FrConfirmPopover);
    const trigger = fixture.nativeElement.querySelector('[role="button"]') as HTMLElement;
    const closed = vi.fn();
    popover.closed.subscribe(closed);

    const event = new KeyboardEvent('keydown', { key: 'Escape', cancelable: true });
    trigger.dispatchEvent(event);

    expect(closed).not.toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(false);
  });
});
