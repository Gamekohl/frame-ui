import { NgModule } from '@angular/core';

import { FrStep, FrStepDescription, FrStepPanel, FrStepper, FrStepperList } from './src/stepper';

@NgModule({
  imports: [FrStep, FrStepDescription, FrStepPanel, FrStepper, FrStepperList],
  exports: [FrStep, FrStepDescription, FrStepPanel, FrStepper, FrStepperList],
})
export class FrStepperModule {}
