import { InjectionToken, Signal, WritableSignal } from '@angular/core';

export interface FrCollapsibleContext {
  readonly contentId: WritableSignal<string>;
  readonly disabled: Signal<boolean>;
  readonly open: Signal<boolean>;
  readonly triggerId: WritableSignal<string>;
  toggle(): void;
}

export const FR_COLLAPSIBLE = new InjectionToken<FrCollapsibleContext>('FrCollapsible');
