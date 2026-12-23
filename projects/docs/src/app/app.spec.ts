import { ViewportScroller } from '@angular/common';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideFrameUI } from '@frame-ui-ng/components/theme';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    vi.stubGlobal('localStorage', { getItem: () => 'dark' });
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), provideHttpClientTesting(), provideFrameUI()],
    }).compileComponents();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    document.documentElement.classList.remove('dark');
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the header and restore the dark theme', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-docs-header')).not.toBeNull();
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('should scroll to the section in the URL on load', async () => {
    const scrollToAnchor = vi
      .spyOn(TestBed.inject(ViewportScroller), 'scrollToAnchor')
      .mockImplementation(() => undefined);
    history.replaceState(null, '', '#usage');

    await TestBed.createComponent(App).whenStable();
    history.replaceState(null, '', location.pathname);

    expect(scrollToAnchor).toHaveBeenCalledWith('usage', { behavior: 'instant' });
  });
});
