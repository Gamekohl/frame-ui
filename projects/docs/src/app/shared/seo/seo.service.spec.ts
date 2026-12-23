import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { SeoService } from './seo.service';

@Component({ template: '' })
class Page {}

describe('SeoService', () => {
  const canonical = () => document.head.querySelector<HTMLLinkElement>("link[rel='canonical']");

  beforeEach(() => {
    const link = document.createElement('link');
    link.rel = 'canonical';
    link.href = 'https://frame-ui.com/docs/components/card';
    document.head.append(link);
    TestBed.configureTestingModule({ providers: [provideRouter([{ path: '**', component: Page }])] });
  });

  afterEach(() => canonical()?.remove());

  it('keeps the prerendered canonical until the first navigation ends', async () => {
    TestBed.inject(SeoService).init();
    expect(canonical()?.href).toBe('https://frame-ui.com/docs/components/card');

    await TestBed.inject(Router).navigateByUrl('/docs/components/sidebar');
    expect(canonical()?.href).toBe('https://frame-ui.com/docs/components/sidebar');
  });
});
