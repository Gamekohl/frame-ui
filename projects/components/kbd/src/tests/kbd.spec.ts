import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { FrKbd } from '../../public-api';

@Component({ imports: [FrKbd], template: `<kbd frKbd>Esc</kbd>` })
class KbdHostComponent {}

describe('Kbd', () => {
  it('styles the native element', () => {
    const fixture = TestBed.createComponent(KbdHostComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('kbd').className).toBe('frame-kbd');
  });
});
