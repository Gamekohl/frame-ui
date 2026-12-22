import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AllComponents } from './all-components';

describe('AllComponents', () => {
  let component: AllComponents;
  let fixture: ComponentFixture<AllComponents>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AllComponents],
      providers: [provideRouter([]), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(AllComponents);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
