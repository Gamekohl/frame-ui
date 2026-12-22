import { NgModule } from '@angular/core';
import { CdkTableModule } from '@angular/cdk/table';

import {
  FrCell,
  FrCellDef,
  FrColumnDef,
  FrFooterCell,
  FrFooterCellDef,
  FrFooterRow,
  FrFooterRowDef,
  FrHeaderCell,
  FrHeaderCellDef,
  FrHeaderRow,
  FrHeaderRowDef,
  FrNoDataRow,
  FrRow,
  FrRowDef,
  FrTable,
  FrTableBody,
  FrTableCaption,
  FrTableContainer,
  FrTableFooter,
  FrTableHeader,
  FrTableMuted,
  FrTableNumeric,
  FrTableVirtual,
  FrTableVirtualCell,
  FrTableVirtualHeader,
  FrTableVirtualRow,
} from './src/table';
import { FrColumnResize } from './src/table-resize';
import { FrTableSelectAll, FrTableSelectRow, FrTableSelection } from './src/table-selection';
import { FrSortHeader, FrTableSort } from './src/table-sort';

const TABLE_PRIMITIVES = [
  CdkTableModule,
  FrColumnResize,
  FrSortHeader,
  FrTableSelectAll,
  FrTableSelectRow,
  FrTableSelection,
  FrTableSort,
  FrCell,
  FrCellDef,
  FrColumnDef,
  FrFooterCell,
  FrFooterCellDef,
  FrFooterRow,
  FrFooterRowDef,
  FrHeaderCell,
  FrHeaderCellDef,
  FrHeaderRow,
  FrHeaderRowDef,
  FrNoDataRow,
  FrRow,
  FrRowDef,
  FrTable,
  FrTableBody,
  FrTableCaption,
  FrTableContainer,
  FrTableFooter,
  FrTableHeader,
  FrTableMuted,
  FrTableNumeric,
  FrTableVirtual,
  FrTableVirtualCell,
  FrTableVirtualHeader,
  FrTableVirtualRow,
];

@NgModule({
  imports: TABLE_PRIMITIVES,
  exports: TABLE_PRIMITIVES,
})
export class FrTableModule {}
