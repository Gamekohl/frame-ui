import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { FrChip } from '../../public-api';

@Component({
  imports: [FrChip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span frChip [removable]="removable()" (removed)="removed.set(true)">Design</span>`,
})
class ChipHostComponent {
  readonly removable = signal(false);
  readonly removed = signal(false);
}

describe('Chip', () => {
  it('has a remove button only when asked, named after the chip', () => {
    const fixture = TestBed.createComponent(ChipHostComponent);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('button')).toBeNull();

    fixture.componentInstance.removable.set(true);
    fixture.detectChanges();
    const button = element.querySelector('button')!;
    const [self, label] = button.getAttribute('aria-labelledby')!.split(' ');

    expect(self).toBe(button.id);
    expect(button.getAttribute('aria-label')).toBe('Remove');
    expect(element.querySelector(`#${label}`)?.textContent).toBe('Design');

    button.click();
    expect(fixture.componentInstance.removed()).toBe(true);
  });
});
