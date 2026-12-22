import { CdkMenuItem } from '@angular/cdk/menu';
import { effect } from '@angular/core';
import { blockUnavailableLink } from '@frame-ui-ng/components/utils';

/** Makes a `disabled` input work on buttons and links alike. Call in a constructor. */
export function syncMenuItemDisabled(item: CdkMenuItem, disabled: () => boolean): void {
  effect(() => {
    item.disabled = disabled();
  });
  blockUnavailableLink(disabled);
}

/** Lets a menu stay open after a choice, e.g. for a list of visible table columns. */
export function syncMenuItemCloseOnSelect(item: CdkMenuItem, closeOnSelect: () => boolean): void {
  const trigger = item.trigger.bind(item);
  item.trigger = (options) =>
    trigger({ ...options, keepOpen: options?.keepOpen || !closeOnSelect() });
}
