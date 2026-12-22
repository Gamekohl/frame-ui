import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Installation } from './installation';

describe('Installation', () => {
  let component: Installation;
  let fixture: ComponentFixture<Installation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Installation],
      providers: [provideRouter([]), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Installation);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
