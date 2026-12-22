import { NgModule } from '@angular/core';

import { FrTree, FrTreeNodeTemplate } from './src/tree';

@NgModule({
  imports: [FrTree, FrTreeNodeTemplate],
  exports: [FrTree, FrTreeNodeTemplate],
})
export class FrTreeModule {}
