import { NgModule } from '@angular/core';

import {
  FrNavigationMenu,
  FrNavigationMenuLink,
  FrNavigationMenuTrigger,
} from './src/navigation-menu';

/** Convenience module that exports all navigation menu primitives. */
@NgModule({
  imports: [FrNavigationMenu, FrNavigationMenuLink, FrNavigationMenuTrigger],
  exports: [FrNavigationMenu, FrNavigationMenuLink, FrNavigationMenuTrigger],
})
export class FrNavigationMenuModule {}
