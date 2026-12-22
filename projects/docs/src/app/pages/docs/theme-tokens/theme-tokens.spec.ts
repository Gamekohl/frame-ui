import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ThemeTokens } from './theme-tokens';

describe('ThemeTokens', () => {
  let component: ThemeTokens;
  let fixture: ComponentFixture<ThemeTokens>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ThemeTokens],
      providers: [provideRouter([]), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(ThemeTokens);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
